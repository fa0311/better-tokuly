// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { RelationButton } from "./relation-button";

const { toast } = vi.hoisted(() => ({ toast: vi.fn() }));
vi.mock("sonner", () => ({ toast }));
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it("a tie that is refused for now keeps its button, which says why instead", async () => {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  const follow = vi.fn();
  await act(async () =>
    root.render(
      <RelationButton
        kind="follow"
        about="ボブ"
        state="none"
        refused="いまは無理"
        onClick={follow}
      />,
    ),
  );
  const button = container.querySelector("button")!;
  expect(button.disabled).toBe(false);
  expect(button.getAttribute("aria-description")).toBe("いまは無理");
  expect(button.className).toContain("opacity-55");
  await act(async () => button.click());
  expect(toast).toHaveBeenCalledWith("いまは無理");
  expect(follow).not.toHaveBeenCalled();
  await act(async () => root.unmount());
});
