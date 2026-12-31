import { type RefObject, useLayoutEffect } from "react";

/** A picture that links where the name beside it does is no stop of the keyboard (`tabIndex={-1}`). */
const CONTROL = ":is(a[href], button:not(:disabled)):not([tabindex='-1'])";
const isNowhere = (at: Element | null) => !at || at === document.body;

/**
 * Where the keyboard goes on once a thing of a list is taken out of it by its own menu (`control`: the ⋯):
 * at the thing that has its place now, instead of the top of the page. Only when nothing else has the
 * focus, and after the question that was asked first.
 */
export function useKeepPlace(control: RefObject<HTMLElement | null>, used: RefObject<boolean>) {
  useLayoutEffect(() => {
    const thing = control.current?.closest("li");
    return () => {
      if (!thing || !(used.current || document.activeElement === control.current)) return;
      const next = thing.nextElementSibling ?? thing.previousElementSibling;
      const goOn = () => {
        const to = next?.isConnected && next.querySelector<HTMLElement>(CONTROL);
        if (!to) return;
        if (isNowhere(document.activeElement)) to.focus({ preventScroll: true });
        else if (document.activeElement?.closest("[role=dialog], [role=alertdialog], [role=menu]"))
          requestAnimationFrame(goOn);
      };
      requestAnimationFrame(goOn);
    };
  }, [control, used]);
}
