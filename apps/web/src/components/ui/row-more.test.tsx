// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { RowMore } from "./row-more";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const code = vi.hoisted(() => ({ arrive: undefined as (() => void) | undefined }));
vi.mock("#/lib/use-translation", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
vi.mock("./row-menu", async (original) => {
  await new Promise<void>((resolve) => {
    code.arrive = resolve;
  });
  return original();
});

it("keeps the focus on the ⋯ when the menu's code arrives under it", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(<RowMore name="a" menu={[{ label: "x", onSelect() {} }]} />),
  );
  const first = host.querySelector("button")!;
  act(() => first.focus());
  await vi.waitFor(() => expect(code.arrive).toBeDefined());
  await act(async () => {
    code.arrive?.();
    await import("./row-menu");
  });
  await vi.waitFor(() => expect(first.isConnected).toBe(false));
  const now = host.querySelector("button[aria-haspopup]");
  expect(now).not.toBeNull();
  expect(document.activeElement).toBe(now);
});
