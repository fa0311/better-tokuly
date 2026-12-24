import { expect, test } from "vitest";
import { answerKey, bestDays, type Plan, planPath, readPlan, withAnswer } from "./plan.ts";

const plan: Plan = { title: "カラオケ", days: [20_500, 20_501, 20_507], answers: [] };

test("a plan comes back from its card as it was, with everybody's answers", () => {
  const answered = withAnswer(plan, { key: "ab_-", name: "はる", marks: [2, 0, 1] });
  expect(readPlan(planPath(answered) ?? "")).toEqual(answered);
});

test("answering again changes one's own answer and nobody else's", () => {
  const first = withAnswer(plan, { key: "aaaa", name: "はる", marks: [2, 0, 1] });
  const both = withAnswer(first, { key: "bbbb", name: "ゆい", marks: [2, 2, 2] });
  const again = withAnswer(both, { key: "aaaa", name: "はる", marks: [0, 2, 0] });
  expect(again.answers.map(({ marks }) => marks)).toEqual([
    [0, 2, 0],
    [2, 2, 2],
  ]);
  expect(bestDays(again)).toEqual([20_501]);
  expect(bestDays(plan)).toEqual([]);
});

test("a card holds eight answers in Japanese, and says when it is full", () => {
  let full: Plan = {
    title: "あ".repeat(20),
    days: [1, 2, 3, 4, 5, 6].map((n) => 20_500 + n),
    answers: [],
  };
  let held = 0;
  while (planPath(full) && held < 50) {
    held += 1;
    full = withAnswer(full, {
      key: answerKey(`${held}`.padStart(22, "0").slice(-4)),
      name: "なまえがながいひと",
      marks: [2, 2, 2, 2, 2, 2],
    });
  }
  expect(held).toBeGreaterThanOrEqual(9);
  expect(held).toBeLessThan(50);
});

test("a path somebody made up is no plan", () => {
  for (const path of [
    "/",
    "/?d=",
    "/?d=%%%",
    "/?d=AAAA",
    `/?d=${btoa("t\nfoo!,1\n")}`,
    `/?d=${btoa("t\nfsg\nabcd9x")}`,
  ])
    expect(readPlan(path)).toBeUndefined();
});
