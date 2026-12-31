import {
  type ComponentProps,
  type ComponentRef,
  createContext,
  type ReactNode,
  type RefObject,
  useRef,
} from "react";
import { TextInput, View } from "react-native";
import { ScrollView } from "#/components/scroll-view";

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

/** Between the field typed in and what stands under it: two lines of what is said about it. */
export const ROOM_UNDER = 48;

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
 * Keeps the field typed in in view while there is less to be seen of `scroller` (the keyboard comes, or
 * its suggestions take a row more): only as far as is needed, so that it goes along with the edge. The
 * platform and the keyboard's library follow the caret alone, and leave the lower half of a tall field
 * behind what stands under it. One with no room to be seen whole is left to them. `floor`: as in
 * `useReveal`.
 */
export function useKept(
  scroller: RefObject<ComponentRef<typeof ScrollView> | null>,
  floor = Number.POSITIVE_INFINITY,
) {
  return () => {
    const typedIn: Part | null | undefined = TextInput.State.currentlyFocusedInput();
    const content = scroller.current?.getInnerViewRef();
    const window = scroller.current?.getNativeScrollRef();
    if (!typedIn || !content?.contains(typedIn) || !window) return;
    const seen = window.getBoundingClientRect();
    const place = typedIn.getBoundingClientRect();
    const bottom = Math.min(seen.bottom, floor);
    const room = bottom - seen.top;
    if (place.bottom <= bottom || place.height > room) return;
    const under = Math.min(ROOM_UNDER, room - place.height);
    const y = seen.top - content.getBoundingClientRect().top;
    scroller.current?.scrollTo({ y: y + place.bottom - bottom + under, animated: false });
  };
}

/**
 * A form in a sheet, which itself stands above the keyboard: the fields scroll, and `footer`, what the
 * form is sent with, stays under them, so that the field typed in and the button are both in view. It
 * takes the content's own classes for its room at the sides. The keyboard comes after the field it is
 * for was brought into view, and the sheet is lower then: the field is kept in view (`useKept`).
 */
export function FormScrollView({
  footer,
  ...props
}: ComponentProps<typeof ScrollView> & { footer?: ReactNode }) {
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const reveal = useReveal(scroller);
  const keep = useKept(scroller);
  const fields = (
    <ScrollView
      ref={scroller}
      {...props}
      contentContainerStyle={[props.contentContainerStyle, footer ? { paddingBottom: 8 } : null]}
      onLayout={(event) => {
        props.onLayout?.(event);
        // A frame later: React Native runs a frame's commands before it lays its views out
        // (`MountItemDispatcher`), so a scroll asked for here would stop at the end the form had
        // before the keyboard took its room.
        requestAnimationFrame(keep);
      }}
    />
  );
  return (
    <Reveal value={reveal}>
      {footer ? (
        <View className="shrink">
          {fields}
          <View className={props.contentContainerClassName} style={{ paddingTop: 8 }}>
            {footer}
          </View>
        </View>
      ) : (
        fields
      )}
    </Reveal>
  );
}
