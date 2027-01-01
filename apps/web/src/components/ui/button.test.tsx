// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it, vi } from "vitest";
import { DecisionPlace } from "#/components/decided";
import { Button, buttonLook } from "./button";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

describe("buttonLook", () => {
  it("lets the long words of a link as wide as its place take a second line, as a button's do", () => {
    const look = buttonLook({ block: true, size: "lg" }).split(" ");
    expect(look).toContain("whitespace-normal");
    expect(look).not.toContain("whitespace-nowrap");
    expect(look).toContain("h-auto");
    expect(look).not.toContain("h-14");
  });
});

it("keeps the focus while the answer of its row is on its way, takes no second press, and takes one again after", async () => {
  const container = document.body.appendChild(document.createElement("div"));
  const root = createRoot(container);
  const answer = vi.fn();
  const draw = (sending: boolean) =>
    act(async () =>
      root.render(
        <DecisionPlace said={undefined} sending={sending}>
          <Button onClick={answer}>承認</Button>
          <Button disabled>削除</Button>
        </DecisionPlace>,
      ),
    );
  await draw(false);
  const [yes, no] = container.querySelectorAll("button");
  yes!.focus();
  await draw(true);
  expect(document.activeElement).toBe(yes);
  expect(yes!.disabled).toBe(false);
  expect(yes!.getAttribute("aria-disabled")).toBe("true");
  // Nothing says that this one is what runs.
  expect(yes!.getAttribute("aria-busy")).toBeNull();
  await act(async () => yes!.click());
  expect(answer).not.toHaveBeenCalled();
  await draw(false);
  expect(document.activeElement).toBe(yes);
  expect(yes!.getAttribute("aria-disabled")).toBeNull();
  await act(async () => yes!.click());
  expect(answer).toHaveBeenCalledOnce();
  // What cannot be done at all is off, then as now.
  expect(no!.disabled).toBe(true);
  await act(async () => root.unmount());
});
