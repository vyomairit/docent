import { useEffect, useRef, useState } from "react";
import { outcome, strongestScore } from "../../lib/decision";
import type { CriterionScore, Decision, DecisionPlan } from "../../types/decision";
import { EvidencePanel } from "../evidence/EvidencePanel";
import { ScoreChart } from "./ScoreChart";

function TextList({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section>
      <h2 className="text-xl font-bold">{title}</h2>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {items.map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

export function DecisionVerdict({ decision }: { decision: Decision }) {
  const totals = [...decision.totals].sort((a, b) => b.total - a.total);
  return (
    <>
      <p className="mt-6 text-[min(2.25rem,11vw)] leading-tight font-bold tracking-tight wrap-anywhere lg:text-6xl">
        <span className={decision.recommendation ? "bg-lime box-decoration-clone px-3 text-navy" : ""}>
          {outcome(decision)}
        </span>
      </p>
      <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-1 text-lg">
        {totals.map((total) => (
          <li key={total.option}>
            {total.option} <strong>{total.total.toFixed(1)}</strong> out of 5
            {total.coverage < 1 && (
              <span className="text-cream-muted">
                , with evidence for {Math.round(total.coverage * 100)}% of the weighting
              </span>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

export function DecisionResult({ decision, plan }: { decision: Decision; plan: DecisionPlan }) {
  // A new object for each click, so choosing the same bar again still scrolls to its evidence.
  const [choice, setChoice] = useState<{ key: string } | null>(null);
  const keyOf = (score: CriterionScore) => JSON.stringify([score.option, score.criterion]);
  const selected = decision.scores.find((score) => keyOf(score) === choice?.key) ?? strongestScore(decision);
  const panel = useRef<HTMLElement>(null);

  // On small screens the evidence sits below the chart, so bring it into view once a bar is chosen.
  useEffect(() => {
    if (choice) panel.current?.scrollIntoView({ block: "nearest" });
  }, [choice]);

  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-6 wrap-anywhere xl:grid-cols-[minmax(0,1fr)_22rem]">
      <ScoreChart
        plan={plan}
        scores={decision.scores}
        recommendation={decision.recommendation}
        selected={selected}
        onSelect={(score) => setChoice({ key: keyOf(score) })}
      />
      <div className="space-y-8 self-start xl:sticky xl:top-8">
        {selected && <EvidencePanel ref={panel} score={selected} evidence={decision.evidence} />}
        <TextList title="Missing evidence" items={decision.gaps} />
        <TextList title="Assumptions" items={plan.assumptions} />
      </div>
    </div>
  );
}
