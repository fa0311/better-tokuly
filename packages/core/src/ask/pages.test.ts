import { expect, it } from "vitest";
import { ASK_PAGES, askPageRows } from "./pages";

it("has every page in its place before anything is read", () => {
  const rows = askPageRows({ counts: undefined, answers: undefined, flames: undefined });
  expect(rows.map(({ page }) => page)).toEqual(ASK_PAGES);
  expect(rows.filter(({ badge }) => badge)).toEqual([]);
});

it("says what waits: new questions, flames, answers anybody can read", () => {
  const rows = askPageRows({
    counts: { unread: 3 },
    answers: 12,
    flames: { total: 9, unseen: 2 },
  });
  const of = Object.fromEntries(rows.map(({ page, ...row }) => [page, row]));
  expect(of.inbox).toEqual({ note: "inboxNew", count: 3, badge: 3 });
  expect(of.myAnswers).toEqual({ note: "myAnswersLead", count: 12 });
  expect(of.flames).toEqual({ note: "flamesCount", count: 9, badge: 2 });
});
