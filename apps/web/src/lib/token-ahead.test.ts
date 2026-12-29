import type { Session, SessionState } from "@tokuly/api";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { keepTokenAhead } from "./token-ahead";

const MINUTE = 60_000;

/** A session whose tokens are to be replaced after 14 minutes, and the page it is on. */
function page() {
  const listeners = new Set<(state: SessionState) => void>();
  let renewAtMs = Date.now() + 14 * MINUTE;
  const fake = {
    answers: true,
    asked: 0,
    adopt() {
      renewAtMs = Date.now() + 14 * MINUTE;
      for (const listener of listeners) listener({ status: "signedOut" });
    },
  };
  const session = {
    subscribe(listener: (state: SessionState) => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    renewalInMs: () => renewAtMs - Date.now(),
    async accessToken() {
      fake.asked += 1;
      if (!fake.answers) throw new Error("no answer");
      fake.adopt();
      return "token";
    },
  } as unknown as Session;
  return { fake, session };
}

const tab = Object.assign(new EventTarget(), { visibilityState: "visible" });
const show = (visibilityState: string) => {
  tab.visibilityState = visibilityState;
  tab.dispatchEvent(new Event("visibilitychange"));
};

beforeEach(() => {
  vi.useFakeTimers();
  tab.visibilityState = "visible";
  vi.stubGlobal("document", tab);
  vi.stubGlobal("window", new EventTarget());
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("replaces the token before it runs out, each time, while the page is in front", async () => {
  const { fake, session } = page();
  const stop = keepTokenAhead(session);
  await vi.advanceTimersByTimeAsync(13 * MINUTE);
  expect(fake.asked).toBe(0);
  await vi.advanceTimersByTimeAsync(MINUTE);
  expect(fake.asked).toBe(1);
  await vi.advanceTimersByTimeAsync(14 * MINUTE);
  expect(fake.asked).toBe(2);
  stop();
  await vi.advanceTimersByTimeAsync(60 * MINUTE);
  expect(fake.asked).toBe(2);
});

it("asks for none while nobody looks at the page, and at once when it is back", async () => {
  const { fake, session } = page();
  keepTokenAhead(session);
  show("hidden");
  await vi.advanceTimersByTimeAsync(60 * MINUTE);
  expect(fake.asked).toBe(0);
  show("visible");
  expect(fake.asked).toBe(1);
});

it("sees soon after the device woke that the token ran out while its timers stood still", async () => {
  const { fake, session } = page();
  keepTokenAhead(session);
  vi.setSystemTime(Date.now() + 60 * MINUTE);
  await vi.advanceTimersByTimeAsync(20_000);
  expect(fake.asked).toBe(1);
});

it("does not go on asking a server that does not answer, but asks when the network is back", async () => {
  const { fake, session } = page();
  fake.answers = false;
  keepTokenAhead(session);
  await vi.advanceTimersByTimeAsync(60 * MINUTE);
  expect(fake.asked).toBe(1);
  fake.answers = true;
  window.dispatchEvent(new Event("online"));
  expect(fake.asked).toBe(2);
});
