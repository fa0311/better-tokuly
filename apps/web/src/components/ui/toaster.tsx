import { type ToastPlace, toastPlace } from "@tokuly/core/toast";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Toaster as Sonner, useSonner } from "sonner";
import {
  clearOfTyping,
  isInTheWay,
  onGoingIntoField,
  startOf,
  startOfNext,
  type Taken,
  useKeepsItsTop,
  useTaken,
  useToastCompany,
} from "#/lib/toast-room";

/** Clear of the floating tab bar, plus the home indicator. */
export const ABOVE_TAB_BAR = "calc(5.25rem + env(safe-area-inset-bottom))";

/**
 * Where every toast of the app shows (`docs/develop/ui.md`); the place is `toastPlace`'s.
 *
 * On wide screens they are at the top, under what sticks there: the page's bar, the word for what arrived
 * (`useSticksToTop`); one that comes once more sticks there than where the earlier ones hang starts a stack of its own
 * below them (`startOfNext`). On phones they
 * stand above the tab bar, since at the top they would lie on the page header (back, title, menu) for
 * seconds. They come and go where they stand (`styles.css`): from the edge they would cross what they
 * keep off, and take the tap on it. What stands on the bottom (`useStandsOnBottom`: a dialog, a picker,
 * a talk's composer, the map's sheets, a floating card, the offer of a new version) has its buttons there: toasts stop above it, or come at the top
 * when it leaves no room above it. What is urgent (`useUrgent`: a running SOS, a ringing call) is
 * never under one, at any width. None lies on the field that is typed in (`usePlace`).
 *
 * Toasts stack with the newest in front, and a mouse opens the stack by resting on it. A finger
 * cannot: on phones they are spread out, so a toast that just came (a mission cleared by the
 * check-in) never hides the button of the one before it; above a tall sheet, where room is short, they
 * stay stacked. Spread or opened, each keeps its place while others come and go, and the one under the
 * finger or the mouse is there until that leaves it, also as one too many. Stacked, a new one goes
 * behind the one under the finger until that is up. One that is pressed stays as it is until the press is over,
 * whoever sends it away (the patch of `sonner`).
 */
