import { useEffect } from "react";
import { NavLink } from "react-router";
import { statusLabels } from "../../lib/decision";
import { useDecisionStore } from "../../stores/decisionStore";

export function HistoryList() {
  const { history, historyError, loadHistory } = useDecisionStore();

  useEffect(() => {
    void loadHistory();
  }, [loadHistory]);

  return (
    <nav aria-label="Past decisions" className="mt-5 lg:mt-8">
      {historyError && <p className="text-sm text-cream-muted">Past decisions couldn't be loaded.</p>}
      {!historyError && history.length === 0 && (
        <p className="text-sm text-cream-muted">Your decisions will be listed here.</p>
      )}
      <ul className="flex gap-2 overflow-x-auto lg:block lg:space-y-1">
        {history.map((item) => (
          <li key={item.id} className="w-60 max-w-full shrink-0 lg:w-auto">
            <NavLink
              to={`/decisions/${encodeURIComponent(item.id)}`}
              className={({ isActive }) =>
                `block border-l-4 p-3 hover:bg-navy-light ${isActive ? "border-lime bg-navy-light" : "border-transparent"}`
              }
            >
              <span className="line-clamp-3 leading-snug">{item.question}</span>
              <span className="mt-1 block text-sm text-cream-muted">{statusLabels[item.status]}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
