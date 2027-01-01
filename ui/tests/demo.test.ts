import { afterEach, expect, test, vi } from "vitest";
import { demoApi } from "../src/api/demo";

afterEach(() => vi.useRealTimers());

test("the demo runs from question to approved decision", async () => {
  vi.useFakeTimers();
  const { id } = await demoApi.create("Which one?");
  const next = async () => {
    vi.advanceTimersByTime(3000);
    return (await demoApi.get(id)).status;
  };
  expect(await next()).toBe("awaiting_plan_approval");
  await demoApi.reply(id, { action: "approve" });
  expect(await next()).toBe("scoring");
  expect(await next()).toBe("awaiting_final_approval");
  expect((await demoApi.reply(id, { action: "approve" })).status).toBe("complete");
});

test("sample totals match the sample scores", async () => {
  const { plan, scores, totals } = await demoApi.get("sample");
  for (const { option, total, coverage } of totals) {
    const supported = plan!.criteria.flatMap((c) => {
      const score = scores.find((s) => s.option === option && s.criterion === c.name);
      return score ? [{ weight: c.weight, score: score.score }] : [];
    });
    const weight = supported.reduce((sum, s) => sum + s.weight, 0);
    expect(coverage).toBeCloseTo(weight, 2);
    expect(total).toBeCloseTo(supported.reduce((sum, s) => sum + s.weight * s.score, 0) / weight, 2);
  }
});
