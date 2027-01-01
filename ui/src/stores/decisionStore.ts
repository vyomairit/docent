import { create } from "zustand";
import { errorMessage, isNotFound } from "../api/client";
import { decisionsApi } from "../api/decisions";
import type { Decision, DecisionReply, DecisionSummary } from "../types/decision";

interface DecisionStore {
  history: DecisionSummary[];
  historyError: string | null;
  current: Decision | null;
  currentError: string | null;
  /** False when retrying cannot help, such as for a missing decision. */
  canRetry: boolean;
  loadHistory: () => Promise<void>;
  load: (id: string) => Promise<void>;
  ask: (question: string) => Promise<Decision>;
  reply: (id: string, reply: DecisionReply) => Promise<void>;
}

// Only the newest request may update `current`, so a slow response
// cannot replace a newer state or another decision.
let latestRequest = 0;

const withSummary = (history: DecisionSummary[], { id, question, status, created_at }: Decision) => {
  const summary = { id, question, status, created_at };
  return history.some((item) => item.id === id)
    ? history.map((item) => (item.id === id ? summary : item))
    : [summary, ...history];
};

export const useDecisionStore = create<DecisionStore>()((set, get) => ({
  history: [],
  historyError: null,
  current: null,
  currentError: null,
  canRetry: true,

  loadHistory: async () => {
    try {
      set({ history: await decisionsApi.list(), historyError: null });
    } catch (error) {
      set({ historyError: errorMessage(error) });
    }
  },

  load: async (id) => {
    const request = ++latestRequest;
    if (get().current?.id !== id) set({ current: null, currentError: null });
    try {
      const current = await decisionsApi.get(id);
      if (request !== latestRequest) return;
      set((state) => ({
        current,
        currentError: null,
        canRetry: true,
        history: withSummary(state.history, current),
      }));
    } catch (error) {
      if (request !== latestRequest) return;
      set(
        isNotFound(error)
          ? {
              currentError: "This decision doesn't exist. Check the link or ask a new question.",
              canRetry: false,
            }
          : { currentError: errorMessage(error), canRetry: true },
      );
    }
  },

  ask: async (question) => {
    const current = await decisionsApi.create(question);
    latestRequest++;
    set((state) => ({ current, currentError: null, history: withSummary(state.history, current) }));
    return current;
  },

  reply: async (id, reply) => {
    const request = ++latestRequest;
    const current = await decisionsApi.reply(id, reply);
    set((state) => ({
      ...(request === latestRequest ? { current, currentError: null } : {}),
      history: withSummary(state.history, current),
    }));
  },
}));
