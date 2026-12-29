// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useNow } from "./use-now";

const START = Date.parse("2026-12-29T12:00:00Z");

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers({ now: START });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

/** The hook in a component of its own; `asked` is what it is called with. */
function reader(...asked: Parameters<typeof useNow>) {
  const root = createRoot(document.createElement("div"));
  const seen = { now: 0, ask, close: () => act(() => root.unmount()) };
  function Reader({ args }: { args: Parameters<typeof useNow> }) {
    seen.now = useNow(...args);
    return null;
  }
  function ask(...args: Parameters<typeof useNow>) {
    act(() => root.render(<Reader args={args} />));
  }
  ask(...asked);
  return seen;
}

const pass = (ms: number) => act(() => vi.advanceTimersByTime(ms));

it("reads the clock again every so often, with one timer for all that ask equally often", () => {
  const first = reader(10_000);
  const second = reader(10_000);
  expect(vi.getTimerCount()).toBe(1);
  pass(10_000);
  expect([first.now, second.now]).toEqual([START + 10_000, START + 10_000]);

  first.close();
  pass(10_000);
  expect(second.now).toBe(START + 20_000);
  second.close();
  expect(vi.getTimerCount()).toBe(0);
});

it("stands still while it is not asked, and is right at once when it is", () => {
  const clock = reader(250, false);
  pass(5000);
  expect(clock.now).toBe(START);
  clock.ask(250, true);
  expect(clock.now).toBe(START + 5000);
});

it("is right again when a tab whose timers were slowed down is looked at", () => {
  const clock = reader(30_000);
  vi.setSystemTime(START + 12_000);
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(clock.now).toBe(START + 12_000);
});
