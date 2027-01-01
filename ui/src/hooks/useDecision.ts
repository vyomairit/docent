import { useEffect } from "react";
import { isWorking } from "../lib/decision";
import { useDecisionStore } from "../stores/decisionStore";

const POLL_MS = 2000;

/** Loads a decision and keeps it up to date while the agent is working. */
export function useDecision(id: string) {
  const { current, currentError, load } = useDecisionStore();
  const decision = current?.id === id ? current : null;
  const working = decision !== null && isWorking(decision.status);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const poll = async () => {
      await load(id);
      if (stopped) return;
      const state = useDecisionStore.getState();
      const retry = state.currentError !== null && state.canRetry;
      if (retry || (state.current && isWorking(state.current.status))) {
        timer = setTimeout(poll, POLL_MS);
      }
    };

    void poll();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [id, working, load]);

  return { decision, error: currentError };
}
