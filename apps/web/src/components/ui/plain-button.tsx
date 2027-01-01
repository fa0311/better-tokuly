import {
  type ButtonHTMLAttributes,
  createContext,
  type MouseEvent,
  type Ref,
  useContext,
} from "react";
import { useOffPlace } from "./focus-place";

/**
 * Around the buttons that answer one question: `true` while an answer is on its way, and all of them take no press
 * then, as with `sending`. A `DecisionPlace` is told so itself.
 */
export const InFlight = createContext(false);

/** Whether a control takes no press now because something is on its way: what it is told (`sending`), or what is around it. */
export const useInFlight = (sending = false): boolean => useContext(InFlight) || sending;

export interface PlainButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  ref?: Ref<HTMLButtonElement>;
  /**
   * Takes no press while an action is in flight, but is not off: the browser takes the focus from a button that is,
   * and the next Tab would lead a person at the keyboard elsewhere, also when the action is refused and the button is
   * there again. `disabled` is for what cannot be done whatever is on its way.
   */
  sending?: boolean;
}

/**
 * A button that a screen draws itself, where the looks of `Button` do not fit (a tile, a mark on a picture, the bar of
 * a call): how it is pressed is the same, and so is where the keyboard goes on once it is off (`useOffPlace`).
 */
export function PlainButton({
  sending,
  type,
  onClick,
  onFocus,
  onBlur,
  "aria-disabled": refused,
  ...props
}: PlainButtonProps) {
  const inFlight = useInFlight(sending);
  const off = useOffPlace(Boolean(props.disabled));
  return (
    <button
      type={type ?? "button"}
      aria-disabled={inFlight || refused}
      {...props}
      onClick={inFlight ? takeNoPress : onClick}
      onFocus={(event) => {
        off.onFocus(event);
        onFocus?.(event);
      }}
      onBlur={(event) => {
        off.onBlur();
        onBlur?.(event);
      }}
    />
  );
}

/** Nor does the form send itself again: Enter in one of its fields presses its button. */
function takeNoPress(event: MouseEvent) {
  event.preventDefault();
  event.stopPropagation();
}
