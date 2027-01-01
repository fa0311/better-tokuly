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
vi.mock("./menu", async () => {
  await new Promise<void>((resolve) => {
    code.arrive = resolve;
  });
  return {
    MenuAt: ({ open, anchor }: { open: boolean; anchor: HTMLElement | null }) => (
      <p data-open={open}>{anchor?.tagName}</p>
    ),
  };
});

it("is one button, pressed and focused, while the menu's code arrives under it", async () => {
  const host = document.body.appendChild(document.createElement("div"));
  await act(async () =>
    createRoot(host).render(<RowMore name="a" menu={[{ label: "x", onSelect() {} }]} />),
  );
  const more = host.querySelector("button")!;
  act(() => more.focus());
  await vi.waitFor(() => expect(code.arrive).toBeDefined());
  await act(async () => {
    code.arrive?.();
    await import("./menu");
  });
  await vi.waitFor(() => expect(host.querySelector("p")?.dataset.open).toBe("false"));
  expect(host.querySelectorAll("button")).toHaveLength(1);
  expect(more.isConnected).toBe(true);
  expect(document.activeElement).toBe(more);

  act(() => more.click());
  expect(host.querySelector("p")?.dataset.open).toBe("true");
  expect(host.querySelector("p")?.textContent).toBe("BUTTON");
  expect(more.getAttribute("aria-expanded")).toBe("true");
});
