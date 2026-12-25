import {
  type ComponentProps,
  type ComponentRef,
  createContext,
  type RefObject,
  useRef,
} from "react";
import { ScrollView, TextInput, type View } from "react-native";

/** A part of a scrolling form: a field with its label and what is said under it. */
export type Part = ComponentRef<typeof View>;

/**
 * Brings a part of the form into view, clear of what stands over the edges: given by whatever
 * scrolls the form (`Page`, `KeyboardAwareScrollView`, `FormScrollView`). A form that does not
 * scroll is all in view.
 */
export const Reveal = createContext<(part: Part) => void>(() => {});

/** Between the part and the edge it is scrolled to. */
const CLEAR = 16;

/**
 * How `scroller` brings a part into view: it stays where it is when the part is all to be seen, and
 * goes at once, not gliding, when it is not: the keyboard's own scrolling follows from there.
 * `floor`: where the keyboard over the scroller begins, on the window. `typed`: the caret is in the
 * part; one with no room to be seen whole then stays where the caret is.
 */
export function useReveal(
  scroller: RefObject<ComponentRef<typeof ScrollView> | null>,
  floor = Number.POSITIVE_INFINITY,
) {
  const reveal = (part: Part, typed = false) => {
    const content = scroller.current?.getInnerViewRef();
    const window = scroller.current?.getNativeScrollRef();
    if (!content || !window) return;
    const seen = window.getBoundingClientRect();
    const place = part.getBoundingClientRect();
    const bottom = Math.min(seen.bottom, floor);
    if (place.top >= seen.top && place.bottom <= bottom) return;
    if (typed && place.height > bottom - seen.top) return;
    const y = place.top - content.getBoundingClientRect().top;
    scroller.current?.scrollTo({ y: Math.max(0, y - CLEAR), animated: false });
  };
  return reveal;
}

/**
 * The scrolling part of a form in a sheet (which itself makes room for the keyboard). The keyboard
 * comes after the field it is for was brought into view, and the sheet is lower then: the field,
 * with what is said under it, is brought into view again.
 */
export function FormScrollView(props: ComponentProps<typeof ScrollView>) {
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const reveal = useReveal(scroller);
  const last = useRef<Part>(null);
  return (
    <Reveal
      value={(part) => {
        last.current = part;
        reveal(part);
      }}
    >
      <ScrollView
        ref={scroller}
        keyboardShouldPersistTaps="handled"
        {...props}
        onLayout={(event) => {
          props.onLayout?.(event);
          // A frame later: React Native runs a frame's commands before it lays its views out
          // (`MountItemDispatcher`), so a scroll asked for here would stop at the end the form had
          // before the keyboard took its room.
          requestAnimationFrame(() => {
            const typedIn = TextInput.State.currentlyFocusedInput();
            if (typedIn && last.current?.contains(typedIn)) reveal(last.current);
          });
        }}
      />
    </Reveal>
  );
}
