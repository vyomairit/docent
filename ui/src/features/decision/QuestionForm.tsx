import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { errorMessage } from "../../api/client";
import { Button } from "../../components/Button";
import { ErrorMessage } from "../../components/ErrorMessage";
import { PageBody, PageHeader } from "../../components/Page";
import { useDecisionStore } from "../../stores/decisionStore";

const EXAMPLES = [
  "Should we use pgvector or OpenSearch for 5M documents on a small AWS budget?",
  "Should we build a support agent with LangGraph or LangChain?",
  "Which vector database should we use?",
];

export function QuestionForm() {
  const [question, setQuestion] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const ask = useDecisionStore((state) => state.ask);
  const navigate = useNavigate();

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const text = question.trim();
    if (!text || sending) return;
    setSending(true);
    setError(null);
    try {
      const decision = await ask(text);
      await navigate(`/decisions/${encodeURIComponent(decision.id)}`);
    } catch (cause) {
      setError(errorMessage(cause));
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <PageHeader>
        <label htmlFor="question" className="block text-3xl font-bold tracking-tight lg:text-5xl">
          What do you need to decide?
        </label>
        <p id="question-help" className="mt-4 max-w-xl text-lg text-cream-muted">
          Include your scale, budget and existing tools. Docent shows you its plan before it starts
          researching.
        </p>
      </PageHeader>
      <PageBody>
        <div className="max-w-3xl">
          <textarea
            id="question"
            aria-describedby="question-help"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            rows={4}
            maxLength={2000}
            className="block w-full resize-y rounded-md border-2 border-navy p-4 text-xl leading-relaxed"
          />
          <div className="mt-4 space-y-4">
            {error && <ErrorMessage>{error}</ErrorMessage>}
            <Button type="submit" disabled={!question.trim() || sending}>
              {sending ? "Starting…" : "Plan the research"}
            </Button>
          </div>
          <h2 className="mt-12 font-semibold">Try one of these</h2>
          <ul className="mt-1">
            {EXAMPLES.map((example) => (
              <li key={example}>
                <button
                  type="button"
                  onClick={() => setQuestion(example)}
                  className="min-h-11 py-2 text-left underline decoration-navy-muted underline-offset-4 hover:decoration-navy"
                >
                  {example}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </PageBody>
    </form>
  );
}
