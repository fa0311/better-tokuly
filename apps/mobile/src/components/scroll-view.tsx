import {
  type ComponentProps,
  type ComponentRef,
  type ComponentType,
  createElement,
  isValidElement,
  type Ref,
  type RefObject,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  FlatList as BareList,
  ScrollView as BareView,
  type FlatListProps,
  type HostInstance,
  type LayoutChangeEvent,
  type ScrollViewInstance,
  TextInput,
} from "react-native";
import Animated from "react-native-reanimated";
import { PageEnd } from "#/components/page-end";
import { Stuck, useSticks } from "#/components/sticks";

type ScrollViewRef = ComponentRef<typeof BareView>;

/**
 * Between the field typed in and what stands under it: the line of what is said about the field and the button that
 * sends it, whole, also the tall one (`size="lg"`, 56, after a `gap-4`). The next field of a form, which is no taller,
 * is so too.
 */
export const ROOM_UNDER = 96;

/**
 * Of what a field stands in and the keyboard makes lower. Android takes the focus from a field as soon as a view round
 * it has no height, and nobody types there any more once there is room again.
 */
export const LEAST_ROOM = { minHeight: 1 };

/**
 * Keeps the field typed in in view, and the room under it, while there is less to be seen of `scroller` (the keyboard
 * comes, or its suggestions take a row more): only as far as is needed, so that it goes along with the edge. The
 * platform and the keyboard's library follow the caret alone, and leave the lower half of a tall field, or the button
 * under it, behind what stands under them. One with no room to be seen whole is left to them. `floor`: where
 * the keyboard over the scroller begins, on the window.
 *
 * `glides`: for where the keyboard's library may be gliding to the caret. On Android only another glide takes the
 * place of one: what is scrolled to at once is scrolled over by its next frame.
 */
export function useKept(
  scroller: RefObject<ScrollViewRef | null>,
  floor = () => Number.POSITIVE_INFINITY,
) {
  return (glides = false) => {
    const typedIn: HostInstance | null | undefined = TextInput.State.currentlyFocusedInput();
    const content = scroller.current?.getInnerViewRef();
    const window = scroller.current?.getNativeScrollRef();
    if (!typedIn || !content?.contains(typedIn) || !window) return;
    const seen = window.getBoundingClientRect();
    const place = typedIn.getBoundingClientRect();
    const bottom = Math.min(seen.bottom, floor());
    const room = bottom - seen.top;
    const behind = place.bottom + Math.min(ROOM_UNDER, room - place.height) - bottom;
    if (behind <= 0 || place.height > room) return;
    const y = seen.top - content.getBoundingClientRect().top;
    scroller.current?.scrollTo({ y: y + behind, animated: glides });
  };
}

/**
 * What scrolls tells it of its layout: the field typed in in it is kept (`useKept`) each time it gets lower. As it gets
 * higher again, nothing moves.
 */
export function useKeptAsItLowers(scroller: RefObject<ScrollViewRef | null>) {
  const keep = useKept(scroller);
  const was = useRef(Number.POSITIVE_INFINITY);
  return ({ nativeEvent }: LayoutChangeEvent) => {
    const { height } = nativeEvent.layout;
    const lower = height < was.current;
    was.current = height;
    // A frame later: React Native runs a frame's commands before it lays its views out (`MountItemDispatcher`), so a
    // scroll asked for here would stop at the end the form had before the keyboard took its room.
    if (lower) requestAnimationFrame(() => keep());
  };
}

/** Whether the field typed in stands under `scroller`, and not in it or over it. */
export function typedInUnder(scroller: ScrollViewRef | null | undefined): boolean {
  const typedIn: HostInstance | null | undefined = TextInput.State.currentlyFocusedInput();
  const window = scroller?.getNativeScrollRef();
  if (!typedIn || !window) return false;
  // Both of one tree, laid out together: which is over which holds also while they move.
  return typedIn.getBoundingClientRect().top >= window.getBoundingClientRect().bottom;
}

/**
 * What scrolls, for every screen (`FlashList` of `./list` is the third): a tap on what is in it does at once what it
 * does with the keyboard up too, as in a browser. React Native's own takes the first tap to put the keyboard away and
 * loses it, also from a row of chips inside a form that lets taps through. A tap on nothing still puts it away.
 *
 * The field typed in stays whole in view when there is less room for what scrolls, as in a sheet, which gets lower
 * when the keyboard comes or takes a row of suggestions more (`useKept`). So it does in the lists.
 */
export function ScrollView({ ref, ...props }: ComponentProps<typeof BareView>) {
  const scroller = useRef<ScrollViewRef>(null);
  useImperativeHandle(ref, () => scroller.current as ScrollViewRef, []);
  const keep = useKeptAsItLowers(scroller);
  const sticks = useSticks(scroller);
  return sticks.around(
    <BareView
      ref={scroller}
      keyboardShouldPersistTaps="handled"
      {...props}
      style={[!props.horizontal && LEAST_ROOM, props.style]}
      onLayout={(event) => {
        props.onLayout?.(event);
        sticks.look();
        keep(event);
      }}
      onContentSizeChange={(width, height) => {
        props.onContentSizeChange?.(width, height);
        sticks.look();
      }}
    >
      {props.children}
      <PageEnd />
      <Stuck />
    </BareView>,
  );
}

/** What scrolls in `FlashList` of `./list`. */
export function ListScroller({ children, ...props }: ComponentProps<typeof BareView>) {
  return (
    <BareView {...props}>
      {children}
      <PageEnd />
      <Stuck />
    </BareView>
  );
}

/** One whose scrolling an animation follows or drives, frame by frame (Reanimated's). */
export function AnimatedScrollView(props: ComponentProps<typeof Animated.ScrollView>) {
  return (
    <Animated.ScrollView
      keyboardShouldPersistTaps="handled"
      {...props}
      style={[!props.horizontal && LEAST_ROOM, props.style]}
    />
  );
}

/** What says whether a component stands in something that scrolls. */
export const ScrollViewContext = BareView.Context;

export type FlatListRef<T> = ComponentRef<typeof BareList<T>>;

/** The same as `useListScroller` of `list.tsx`, for a `FlatList`: its `ref`, and what scrolls in it. */
export function useFlatListScroller<T>() {
  const list = useRef<FlatListRef<T>>(null);
  const [scroller] = useState(() => ({
    get current() {
      return (list.current?.getNativeScrollRef() ?? null) as ScrollViewInstance | null;
    },
  }));
  return { list, scroller };
}

export function FlatList<T>({ ref, ...props }: FlatListProps<T> & { ref?: Ref<FlatListRef<T>> }) {
  const { list, scroller } = useFlatListScroller<T>();
  useImperativeHandle(ref, () => list.current as FlatListRef<T>, [list]);
  const keep = useKeptAsItLowers(scroller);
  const foot = props.ListFooterComponent;
  return (
    <BareList<T>
      keyboardShouldPersistTaps="handled"
      {...props}
      ref={list}
      // One that is read from its foot, or a screen at a time, has nothing under the card.
      ListFooterComponent={
        props.inverted || props.pagingEnabled || props.horizontal ? (
          props.ListFooterComponent
        ) : (
          <>
            {foot && (isValidElement(foot) ? foot : createElement(foot as ComponentType))}
            <PageEnd />
          </>
        )
      }
      style={[!props.horizontal && LEAST_ROOM, props.style]}
      onLayout={(event) => {
        props.onLayout?.(event);
        keep(event);
      }}
    />
  );
}
