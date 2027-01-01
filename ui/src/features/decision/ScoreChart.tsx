import { optionColor } from "../../lib/decision";
import type { CriterionScore, DecisionPlan } from "../../types/decision";

const MAX_SCORE = 5;
const MIN_BAR_PX = 8;
const MAX_BAR_PX = 44;

interface Props {
  plan: DecisionPlan;
  scores: CriterionScore[];
  recommendation: string | null;
  selected: CriterionScore | null;
  onSelect: (score: CriterionScore) => void;
}

/** Bar length is the score and thickness is the weight, so area shows how much it counted. */
export function ScoreChart({ plan, scores, recommendation, selected, onSelect }: Props) {
  const totalWeight = plan.criteria.reduce((sum, item) => sum + item.weight, 0);
  const heaviest = Math.max(...plan.criteria.map((item) => item.weight));

  return (
    <section aria-labelledby="scores-heading" className="on-navy rounded-md bg-navy p-5 text-cream lg:p-8">
      <h2 id="scores-heading" className="text-2xl font-bold tracking-tight">
        How the options compare
      </h2>
      <p className="mt-1 text-cream-muted">
        Longer bars scored higher. Thicker bars count for more. Select a bar to see its evidence.
      </p>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
        {plan.options.map((option, index) => (
          <li key={option} className="flex items-center gap-2">
            <span className={`size-3 ${optionColor(index, option === recommendation)}`} />
            {option}
          </li>
        ))}
      </ul>
      <div className="mt-6 space-y-7">
        {plan.criteria.map((criterion) => (
          <div key={criterion.name}>
            <h3 className="flex flex-wrap justify-between gap-x-4 font-semibold">
              {criterion.name}
              <span className="font-normal text-cream-muted">
                {Math.round((criterion.weight / totalWeight) * 100)}% of the total
              </span>
            </h3>
            <div className="mt-1 border-l-2 border-cream-muted">
              {plan.options.map((option, index) => {
                const score = scores.find((s) => s.option === option && s.criterion === criterion.name);
                if (!score) {
                  return (
                    <p key={option} className="py-1 pl-3 text-cream-muted">
                      {option}: no evidence found
                    </p>
                  );
                }
                const isSelected = score === selected;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`${option}, ${criterion.name}: ${score.score} out of ${MAX_SCORE}`}
                    onClick={() => onSelect(score)}
                    className={`flex min-h-7 w-full items-center gap-3 py-0.5 pr-2 text-left hover:bg-navy-light ${
                      isSelected ? "bg-navy-light" : ""
                    }`}
                  >
                    <span className="flex-1">
                      <span
                        className={`block ${optionColor(index, option === recommendation)}`}
                        style={{
                          width: `${(score.score / MAX_SCORE) * 100}%`,
                          height: Math.max(MIN_BAR_PX, (criterion.weight / heaviest) * MAX_BAR_PX),
                        }}
                      />
                    </span>
                    <span className={`w-4 tabular-nums ${isSelected ? "font-bold text-lime" : ""}`}>
                      {score.score}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
