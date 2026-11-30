// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { StampMaker } from "./stamp-maker";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

vi.mock("#/components/ui/dialog", () => ({
  Dialog: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));
vi.mock("./cutout-editor", () => ({
  CutoutEditor: ({ onDone }: { onDone(image: Blob): void }) => (
    <button type="button" data-testid="finish-cutout" onClick={() => onDone(new Blob(["stamp"]))}>
      done
    </button>
  ),
}));

let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  container = document.createElement("div");
  document.body.append(container);
  root = createRoot(container);
  Object.defineProperty(URL, "createObjectURL", {
    configurable: true,
    value: () => "blob:preview",
  });
  Object.defineProperty(URL, "revokeObjectURL", { configurable: true, value: () => {} });
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe("StampMaker", () => {
  it("keeps the file name as the suggested stamp name when the details step opens", async () => {
    await act(async () =>
      root.render(
        <StampMaker
          open
          onOpenChange={() => {}}
          title="じぶんのスタンプに追加"
          submitLabel="スタンプにする！"
          onSubmit={vi.fn()}
        />,
      ),
    );
    const picker = container.querySelector<HTMLInputElement>('input[type="file"]');
    expect(picker).toBeTruthy();
    const file = new File(["picture"], "わーい.png", { type: "image/png" });
    Object.defineProperty(picker, "files", { configurable: true, value: [file] });
    await act(async () => {
      picker!.dispatchEvent(new Event("change", { bubbles: true }));
    });

    await act(async () => {
      container.querySelector<HTMLButtonElement>('[data-testid="finish-cutout"]')?.click();
    });

    const name = container.querySelector<HTMLInputElement>('input[name="name"]');
    expect(name?.value).toBe("わーい");
  });
});
