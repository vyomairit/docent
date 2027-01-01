// In-memory stand-in for the backend, used by `npm run demo`.
// The scores and excerpts are sample data, not research results.
import type { CriterionScore, Decision, DecisionPlan, DecisionStatus, Evidence } from "../types/decision";
import type { DecisionsApi } from "./decisions";

const STEP_MS = 2500;

const plan: DecisionPlan = {
  options: ["pgvector", "OpenSearch"],
  criteria: [
    { name: "Monthly cost", weight: 0.4 },
    { name: "Ease of operation", weight: 0.3 },
    { name: "Search quality", weight: 0.2 },
    { name: "Room to grow", weight: 0.1 },
  ],
  assumptions: ["The team already runs Postgres", "Traffic is below 50 queries per second"],
  tasks: [
    { option: "pgvector", criterion: "Monthly cost", query: "RDS Postgres pricing for vector workloads" },
    { option: "OpenSearch", criterion: "Monthly cost", query: "OpenSearch Service pricing" },
    { option: "pgvector", criterion: "Ease of operation", query: "pgvector index maintenance" },
    { option: "OpenSearch", criterion: "Ease of operation", query: "OpenSearch domain operations" },
    { option: "pgvector", criterion: "Search quality", query: "pgvector hybrid search" },
    { option: "OpenSearch", criterion: "Search quality", query: "OpenSearch hybrid search" },
    { option: "OpenSearch", criterion: "Room to grow", query: "OpenSearch scaling" },
  ],
};

const urls: Record<string, string> = {
  pgvector: "https://github.com/pgvector/pgvector",
  OpenSearch: "https://docs.opensearch.org/",
};

const evidence: Evidence[] = plan.tasks.map((task, index) => ({
  id: `E${index + 1}`,
  option: task.option,
  criterion: task.criterion,
  title: `${task.option} documentation`,
  url: urls[task.option] ?? "",
  excerpt: `Sample excerpt. A real run shows the passage found for "${task.query}".`,
  retrieved_at: "2027-01-02",
}));

const points = [5, 2, 4, 3, 3, 5, 5];
const scores: CriterionScore[] = plan.tasks.map((task, index) => ({
  option: task.option,
  criterion: task.criterion,
  score: points[index] ?? 0,
  reason: `Sample reasoning for ${task.option} on ${task.criterion.toLowerCase()}.`,
  evidence_ids: [`E${index + 1}`],
}));

const results = {
  scores,
  totals: [
    { option: "pgvector", total: 4.22, coverage: 0.9 },
    { option: "OpenSearch", total: 3.2, coverage: 1 },
  ],
  recommendation: "pgvector",
  gaps: ["No evidence found for pgvector on room to grow"],
};

interface DemoRun {
  decision: Decision;
  changedAt: number;
}

function newDecision(id: string, question: string): Decision {
  return {
    id,
    question,
    status: "planning",
    created_at: new Date().toISOString(),
    clarification: null,
    plan: null,
    evidence: [],
    gaps: [],
    scores: [],
    totals: [],
    recommendation: null,
    error: null,
  };
}

const runs = new Map<string, DemoRun>([
  [
    "sample",
    {
      changedAt: 0,
      decision: {
        ...newDecision(
          "sample",
          "Should we use pgvector or OpenSearch for 5M documents on a small AWS budget?",
        ),
        ...results,
        status: "complete",
        plan,
        evidence,
      },
    },
  ],
]);

function move(run: DemoRun, status: DecisionStatus, changes: Partial<Decision> = {}) {
  run.decision = { ...run.decision, ...changes, status };
  run.changedAt = Date.now();
}

function find(id: string): DemoRun {
  const run = runs.get(id);
  if (!run) throw new Error("This demo decision was cleared when the page reloaded. Ask a new question.");
  return run;
}

export const demoApi: DecisionsApi = {
  async list() {
    return [...runs.values()].map((run) => run.decision).reverse();
  },
  async get(id) {
    const run = find(id);
    if (Date.now() - run.changedAt >= STEP_MS) {
      const { status } = run.decision;
      if (status === "planning") move(run, "awaiting_plan_approval", { plan });
      else if (status === "researching") move(run, "scoring", { evidence });
      else if (status === "scoring") move(run, "awaiting_final_approval", results);
    }
    return run.decision;
  },
  async create(question) {
    const decision = newDecision(crypto.randomUUID(), question);
    runs.set(decision.id, { decision, changedAt: Date.now() });
    return decision;
  },
  async reply(id, reply) {
    const run = find(id);
    const atPlan = run.decision.status === "awaiting_plan_approval";
    if (reply.action === "approve") move(run, atPlan ? "researching" : "complete");
    else move(run, atPlan ? "planning" : "scoring");
    return run.decision;
  },
};
