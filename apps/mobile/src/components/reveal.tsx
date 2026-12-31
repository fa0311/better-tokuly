import {
  type ComponentProps,
  type ComponentRef,
  createContext,
  type ReactNode,
  type RefObject,
  useRef,
} from "react";
import { View } from "react-native";
import { LEAST_ROOM, ScrollView } from "#/components/scroll-view";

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
 * part; one with no room to be seen whole then stays where the caret is, and any other glides there
 * (`useKept` says why).
 */
export function useReveal(
  scroller: RefObject<ComponentRef<typeof ScrollView> | null>,
  floor = () => Number.POSITIVE_INFINITY,
) {
  const reveal = (part: Part, typed = false) => {
    const content = scroller.current?.getInnerViewRef();
    const window = scroller.current?.getNativeScrollRef();
    if (!content || !window) return;
    const seen = window.getBoundingClientRect();
    const place = part.getBoundingClientRect();
    const bottom = Math.min(seen.bottom, floor());
    if (place.top >= seen.top && place.bottom <= bottom) return;
    if (typed && place.height > bottom - seen.top) return;
    const y = place.top - content.getBoundingClientRect().top;
    scroller.current?.scrollTo({ y: Math.max(0, y - CLEAR), animated: typed });
  };
  return reveal;
}

/**
 * A form in a sheet, which itself stands above the keyboard: the fields scroll, and `footer`, what the
 * form is sent with, stays under them, so that the field typed in and the button are both in view. It
 * takes the content's own classes for its room at the sides.
 */
export function FormScrollView({
  footer,
  ...props
}: ComponentProps<typeof ScrollView> & { footer?: ReactNode }) {
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const reveal = useReveal(scroller);
  const fields = (
    <ScrollView
      ref={scroller}
      {...props}
      contentContainerStyle={[props.contentContainerStyle, footer ? { paddingBottom: 8 } : null]}
    />
  );
  return (
    <Reveal value={reveal}>
      {footer ? (
        <View className="shrink" style={LEAST_ROOM}>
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
