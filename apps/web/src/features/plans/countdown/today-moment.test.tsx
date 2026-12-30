// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useTodayMoment } from "./today-moment";

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers();
  window.localStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("opens by itself once on the day, when the person has left the field they were in", () => {
  const field = document.body.appendChild(document.createElement("input"));
  const root = createRoot(document.createElement("div"));
  let open = false;
  let close = () => {};
  function Page({ day }: { day?: string }) {
    const [shown, setShown] = useTodayMoment("me", "countdown", day);
    open = shown;
    close = () => setShown(false);
    return null;
  }
  act(() => root.render(<Page />));
  field.focus();
  // Midnight comes while they write.
  act(() => root.render(<Page day="2026-12-31" />));
  expect(open).toBe(false);
  act(() => {
    field.blur();
    vi.advanceTimersByTime(500);
  });
  expect(open).toBe(true);
  act(() => close());
  act(() => vi.advanceTimersByTime(2_000));
  expect(open).toBe(false);
  act(() => root.unmount());
  field.remove();
});
