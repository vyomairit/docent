// Mirrors the backend's Pydantic models, so field names stay in snake_case.

export type DecisionStatus =
  | "planning"
  | "awaiting_clarification"
  | "awaiting_plan_approval"
  | "researching"
  | "scoring"
  | "awaiting_final_approval"
  | "complete"
  | "failed";

export interface Criterion {
  name: string;
  weight: number;
}

export interface ResearchTask {
  option: string;
  criterion: string;
  query: string;
}

export interface DecisionPlan {
  options: string[];
  criteria: Criterion[];
  assumptions: string[];
  tasks: ResearchTask[];
}

export interface Evidence {
  id: string;
  option: string;
  criterion: string;
  title: string;
  url: string;
  excerpt: string;
  retrieved_at: string;
}

export interface CriterionScore {
  option: string;
  criterion: string;
  score: number;
  reason: string;
  evidence_ids: string[];
}

export interface OptionTotal {
  option: string;
  total: number;
  /** Share of the criteria weight that has evidence, from 0 to 1. */
  coverage: number;
}

export interface DecisionSummary {
  id: string;
  question: string;
  status: DecisionStatus;
  created_at: string;
}

export interface Decision extends DecisionSummary {
  clarification: string | null;
  plan: DecisionPlan | null;
  evidence: Evidence[];
  gaps: string[];
  scores: CriterionScore[];
  totals: OptionTotal[];
  recommendation: string | null;
  error: string | null;
}

export type DecisionReply =
  { action: "answer"; message: string } | { action: "revise"; message: string } | { action: "approve" };
