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

it("a tie made with a press leaves the focus on what the button became", async () => {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  const draw = (state: "none" | "active") =>
    act(async () =>
      root.render(
        <RelationButton
          kind="subscribe"
          about="りか"
          state={state}
          onClick={() => {}}
          actions={state === "active" ? [{ label: "やめる", onSelect: () => {} }] : undefined}
        />,
      ),
    );
  await draw("none");
  const before = container.querySelector("button")!;
  before.focus();
  await act(async () => before.click());
  await draw("active");
  expect(before.isConnected).toBe(false);
  expect(document.activeElement).toBe(container.querySelector("button"));
  await act(async () => root.unmount());
});
