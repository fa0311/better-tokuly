// @vitest-environment jsdom
import { holdAttention } from "@tokuly/core/attention";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { holdPage, pageHeld, personBusy, watchTyping } from "./page-held";
import { usePersonBusy } from "./person-busy";

let field: HTMLTextAreaElement;
let unwatch: () => void;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.useFakeTimers();
  unwatch = watchTyping();
  field = document.body.appendChild(document.createElement("textarea"));
});
afterEach(() => {
  field.remove();
  unwatch();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("is held by what the page would otherwise act over", () => {
  expect([pageHeld(), personBusy()]).toEqual([false, false]);
  // An upload holds the page, not what comes up beside it.
  const uploaded = holdPage();
  expect([pageHeld(), personBusy()]).toEqual([true, false]);
  uploaded();
  const done = holdAttention();
  expect([pageHeld(), personBusy()]).toEqual([true, true]);
  done();
  // A field they are in holds only what comes up over it; words in it hold both.
  field.focus();
  expect([pageHeld(), personBusy()]).toEqual([false, true]);
  field.value = "書いている";
  field.dispatchEvent(new Event("input", { bubbles: true }));
  field.blur();
  expect([pageHeld(), personBusy()]).toEqual([true, true]);
  field.value = "";
  expect([pageHeld(), personBusy()]).toEqual([false, false]);
});

it("tells what waits: at once when they begin, soon after when they are done", () => {
  const root = createRoot(document.createElement("div"));
  let busy = false;
  function Waiting({ asked }: { asked: boolean }) {
    busy = usePersonBusy(asked);
    return null;
  }
  act(() => root.render(<Waiting asked />));
  expect(busy).toBe(false);
  act(() => field.focus());
  expect(busy).toBe(true);
  act(() => {
    field.blur();
    vi.advanceTimersByTime(500);
  });
  expect(busy).toBe(false);
  let done = () => {};
  act(() => {
    done = holdAttention();
  });
  expect(busy).toBe(true);
  act(() => done());
  expect(busy).toBe(false);

  // Nothing waits: nothing is looked at.
  act(() => root.render(<Waiting asked={false} />));
  act(() => field.focus());
  expect([busy, vi.getTimerCount()]).toEqual([false, 0]);
  act(() => root.unmount());
});
