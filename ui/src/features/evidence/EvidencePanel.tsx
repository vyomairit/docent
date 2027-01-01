import type { Ref } from "react";
import { safeUrl } from "../../lib/decision";
import type { CriterionScore, Evidence } from "../../types/decision";

interface Props {
  ref?: Ref<HTMLElement>;
  score: CriterionScore;
  evidence: Evidence[];
}

export function EvidencePanel({ ref, score, evidence }: Props) {
  const cited = evidence.filter((item) => score.evidence_ids.includes(item.id));
  return (
    <section
      ref={ref}
      aria-label="Evidence"
      aria-live="polite"
      className="on-navy scroll-my-4 rounded-md bg-navy p-5 text-cream"
    >
      <h2 className="text-xl font-bold">
        Why {score.option} got {score.score} for {score.criterion.toLowerCase()}
      </h2>
      <p className="mt-2">{score.reason}</p>
      <ul className="mt-5 space-y-5">
        {cited.map((item) => {
          const href = safeUrl(item.url);
          return (
            <li key={item.id}>
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold underline decoration-lime decoration-2 underline-offset-4"
                >
                  {item.title || href}
                </a>
              ) : (
                <span className="font-semibold">{item.title}</span>
              )}
              <blockquote className="mt-1 border-l-2 border-cream-muted pl-3 break-words">
                {item.excerpt}
              </blockquote>
              <p className="mt-1 text-sm text-cream-muted">
                {item.id}, retrieved {item.retrieved_at}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
