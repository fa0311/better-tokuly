import type { Response } from "@tokuly/miniapp/protocol";
import { expect, it } from "vitest";
import { pageCalls } from "./page";

const hello = { method: "hello" } as const;
const profile = { method: "getProfile" } as const;

function page() {
  const heard: Response[] = [];
  return {
    calls: pageCalls((response) => heard.push(response)),
    ids: () => heard.map((r) => r.id),
  };
}

it("answers a call once", () => {
  const { calls, ids } = page();
  const asked = calls.asked("1", profile);
  asked.refuse("CANCELLED", "no");
  asked.answer({});
  expect(ids()).toEqual(["1"]);
});

it("says nothing to the page that came after the one that asked, also under the same id", () => {
  const { calls, ids } = page();
  const before = calls.asked(1, profile);
  calls.left();
  const after = calls.asked(1, profile);
  expect([before.gone(), after.gone()]).toEqual([true, false]);
  before.answer("old");
  expect(ids()).toEqual([]);
  after.answer("new");
  expect(ids()).toEqual([1]);
});

it("keeps what a page asked before it had finished loading", () => {
  const { calls } = page();
  calls.asked("h", hello).answer({});
  const early = calls.asked("1", profile);
  calls.loaded();
  expect(early.gone()).toBe(false);
});

it("tells the next page's calls from the last one's when only the end of loading is known", () => {
  const { calls } = page();
  calls.asked("h", hello).answer({});
  calls.loaded();
  const old = calls.asked("1", profile);
  // The next page runs before the frame reports that it loaded.
  calls.asked("h2", hello).answer({});
  const next = calls.asked("2", profile);
  calls.loaded();
  expect([old.gone(), next.gone()]).toEqual([true, false]);
  calls.loaded();
  expect(next.gone()).toBe(true);
});

it("tells them apart too when a page says hello only after it was reported loaded", () => {
  const { calls } = page();
  calls.loaded();
  calls.asked("h", hello).answer({});
  const old = calls.asked("1", profile);
  calls.loaded();
  expect(old.gone()).toBe(true);
  calls.asked("h2", hello).answer({});
  const next = calls.asked("2", profile);
  expect(next.gone()).toBe(false);
  calls.asked("h3", hello).answer({});
  const third = calls.asked("3", profile);
  calls.loaded();
  expect([next.gone(), third.gone()]).toEqual([true, false]);
});
