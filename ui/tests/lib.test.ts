import { AxiosError, type AxiosResponse } from "axios";
import { expect, test } from "vitest";
import { errorMessage } from "../src/api/client";
import { optionColor, outcome, safeUrl } from "../src/lib/decision";

const totals = (a: number, b: number) => [
  { option: "A", total: 3, coverage: a },
  { option: "B", total: 3, coverage: b },
];

test("outcome explains why there is no recommendation", () => {
  expect(outcome({ recommendation: "A", totals: totals(1, 1) })).toBe("Choose A");
  expect(outcome({ recommendation: null, totals: totals(1, 0.4) })).toBe("Not enough evidence");
  expect(outcome({ recommendation: null, totals: [] })).toBe("Not enough evidence");
  expect(outcome({ recommendation: null, totals: totals(1, 0.5) })).toBe("Too close to call");
});

test("only the recommended option is lime", () => {
  expect(optionColor(0, true)).toBe("bg-lime");
  expect(optionColor(0, false)).not.toBe("bg-lime");
  expect(optionColor(1, false)).not.toBe(optionColor(0, false));
});

test("only web links are allowed", () => {
  expect(safeUrl("https://example.com/a")).toBe("https://example.com/a");
  expect(safeUrl("javascript:alert(1)")).toBeNull();
  expect(safeUrl("not a url")).toBeNull();
});

test("errors are readable", () => {
  const withResponse = (status: number, data: unknown) =>
    new AxiosError("x", undefined, undefined, undefined, { status, data } as AxiosResponse);
  expect(errorMessage(withResponse(409, { detail: "Already approved" }))).toBe("Already approved");
  expect(errorMessage(withResponse(500, ""))).toMatch(/isn't responding/);
  expect(errorMessage(withResponse(422, { detail: [{}] }))).toMatch(/rejected.*422/);
  expect(errorMessage(new AxiosError("Network Error"))).toMatch(/isn't responding/);
});
