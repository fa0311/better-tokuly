// @vitest-environment jsdom
import { act, createRef } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { ArrivedPill } from "./arrivals";

Object.assign(globalThis, {
  IS_REACT_ACT_ENVIRONMENT: true,
  ResizeObserver: class {
    observe() {}
    disconnect() {}
  },
});

it("leads to the newest once it is drawn, not before", () => {
  const host = document.body.appendChild(document.createElement("div"));
  const root = createRoot(host);
  const start = createRef<HTMLDivElement>();
  const begins = document.createElement("div");
  begins.getBoundingClientRect = () => new DOMRect(0, 100, 0, 0);
  const went = vi.fn();
  begins.scrollIntoView = went;
  const draw = (drawn: object, label: string | false) =>
    act(() =>
      root.render(
        <ArrivedPill
          start={start}
          newest={{ current: begins }}
          drawn={drawn}
          label={label}
          onShow={() => {}}
          testId="word"
        />,
      ),
    );
  const [old, now, later] = [{}, {}, {}];
  draw(old, "1 new");
  act(() => host.querySelector("button")?.click());
  draw(old, false);
  expect(went).not.toHaveBeenCalled();
  draw(now, false);
  expect(went).toHaveBeenCalledTimes(1);
  // What comes later leads nowhere by itself.
  draw(later, false);
  expect(went).toHaveBeenCalledTimes(1);
  act(() => root.unmount());
});
