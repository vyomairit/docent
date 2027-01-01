import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { beforeEach, expect, test, vi } from "vitest";
import { App } from "../src/App";
import { decisionsApi } from "../src/api/decisions";
import { useDecisionStore } from "../src/stores/decisionStore";
import { makeDecision } from "./fixtures";

vi.mock("../src/api/decisions", () => ({
  isDemo: false,
  decisionsApi: { list: vi.fn(), get: vi.fn(), create: vi.fn(), reply: vi.fn() },
}));

const api = vi.mocked(decisionsApi);

const open = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );

beforeEach(() => {
  vi.resetAllMocks();
  useDecisionStore.setState(useDecisionStore.getInitialState(), true);
  api.list.mockResolvedValue([]);
});

test("asking a question opens its decision", async () => {
  const plan = makeDecision({ status: "awaiting_plan_approval" });
  api.create.mockResolvedValue(plan);
  api.get.mockResolvedValue(plan);
  open("/");
  const submit = screen.getByRole("button", { name: "Plan the research" });
  expect(submit).toBeDisabled();
  await userEvent.type(screen.getByLabelText("What do you need to decide?"), "  Which one?  ");
  await userEvent.click(submit);
  expect(api.create).toHaveBeenCalledWith("Which one?");
  expect(await screen.findByRole("heading", { name: "Comparing pgvector and OpenSearch" })).toBeVisible();
});

test("a failed submission keeps the question", async () => {
  api.create.mockRejectedValue(new Error("Server is down"));
  open("/");
  const box = screen.getByLabelText("What do you need to decide?");
  await userEvent.type(box, "Which one?");
  await userEvent.click(screen.getByRole("button", { name: "Plan the research" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Server is down");
  expect(box).toHaveValue("Which one?");
});

test("approving the plan starts research", async () => {
  api.get.mockResolvedValueOnce(makeDecision({ status: "awaiting_plan_approval" }));
  const researching = makeDecision({ status: "researching" });
  api.reply.mockResolvedValue(researching);
  open("/decisions/d1");
  const approve = await screen.findByRole("button", { name: "Approve and start research" });
  api.get.mockResolvedValue(researching);
  await userEvent.click(approve);
  expect(api.reply).toHaveBeenCalledWith("d1", { action: "approve" });
  expect(await screen.findByRole("status")).toHaveTextContent("Researching");
});

test("comments are sent as changes, not as approval", async () => {
  const plan = makeDecision({ status: "awaiting_plan_approval" });
  api.get.mockResolvedValue(plan);
  api.reply.mockResolvedValue(plan);
  open("/decisions/d1");
  await userEvent.click(await screen.findByRole("button", { name: "Ask for changes" }));
  const box = screen.getByLabelText("What should change in this plan?");
  expect(box).toHaveFocus();
  expect(screen.queryByRole("button", { name: "Approve and start research" })).toBeNull();
  await userEvent.type(box, "Add latency");
  await userEvent.click(screen.getByRole("button", { name: "Send changes" }));
  expect(api.reply).toHaveBeenCalledWith("d1", { action: "revise", message: "Add latency" });
});

test("cancelling keeps the draft and returns focus", async () => {
  api.get.mockResolvedValue(makeDecision());
  open("/decisions/d1");
  await userEvent.click(await screen.findByRole("button", { name: "Ask for changes" }));
  await userEvent.type(screen.getByLabelText("What should Docent reconsider?"), "Check cost");
  await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
  const changes = screen.getByRole("button", { name: "Ask for changes" });
  expect(changes).toHaveFocus();
  await userEvent.click(changes);
  expect(screen.getByLabelText("What should Docent reconsider?")).toHaveValue("Check cost");
  expect(api.reply).not.toHaveBeenCalled();
});

test("a failed approval can be retried", async () => {
  api.get.mockResolvedValue(makeDecision());
  api.reply.mockRejectedValue(new Error("Server is down"));
  open("/decisions/d1");
  const approve = await screen.findByRole("button", { name: "Approve decision" });
  await userEvent.click(approve);
  expect(await screen.findByRole("alert")).toHaveTextContent("Server is down");
  expect(approve).toBeEnabled();
});

test("selecting a bar shows its evidence, and missing evidence is stated", async () => {
  const { scores } = makeDecision();
  const operations = {
    ...scores[0]!,
    criterion: "Operations",
    score: 5,
    reason: "Easy to run",
    evidence_ids: [],
  };
  api.get.mockResolvedValue(makeDecision({ scores: [operations, ...scores] }));
  open("/decisions/d1");
  // Cost adds 3 x 4 and Operations adds 2 x 5, so Cost is shown first.
  expect(await screen.findByText("Cheaper to run")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "pgvector, Operations: 5 out of 5" }));
  expect(screen.getByText("Easy to run")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "pgvector, Cost: 4 out of 5" }));
  expect(screen.getByRole("link", { name: "Pricing page" })).toHaveAttribute(
    "href",
    "https://example.com/pricing",
  );
  expect(screen.getByText("Not enough evidence")).toBeVisible();
  expect(screen.getAllByText("OpenSearch: no evidence found")).toHaveLength(2);
});

test("a slow response for one decision does not replace another", async () => {
  let finishFirst: (value: ReturnType<typeof makeDecision>) => void = () => {};
  api.get.mockImplementation((id) =>
    id === "slow" ? new Promise((resolve) => (finishFirst = resolve)) : Promise.resolve(makeDecision({ id })),
  );
  const slow = useDecisionStore.getState().load("slow");
  await useDecisionStore.getState().load("fast");
  finishFirst(makeDecision({ id: "slow" }));
  await slow;
  expect(useDecisionStore.getState().current?.id).toBe("fast");
});

test("choosing a bar scrolls to its evidence every time, but loading the page does not", async () => {
  const scroll = vi.spyOn(Element.prototype, "scrollIntoView");
  api.get.mockResolvedValue(makeDecision());
  open("/decisions/d1");
  const bar = await screen.findByRole("button", { name: "pgvector, Cost: 4 out of 5" });
  expect(scroll).not.toHaveBeenCalled();
  await userEvent.click(bar);
  await userEvent.click(bar);
  expect(scroll).toHaveBeenCalledTimes(2);
  scroll.mockRestore();
});
