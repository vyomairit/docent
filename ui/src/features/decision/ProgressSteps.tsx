import { isWorking, statusLabels } from "../../lib/decision";
import type { DecisionStatus } from "../../types/decision";

const STEPS = ["Plan", "Research", "Score", "Decide"];

const position: Record<DecisionStatus, number> = {
  planning: 0,
  awaiting_clarification: 0,
  awaiting_plan_approval: 0,
  researching: 1,
  scoring: 2,
  awaiting_final_approval: 3,
  complete: 4,
  failed: -1,
};

export function ProgressSteps({ status }: { status: DecisionStatus }) {
  if (status === "failed" || status === "complete") return null;
  const now = position[status];
  return (
    <div className="max-w-2xl">
      <ol className="grid grid-cols-4 gap-1">
        {STEPS.map((step, index) => (
          <li key={step} aria-current={index === now ? "step" : undefined}>
            <span
              className={`block h-2 ${index < now ? "bg-cream" : index === now ? "bg-lime" : "bg-navy-light"} ${
                index === now && isWorking(status) ? "animate-pulse" : ""
              }`}
            />
            <span className={`mt-1 block text-sm ${index === now ? "font-semibold" : "text-cream-muted"}`}>
              {step}
            </span>
          </li>
        ))}
      </ol>
      <p role="status" className="mt-2">
        {statusLabels[status]}
        {isWorking(status) && "…"}
      </p>
    </div>
  );
}
