// @vitest-environment jsdom
import { REVEAL_MS } from "@tokuly/core/quest";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { RevealLayer, reveal } from "./celebrate";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const code = vi.hoisted(() => ({
  asked: Promise.withResolvers<void>(),
  sent: Promise.withResolvers<void>(),
}));
vi.mock("./reveal-card", async () => {
  code.asked.resolve();
  await code.sent.promise;
  return { RevealCard: () => <p>card</p> };
});
vi.mock("#/features/footprints", () => ({ celebrate: vi.fn() }));
vi.mock("#/lib/appearance", () => ({ dopamineFactor: () => 1 }));

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("a card whose code comes late is seen for its whole time", async () => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener() {},
    removeEventListener() {},
  }));
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  const wait = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
  await act(async () => root.render(<RevealLayer />));
  await act(
    async () => void reveal({ kind: "level", level: 2, coins: 0 } as Parameters<typeof reveal>[0]),
  );
  await wait(REVEAL_MS.full * 2);
  expect(container.textContent).toBe("");
  await code.asked.promise;
  code.sent.resolve();
  await act(async () => void (await import("./reveal-card")));
  await wait(0);
  expect(container.textContent).toBe("card");
  await wait(REVEAL_MS.card - 100);
  expect(container.textContent).toBe("card");
  await wait(REVEAL_MS.full - REVEAL_MS.card + 200);
  expect(container.textContent).toBe("");
  act(() => root.unmount());
});
