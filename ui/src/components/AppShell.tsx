import { Link, Outlet } from "react-router";
import { isDemo } from "../api/decisions";
import { HistoryList } from "../features/history/HistoryList";

export function AppShell() {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="on-navy border-navy-light bg-navy p-5 text-cream max-lg:border-b lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:border-r">
        <div className="flex flex-wrap items-center justify-between gap-3 lg:block">
          <Link to="/" className="text-2xl font-bold tracking-tight">
            Docent
          </Link>
          <Link
            to="/"
            className="flex min-h-11 items-center justify-center rounded-md bg-lime px-4 font-semibold text-navy hover:bg-cream lg:mt-6"
          >
            Ask a question
          </Link>
        </div>
        <HistoryList />
      </aside>
      <div>
        {isDemo && (
          <p className="border-b border-line px-5 py-2 text-sm lg:px-12">
            Demo mode: every question returns the same sample data. No research is done.
          </p>
        )}
        <main>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
