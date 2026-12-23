import { useEffect, useState } from "react";
import { Toaster as Sonner } from "sonner";
import { useBottomSheetHeight } from "#/lib/bottom-sheets";

/** Clear of the floating tab bar (and of a composer in its place), plus the home indicator. */
const ABOVE_TAB_BAR = "calc(5.25rem + env(safe-area-inset-bottom))";
/** Below this much room above a sheet, toasts would lie on the page's own header: they go to the top. */
const ROOM_ABOVE_SHEET = 200;
/** What stands on the bottom and is no higher than this (a floating card) leaves room to spread out. */
const LOW_SHEET = 280;

/**
 * Where every toast of the app shows (`docs/develop/ui.md`).
 *
 * Wide screens have room next to the header's controls: there toasts are at the top. On phones they
 * rise from the bottom and stop above the tab bar, since at the top they would lie on the page header
 * (back, title, menu) for seconds. What stands on the bottom (`useStandsOnBottom`: a dialog, a picker,
 * the map's sheets, a floating card) has its buttons there: toasts stop above it, or come at the top
 * when it leaves no room above it.
 *
 * Toasts stack with the newest in front, and a mouse opens the stack by resting on it. A finger
 * cannot: on phones they are spread out, so a toast that just came (a mission cleared by the
 * check-in) never hides the button of the one before it; above a tall sheet, where room is short,
 * they stay stacked.
 */
export function Toaster() {
  const phone = useIsPhone();
  const sheet = useBottomSheetHeight();
  useTouchNeverHoldsToasts();
  const top = !phone || (sheet > 0 && window.innerHeight - sheet < ROOM_ABOVE_SHEET);
  const bottom = sheet > 0 ? `max(${ABOVE_TAB_BAR}, ${sheet + 12}px)` : ABOVE_TAB_BAR;
  return (
    <Sonner
      position={top ? "top-center" : "bottom-center"}
      expand={!top && sheet <= LOW_SHEET}
      offset={top ? undefined : { bottom }}
      mobileOffset={{
        ...(top ? { top: "calc(0.75rem + env(safe-area-inset-top))" } : { bottom }),
        left: 12,
        right: 12,
      }}
      toastOptions={{
        classNames: {
          toast: "!sticker !rounded-2xl !bg-surface !text-ink !font-sans !font-bold",
        },
      }}
    />
  );
}

/** Whether the phone layout (tab bar, no rail) is showing; `false` until the browser says so. */
function useIsPhone(): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 767px)");
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return phone;
}

/**
 * A toast stops its clock while a pointer rests on it, to be read. A finger does not rest: after a
 * touch the browser sends the mouse events of a pointer that came and never left, and the toast
 * stayed until something else was tapped. The toasts are told that it left, so that after a touch
 * they go by their time. A touch the browser takes over (a long press) is told as ended, for the
 * same reason.
 */
function useTouchNeverHoldsToasts(): void {
  useEffect(() => {
    let touched = false;
    const onToast = (target: EventTarget | null): target is Element =>
      target instanceof Element && target.closest("[data-sonner-toaster]") !== null;
    const onPointer = (event: PointerEvent) => {
      touched = event.pointerType === "touch";
    };
    // On the window, after the toasts have heard the same event.
    const onHover = ({ target }: MouseEvent) => {
      if (touched && onToast(target))
        target.dispatchEvent(
          new MouseEvent("mouseout", { bubbles: true, relatedTarget: document.body }),
        );
    };
    const onCancel = ({ target }: PointerEvent) => {
      if (onToast(target)) target.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
    };
    window.addEventListener("pointerdown", onPointer, true);
    window.addEventListener("pointermove", onPointer, true);
    window.addEventListener("mouseover", onHover);
    window.addEventListener("mousemove", onHover);
    window.addEventListener("pointercancel", onCancel);
    return () => {
      window.removeEventListener("pointerdown", onPointer, true);
      window.removeEventListener("pointermove", onPointer, true);
      window.removeEventListener("mouseover", onHover);
      window.removeEventListener("mousemove", onHover);
      window.removeEventListener("pointercancel", onCancel);
    };
  }, []);
}
