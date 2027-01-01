import type { DecisionPlan } from "../../types/decision";

const listFormat = new Intl.ListFormat("en");

export function PlanSummary({ plan }: { plan: DecisionPlan }) {
  const totalWeight = plan.criteria.reduce((sum, item) => sum + item.weight, 0);
  return (
    <div className="max-w-4xl">
      <h2 className="text-3xl font-bold tracking-tight">Comparing {listFormat.format(plan.options)}</h2>
      <div className="mt-5 grid gap-8 rounded-md bg-navy p-5 text-cream md:grid-cols-2 lg:p-8">
        <section>
          <h3 className="text-xl font-bold">What matters</h3>
          <dl className="mt-2 divide-y divide-navy-light">
            {plan.criteria.map((criterion) => (
              <div key={criterion.name} className="flex justify-between py-2">
                <dt>{criterion.name}</dt>
                <dd className="tabular-nums">{Math.round((criterion.weight / totalWeight) * 100)}%</dd>
              </div>
            ))}
          </dl>
        </section>
        {plan.assumptions.length > 0 && (
          <section>
            <h3 className="text-xl font-bold">Assumptions</h3>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {plan.assumptions.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <details className="mt-6">
        <summary className="cursor-pointer py-2 font-semibold">Searches to run ({plan.tasks.length})</summary>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          {plan.tasks.map((task, index) => (
            <li key={index}>{task.query}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
