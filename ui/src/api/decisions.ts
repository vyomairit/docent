import type { Decision, DecisionReply, DecisionSummary } from "../types/decision";
import { client } from "./client";
import { demoApi } from "./demo";

export interface DecisionsApi {
  list(): Promise<DecisionSummary[]>;
  get(id: string): Promise<Decision>;
  create(question: string): Promise<Decision>;
  reply(id: string, reply: DecisionReply): Promise<Decision>;
}

const path = (id: string) => `/decisions/${encodeURIComponent(id)}`;

export const httpApi: DecisionsApi = {
  list: async () => (await client.get<DecisionSummary[]>("/decisions")).data,
  get: async (id) => (await client.get<Decision>(path(id))).data,
  create: async (question) => (await client.post<Decision>("/decisions", { question })).data,
  reply: async (id, reply) => (await client.post<Decision>(`${path(id)}/reply`, reply)).data,
};

export const isDemo = import.meta.env.MODE === "demo";
export const decisionsApi: DecisionsApi = isDemo ? demoApi : httpApi;
