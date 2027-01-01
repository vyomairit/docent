import { Link, Route, Routes } from "react-router";
import { AppShell } from "./components/AppShell";
import { PageBody } from "./components/Page";
import { AskPage } from "./pages/AskPage";
import { DecisionPage } from "./pages/DecisionPage";

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<AskPage />} />
        <Route path="decisions/:id" element={<DecisionPage />} />
        <Route
          path="*"
          element={
            <PageBody>
              This page doesn't exist.{" "}
              <Link to="/" className="underline">
                Ask a question
              </Link>
            </PageBody>
          }
        />
      </Route>
    </Routes>
  );
}
