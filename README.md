# Docent

Docent is a technical decision researcher. Give it an engineering question and it
plans the research, gathers evidence, argues each side, and returns a decision
record with citations.

It is also a project for learning agent development with LangGraph, LangChain,
AWS Bedrock (boto3) and Bedrock AgentCore.

> **Status:** the React UI is built and runs on sample data. The backend (agent, API,
> MCP server and AgentCore entry point) is not written yet. See the [roadmap](#roadmap).

## Questions it is built for

- Should we use pgvector or OpenSearch for 5M documents on a small AWS budget?
- Should we build this use case with LangGraph or LangChain?
- Which vector database should we use?

## How it works

```
question -> clarify -> plan -> [you approve the plan]
  -> parallel researchers: documents | web | AWS facts
  -> check evidence -- gaps? --> research again (max 2 rounds)
  -> argue for each option -> critic -> score
  -> [you approve or send back] -> decision record
```

- Every claim must cite stored evidence. Unsupported claims are dropped.
- The model scores each option; Python checks the citations and calculates the totals.
- "Not enough evidence" is a valid answer.
- AWS lookups are read-only.

## Architecture

```
React UI --> FastAPI --+
CLI -------------------+--> LangGraph workflow --> Bedrock models
MCP server ------------+         |
AgentCore Runtime -----+         +--> Postgres + pgvector (documents, checkpoints)
                                 +--> AgentCore Memory (past decisions)
                                 +--> web search, AWS APIs (boto3)
```

| Area | Technology | What you learn |
|---|---|---|
| Workflow | LangGraph | State, `Send`, subgraphs, loops, `interrupt`, resuming |
| Models and tools | LangChain, `ChatBedrockConverse` | Tool calling, structured output |
| Bedrock directly | boto3 Converse API | What the frameworks do for you |
| Hosting | Bedrock AgentCore Runtime | Deploying an agent on AWS |
| Long-term memory | Bedrock AgentCore Memory | Recalling past decisions |
| Document search | Docling, pgvector | Ingestion, embeddings, retrieval |
| Evaluation | Ragas | Measuring whether answers match their evidence |
| Logging and tracing | structlog, OpenTelemetry, LangSmith | Seeing what an agent did and why |
| API and MCP | FastAPI, FastMCP | Offering one agent through several interfaces |
| UI | React, TypeScript, Vite, Tailwind CSS, Axios, Zustand | Showing progress, approvals and evidence |

## Project structure

Empty folders contain a `.gitkeep` until their code is added.

```
docent/
├── src/docent/
│   ├── agentcore/         # AgentCore Runtime entry point
│   ├── api/
│   │   └── routes/        # FastAPI endpoints used by the UI
│   ├── evaluation/        # Ragas metrics and evaluation runner
│   ├── graph/
│   │   ├── nodes/         # One workflow step per file
│   │   └── subgraphs/     # Researcher and debate subgraphs
│   ├── guardrails/        # Input and output checks
│   ├── mcp_server/        # FastMCP server
│   ├── memory/            # Checkpoints and AgentCore Memory
│   ├── observability/     # Logging and tracing setup
│   ├── prompts/           # Prompt templates
│   ├── providers/         # Bedrock chat and embedding clients
│   ├── retrieval/         # Ingestion, chunking and pgvector search
│   └── tools/             # Web search and read-only AWS lookups
├── tests/                 # Backend tests, by area
│   ├── api/  evaluation/  graph/  guardrails/  memory/
│   ├── providers/  retrieval/  tools/
│   └── integration/       # Tests that need Postgres or AWS
├── evals/
│   ├── datasets/          # Evaluation questions and reference answers
│   └── reports/           # Ragas results
├── data/
│   ├── raw/               # Source documents (not committed)
│   └── processed/         # Parsed documents (not committed)
├── infra/
│   ├── agentcore/         # AgentCore deployment configuration
│   └── postgres/          # Database setup scripts
├── scripts/               # Ingestion and maintenance commands
├── ui/                    # React + TypeScript app
│   ├── public/
│   ├── src/
│   │   ├── api/           # Axios client, decision calls and demo data
│   │   ├── assets/
│   │   ├── components/    # Shared components
│   │   ├── features/
│   │   │   ├── approvals/ # Approve or send back
│   │   │   ├── decision/  # Ask a question, view the record
│   │   │   ├── evidence/  # Sources and citations
│   │   │   └── history/   # Past decisions
│   │   ├── hooks/         # Loading and polling a decision
│   │   ├── lib/           # Status labels, outcome text, link checks
│   │   ├── pages/
│   │   ├── stores/        # Zustand store
│   │   ├── styles/        # Tailwind theme
│   │   └── types/         # Types shared with the backend's JSON
│   ├── tests/
│   ├── Dockerfile
│   ├── package.json
│   └── vite.config.ts
├── Dockerfile             # Backend image: api and runtime targets
├── docker-compose.yml     # Postgres, API and UI
├── pyproject.toml
└── uv.lock
```

## Setup

You need Python 3.14, [uv](https://docs.astral.sh/uv/), Docker, and an AWS account
with Bedrock model access. The UI needs Node.js 26.

**1. Install the packages**

```bash
uv sync --all-groups
```

`dev` holds the test tools and `eval` holds Ragas. Neither goes into the Docker image.

**2. Create `.env`**

| Variable | Purpose |
|---|---|
| `AWS_REGION` | Bedrock region, such as `us-east-1` |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | AWS credentials |
| `AWS_MODEL_ID` | Chat model, such as `openai.gpt-oss-120b-1:0` |
| `EMBEDDING_MODEL`, `EMBEDDING_DIM` | Embedding model and its vector size |
| `POSTGRES_PASSWORD` | Database password, required by Docker Compose |
| `POSTGRES_USER`, `POSTGRES_DB` | Optional; default to `rag` and `knowledge_base` |
| `POSTGRES_DSN` | Connection string for running outside Docker; must use the same password |
| `LOG_LEVEL` | Such as `INFO` or `DEBUG` |
| `LANGSMITH_TRACING`, `LANGSMITH_API_KEY`, `LANGSMITH_PROJECT` | Optional LangSmith tracing |
| `RAGAS_DO_NOT_TRACK` | Set to `true` to turn off Ragas usage reporting |

`.env` is ignored by Git. When LangSmith tracing is on, prompts and retrieved text
are sent to LangSmith.

**3. Start Postgres with pgvector**

```bash
docker compose up -d
```

## UI

```bash
cd ui
npm install
npm run demo        # sample data, no backend needed
```

| Command | Purpose |
|---|---|
| `npm run demo` | Every screen with sample data, clearly marked as a demo |
| `npm run dev` | Uses the real API at `http://127.0.0.1:8000` |
| `npm test` | Tests |
| `npm run build` | Type check and production build |

In the score chart, a bar's length is the score and its thickness is the criterion's
weight. Selecting a bar shows the reason and its sources.

The UI expects these endpoints, which stage 7 will add. The JSON fields are defined in
`ui/src/types/decision.ts`.

| Endpoint | Purpose |
|---|---|
| `GET /api/decisions` | List past decisions |
| `POST /api/decisions` | Start a decision: `{"question": "..."}` |
| `GET /api/decisions/{id}` | Current state; the UI checks every 2 seconds while the agent works |
| `POST /api/decisions/{id}/reply` | `{"action": "approve"}`, or `revise` or `answer` with a `message` |

## Docker

| Image | Built from | Port | Purpose |
|---|---|---|---|
| `postgres` | `pgvector/pgvector:pg18` | 5432 | Documents and checkpoints |
| `api` | `Dockerfile`, target `api` | 8000 | FastAPI backend |
| `ui` | `ui/Dockerfile` | 3000 | React app, forwards `/api` to the backend |
| `runtime` | `Dockerfile`, target `runtime` | 8080 | AgentCore Runtime |

These commands will work once the backend code exists:

```bash
# Postgres, API and UI together
docker compose --profile app up --build

# AgentCore image; AgentCore requires ARM64
docker build --platform linux/arm64 --target runtime -t docent-runtime .
```

AgentCore calls `POST /invocations` and `GET /ping` on port 8080. The
`bedrock-agentcore` package provides both routes. A deployed runtime also needs a
Postgres database it can reach, such as Amazon RDS; the Compose database is for
local use.

## Choosing a Bedrock model

The model must support tool calling through the Converse API. Some models need a
region-prefixed inference profile ID, such as `us.meta.llama3-1-8b-instruct-v1:0`.
Results from earlier tests on this account:

| Model | Result |
|---|---|
| `openai.gpt-oss-120b-1:0` | Most reliable: 3 of 3 tool calls correct. The default. |
| `us.meta.llama3-1-8b-instruct-v1:0` | Called tools in about 1 of 3 tries |
| Anthropic Claude | Best answers, but blocked by an AWS Marketplace billing error |
| Google Gemma | No tool calling on Bedrock |

## Evaluation

Ragas will score Docent against a fixed set of questions in `evals/datasets`:

| Metric | Question it answers |
|---|---|
| Faithfulness | Are the claims supported by the retrieved evidence? |
| Context precision | Is the retrieved evidence relevant? |
| Context recall | Was the necessary evidence found? |
| Response relevancy | Does the record answer the question? |

Ragas uses a model as the judge, so each evaluation run makes paid Bedrock calls.

## Logging

- structlog will write JSON logs to standard output, which AgentCore sends to CloudWatch.
- Each entry will carry the run's thread ID and the workflow step.
- OpenTelemetry will trace model and tool calls in AgentCore; LangSmith is for local debugging.
- Credentials and full document text must never be logged.

## Roadmap

| Stage | Result | Status |
|---|---|---|
| 0 | Packages, Docker files and folder structure | Done |
| 1 | Settings, logging, Bedrock access, direct boto3 loop | Planned |
| 2 | Question to cited decision record, from the command line | Planned |
| 3 | Parallel researchers, document search, AWS facts | Planned |
| 4 | Evidence loop, advocates and critic | Planned |
| 5 | Approvals, resuming, memory of past decisions | Planned |
| 6 | Ragas evaluation | Planned |
| 7 | FastAPI, React UI and MCP server | UI built; API and MCP planned |
| 8 | Deployment to Bedrock AgentCore | Planned |
