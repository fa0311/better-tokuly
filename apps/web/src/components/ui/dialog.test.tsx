// @vitest-environment jsdom
import { Dialog } from "@base-ui/react/dialog";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it("closes at the first tap on the backdrop while a field has the focus", async () => {
  const onOpenChange = vi.fn();
  const root = createRoot(document.body.appendChild(document.createElement("div")));
  await act(async () =>
    root.render(
      <Dialog.Root open onOpenChange={onOpenChange}>
        <Dialog.Portal>
          <Dialog.Backdrop data-testid="backdrop" />
          <Dialog.Popup>
            <input />
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>,
    ),
  );
  const field = document.querySelector("input")!;
  await act(async () => field.focus());

  // Firefox: the finger is up before the mouse events, which come in one task with the focus change.
  const backdrop = document.querySelector("[data-testid=backdrop]")!;
  const press = { bubbles: true, cancelable: true, detail: 1 };
  act(() => {
    backdrop.dispatchEvent(new PointerEvent("pointerdown", { ...press, pointerType: "touch" }));
    backdrop.dispatchEvent(new PointerEvent("pointerup", { ...press, pointerType: "touch" }));
  });
  act(() => {
    backdrop.dispatchEvent(new MouseEvent("mousedown", press));
    field.blur();
    backdrop.dispatchEvent(new MouseEvent("mouseup", press));
    backdrop.dispatchEvent(new MouseEvent("click", press));
  });

  expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false, expect.anything());
  act(() => root.unmount());
});