export function Toaster() {
  const phone = useIsPhone();
  const taken = useTaken();
  const { side, offset, spread } = usePlace(phone, taken);
  useLetsGoOfToasts(side);
  useLeavesPressesAlone();
  useGivesTapsOn();
  const top = side === "top";
  const bottom = offset === null ? ABOVE_TAB_BAR : `max(${ABOVE_TAB_BAR}, ${offset}px)`;
  return (
    <Sonner
      position={top ? "top-center" : "bottom-center"}
      expand={spread}
      startOfNext={() => startOfNext(phone, document.querySelector(TOASTS))}
      offset={top ? { top: offset ?? undefined } : { bottom }}
      mobileOffset={{
        ...(top ? { top: offset ?? "calc(0.75rem + env(safe-area-inset-top))" } : { bottom }),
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

/**
 * `toastPlace`, clear of the field that is typed in and of its open list. That is asked as the first toast comes,
 * before it is seen, where the toasts move anyway (a sheet opens), and as the person goes into a field a toast lies
 * on (`onGoingIntoField`): a field that scrolls and a keyboard that goes move none.
 */
function usePlace(phone: boolean, taken: Taken): ToastPlace {
  const { length } = useSonner().toasts;
  const showing = length > 0;
  const { behind, controls } = useToastCompany(length);
  const height = typeof window === "undefined" ? 0 : window.innerHeight;
  const place = toastPlace(phone, height, taken, behind, controls);
  const { side, offset, spread } = place;
  useKeepsItsTop("toasts", showing);
  const [last, setLast] = useState(showing);
  const [clear, setClear] = useState<{ of: ToastPlace; place: ToastPlace }>();
  if (showing !== last) {
    setLast(showing);
    // Those that leave stay where they were.
    if (showing) setClear(undefined);
  }
  useLayoutEffect(() => {
    const list = showing && document.querySelector(TOASTS);
    if (!list) return;
    const of = { side, offset, spread };
    // Where they begin on their own: once they hang past a field, the list does not say it any more.
    const start = startOf(of, list);
    setClear({ of, place: clearOfTyping(of, list, start) });
    return onGoingIntoField(() => {
      if (isInTheWay(list.children)) setClear({ of, place: clearOfTyping(of, list, start) });
    });
  }, [showing, side, offset, spread]);
  const holds = clear?.of.side === side && clear.of.offset === offset && clear.of.spread === spread;
  return holds ? clear.place : place;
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

const TOASTS = "[data-sonner-toaster]";

const onToast = (target: EventTarget | null): target is Element =>
  target instanceof Element && isToast(target);
const isToast = (element: Element) => element.closest(TOASTS) !== null;

/** Tells the toasts that no pointer rests on them and none is pressed: their clocks run again. */
function letGo(): void {
  // What sonner takes, in this order, as the end of a press and as the stack closing.
  for (const list of document.querySelectorAll(TOASTS))
    for (const end of [
      new PointerEvent("pointerup", { bubbles: true }),
      new Event("dragend", { bubbles: true }),
    ])
      list.dispatchEvent(end);
}

/**
 * Toasts stop their clocks while a pointer rests on them or presses one, to be read. sonner (2.0.8)
 * learns that it is over only from an event on the toasts themselves, and some never come: then
 * every toast, later ones too, stays until something moves over them again. Whoever knows better
 * tells them:
 *
 * - a finger does not rest: after a touch the browser sends the mouse events of a pointer that came
 *   and never left. A touch the browser takes over (a long press) has no end either;
 * - a press can end elsewhere: a right click whose menu takes the release, a button dragged off
 *   (emilkowalski/sonner#808);
 * - when the toasts change `side`, sonner puts a new list in the place of the one under the pointer,
 *   which never hears that the pointer left;
 * - a toast that goes from under a pointer that rests does not say either that it left: the browser
 *   only says what the pointer is on now.
 */
function useLetsGoOfToasts(side: "top" | "bottom"): void {
  const held = useRef(false);
  useEffect(() => {
    if (!held.current) return;
    held.current = false;
    letGo();
  }, [side]);
  useEffect(() => {
    let touched = false;
    const onPointer = ({ pointerType, isTrusted, target }: PointerEvent) => {
      if (!isTrusted) return;
      touched = pointerType === "touch";
      if (onToast(target)) held.current = true;
      else if (held.current) {
        held.current = false;
        letGo();
      }
    };
    // On the window, after the toasts have heard the same event.
    const onHover = ({ target }: MouseEvent) => {
      if (!onToast(target)) {
        if (held.current) {
          held.current = false;
          letGo();
        }
        return;
      }
      held.current = !touched;
      if (touched) letGo();
    };
    const onCancel = ({ target }: PointerEvent) => {
      if (!onToast(target)) return;
      // On the toast itself, which may be in the middle of a swipe.
      target.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
      letGo();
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

/** For the click that follows its release: a finger's comes as an event of its own a moment later. */
const CLICK_FOLLOWS_MS = 100;

/**
 * A press ends on what it began on: a toast that rises over a button while it is pressed would take
 * the release, and the button would do nothing. While something is pressed that is no toast, the
 * page says so (`data-pressing`), and toasts let the pointer through (`styles.css`).
 */
function useLeavesPressesAlone(): void {
  useEffect(() => {
    const page = document.documentElement;
    let ending: ReturnType<typeof setTimeout> | undefined;
    const onDown = ({ target }: PointerEvent) => {
      clearTimeout(ending);
      ending = undefined;
      page.toggleAttribute("data-pressing", !onToast(target));
    };
    const onEnd = () => {
      clearTimeout(ending);
      ending = setTimeout(() => {
        ending = undefined;
        page.removeAttribute("data-pressing");
      }, CLICK_FOLLOWS_MS);
    };
    // A right click whose menu takes the release: the pointer comes back with nothing pressed.
    const onMove = ({ buttons }: PointerEvent) => {
      if (buttons === 0 && !ending && page.hasAttribute("data-pressing")) onEnd();
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointerup", onEnd, true);
    window.addEventListener("pointercancel", onEnd, true);
    window.addEventListener("pointermove", onMove, true);
    return () => {
      clearTimeout(ending);
      page.removeAttribute("data-pressing");
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointerup", onEnd, true);
      window.removeEventListener("pointercancel", onEnd, true);
      window.removeEventListener("pointermove", onMove, true);
    };
  }, []);
}

/** How far a finger may slip in a tap; from there on it swiped the toast, or marked its words. */
const SLIP_PX = 10;
/** What a modal layer puts between itself and the page (Base UI's backdrops and the viewport of a sheet). */
const BACKDROP = "[role=presentation]";
/** What takes the focus when it is pressed. */
const TAKES_FOCUS = "input, textarea, select, button, a[href], [tabindex], [contenteditable]";

/**
 * A toast has nothing to tap but its button: a tap anywhere else on it is for what lies under it. It
 * has the pointer until then, since it may be swiped away; the click that follows a still press is
 * given to the page, with the toasts letting it through (`data-pressing`, as for a press they rose over).
 */
function useGivesTapsOn(): void {
  useEffect(() => {
    let began: { x: number; y: number } | undefined;
    const onDown = ({ isTrusted, target, clientX, clientY }: PointerEvent) => {
      if (isTrusted) began = onToast(target) ? { x: clientX, y: clientY } : undefined;
    };
    const onClick = (event: MouseEvent) => {
      const { isTrusted, target, clientX, clientY } = event;
      // No pointer made the click of a key or a screen reader: that one is meant for the toast.
      if (!isTrusted || event.detail === 0 || !began || !onToast(target)) return;
      const slipped = Math.hypot(clientX - began.x, clientY - began.y) > SLIP_PX;
      if (slipped || target.closest("button, a, input")) return;
      event.stopPropagation();
      const page = document.documentElement;
      page.toggleAttribute("data-pressing", true);
      const under = document.elementFromPoint(clientX, clientY);
      // Behind a dialog or a sheet is only what closes it, which nobody means who taps a toast.
      if (under && !isToast(under) && !under.matches(BACKDROP)) giveTap(under, event);
      else page.removeAttribute("data-pressing");
    };
    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("click", onClick, true);
    };
  }, []);
}

/** Taps `under` where `click` was, with the events a tap of its own would bring. */
function giveTap(under: Element, click: MouseEvent): void {
  const at = {
    bubbles: true,
    cancelable: true,
    composed: true,
    view: window,
    detail: 1,
    clientX: click.clientX,
    clientY: click.clientY,
    screenX: click.screenX,
    screenY: click.screenY,
    ctrlKey: click.ctrlKey,
    metaKey: click.metaKey,
    shiftKey: click.shiftKey,
    altKey: click.altKey,
  };
  const { pointerId, pointerType } = click as PointerEvent;
  const pointer = { ...at, pointerId, pointerType, isPrimary: true };
  // The press gave the toast the focus. Losing it, sonner hands it back to what had it before: first,
  // so that it does not take it from the field under the toast.
  const focused = document.activeElement;
  if (focused instanceof HTMLElement && isToast(focused)) focused.blur();
  under.dispatchEvent(new PointerEvent("pointerdown", { ...pointer, buttons: 1 }));
  if (under.dispatchEvent(new MouseEvent("mousedown", { ...at, buttons: 1 })))
    under.closest<HTMLElement>(TAKES_FOCUS)?.focus({ preventScroll: true });
  under.dispatchEvent(new PointerEvent("pointerup", pointer));
  under.dispatchEvent(new MouseEvent("mouseup", at));
  under.dispatchEvent(new PointerEvent("click", pointer));
}
