import type { Decision } from "../src/types/decision";

export function makeDecision(changes: Partial<Decision> = {}): Decision {
  return {
    id: "d1",
    question: "pgvector or OpenSearch?",
    status: "awaiting_final_approval",
    created_at: "2027-01-02T00:00:00Z",
    clarification: null,
    plan: {
      options: ["pgvector", "OpenSearch"],
      criteria: [
        { name: "Cost", weight: 3 },
        { name: "Operations", weight: 2 },
      ],
      assumptions: ["Postgres is already in use"],
      tasks: [{ option: "pgvector", criterion: "Cost", query: "pgvector cost" }],
    },
    evidence: [
      {
        id: "E1",
        option: "pgvector",
        criterion: "Cost",
        title: "Pricing page",
        url: "https://example.com/pricing",
        excerpt: "Costs less",
        retrieved_at: "2027-01-02",
      },
    ],
    gaps: [],
    scores: [
      { option: "pgvector", criterion: "Cost", score: 4, reason: "Cheaper to run", evidence_ids: ["E1"] },
    ],
    totals: [
      { option: "pgvector", total: 4, coverage: 0.6 },
      { option: "OpenSearch", total: 0, coverage: 0 },
    ],
    recommendation: null,
    error: null,
    ...changes,
  };
}
