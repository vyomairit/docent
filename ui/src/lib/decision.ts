import type { CriterionScore, Decision, DecisionStatus } from "../types/decision";

const WORKING: DecisionStatus[] = ["planning", "researching", "scoring"];

export const isWorking = (status: DecisionStatus) => WORKING.includes(status);

export const statusLabels: Record<DecisionStatus, string> = {
  planning: "Planning",
  awaiting_clarification: "Needs your answer",
  awaiting_plan_approval: "Plan ready to review",
  researching: "Researching",
  scoring: "Scoring",
  awaiting_final_approval: "Result ready to review",
  complete: "Complete",
  failed: "Failed",
};

/** Same threshold as the backend: below half coverage there is no recommendation. */
const MIN_COVERAGE = 0.5;

export function outcome(decision: Pick<Decision, "recommendation" | "totals">): string {
  if (decision.recommendation) return `Choose ${decision.recommendation}`;
  const thin = decision.totals.length === 0 || decision.totals.some((t) => t.coverage < MIN_COVERAGE);
  return thin ? "Not enough evidence" : "Too close to call";
}

/** The score that added most to the result, taken from the recommended option if there is one. */
export function strongestScore({
  plan,
  scores,
  recommendation,
}: Pick<Decision, "plan" | "scores" | "recommendation">): CriterionScore | null {
  const weight = (score: CriterionScore) =>
    plan?.criteria.find((criterion) => criterion.name === score.criterion)?.weight ?? 0;
  return scores
    .filter((score) => !recommendation || score.option === recommendation)
    .reduce<CriterionScore | null>(
      (best, score) => (!best || weight(score) * score.score > weight(best) * best.score ? score : best),
      null,
    );
}

/** Evidence URLs come from the web, so only http and https links are allowed. */
export function safeUrl(url: string): string | null {
  try {
    const { protocol, href } = new URL(url);
    return protocol === "http:" || protocol === "https:" ? href : null;
  } catch {
    return null;
  }
}

const OPTION_COLORS = ["bg-option-1", "bg-option-2", "bg-option-3", "bg-option-4"];

/** Lime marks the recommended option. Without a recommendation, no option is highlighted. */
export const optionColor = (index: number, recommended: boolean) =>
  recommended ? "bg-lime" : (OPTION_COLORS[index % OPTION_COLORS.length] ?? "bg-option-1");
