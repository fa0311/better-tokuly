import { type FlashListProps, type FlashListRef, FlashList as Recycler } from "@shopify/flash-list";
import {
  type ComponentType,
  isValidElement,
  type ReactElement,
  type Ref,
  type RefObject,
  useContext,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  type ScrollViewInstance,
  View,
} from "react-native";
import { coveredRows } from "#/components/covered-rows";
import {
  LEAST_ROOM,
  ListScroller,
  typedInUnder,
  useKeptAsItLowers,
} from "#/components/scroll-view";
import { SheetTexts } from "#/components/sheet-text";
import { ListHead, useStandsStill } from "#/components/stands-on-top";
import { useSticks } from "#/components/sticks";
import { useIsCurrentPage } from "#/components/tabs";
import { Drawn } from "#/platform/drawn";

export type { FlashListRef } from "@shopify/flash-list";

/** A list's `ref`, and what scrolls in it, for what works on any scrolling view (`useReveal`, `PagePlace`). */
export function useListScroller<T>() {
  const list = useRef<FlashListRef<T>>(null);
  const [scroller] = useState(() => ({
    get current() {
      // The scroll view itself; FlashList's types name the component instead.
      return (list.current?.getNativeScrollRef() ?? null) as ScrollViewInstance | null;
    },
  }));
  return { list, scroller };
}

/**
 * For a list whose tabs or chips, in what it begins with, choose what it holds: `keep` as one of them is pressed. What
 * it shows next may be shorter than it is scrolled to, and the control would come down under the finger: the list keeps
 * that length, as the web's page does (`keepPagePlace`). Without a `scrollEventThrottle`: that leaves out where
 * a scroll ended, which is where the list is to stay.
 */
export function useKeptLength() {
  const seen = useRef({ from: 0, height: 0 });
  const [length, setLength] = useState(0);
  return {
    keep: () => setLength(seen.current.from + seen.current.height),
    /** For the list. */
    props: {
      onLayout: ({ nativeEvent }: LayoutChangeEvent) => {
        seen.current.height = nativeEvent.layout.height;
      },
      onScroll: ({ nativeEvent }: NativeSyntheticEvent<NativeScrollEvent>) => {
        seen.current.from = nativeEvent.contentOffset.y;
      },
      contentContainerStyle: { minHeight: length },
    },
  };
}

/** What a list begins with, as the library takes it: an element or a component. */
function drawn(head: ComponentType | ReactElement): ReactElement {
  if (isValidElement(head)) return head;
  const Head = head as ComponentType;
  return <Head />;
}

/**
 * A list in a sheet with the field typed in under it, as the comments: what stands at its foot stays there, on the
 * field, while the sheet gets lower (the keyboard comes, or takes its rows of suggestions) and higher again. One under
 * its field, as what a search finds, keeps its top, as every list does by itself.
 */
function useFootKept<T>(list: RefObject<FlashListRef<T> | null>) {
  const inSheet = useContext(SheetTexts) !== null;
  const scroller = () => (list.current?.getNativeScrollRef() ?? null) as ScrollViewInstance | null;
  /** How tall the list is, how much of it is taken from its foot, and where it would stand without that. */
  const now = useRef({ height: 0, taken: 0, stands: 0, asked: new Set<number>() });
  return {
    onLayout: ({ nativeEvent }: LayoutChangeEvent) => {
      const { height } = nativeEvent.layout;
      const at = now.current;
      const less = at.height - height;
      at.height = height;
      if (!inSheet || less === 0 || less === -height) return;
      const before = at.taken;
      if (less < 0) at.taken = Math.max(0, before + less);
      else if (typedInUnder(scroller())) at.taken = before + less;
      if (at.taken === before) return;
      if (before === 0) at.asked.clear();
      const offset = Math.max(0, at.stands + at.taken);
      at.asked.add(Math.round(offset));
      // A frame later, as in `./scroll-view`.
      requestAnimationFrame(() => scroller()?.scrollTo({ y: offset, animated: false }));
    },
    onScroll: ({ contentOffset, layoutMeasurement }: NativeScrollEvent) => {
      const at = now.current;
      if (at.asked.delete(Math.round(contentOffset.y))) return;
      // The platform's own word of how tall the list was then: it moves one that is at its end as it gets taller,
      // and may tell of that first.
      at.stands = contentOffset.y - (at.height + at.taken - layoutMeasurement.height);
    },
  };
}

/**
 * The app's list, `FlashList` with what every screen's has: the controls it begins with (its
 * `ListHeaderComponent`) have the toasts under them for as long as they are in view
 * (`stands-on-top.tsx`), as those have that do not scroll. Where they are is looked at each time the list
 * has come to a stand.
 *
 * Off the window, as under another page, what changes above the row being read waits until it is drawn
 * again (`coveredRows`). Android moves nothing there for rows that come above that one
 * (`MaintainVisibleScrollPositionHelper` stops): they would push it down for whoever comes back.
 */
export function FlashList<T>({
  ref,
  data,
  keyExtractor,
  ListHeaderComponent: head,
  onScroll,
  onScrollEndDrag,
  onMomentumScrollEnd,
  onLayout,
  onContentSizeChange,
  ...list
}: FlashListProps<T> & { ref?: Ref<FlashListRef<T>> }) {
  const standsStill = useStandsStill();
  const { list: recycler, scroller } = useListScroller<T>();
  const sticks = useSticks(scroller);
  useImperativeHandle(ref, () => recycler.current as FlashListRef<T>);
  /** While it is off the window: the rows it had, and the topmost in view. */
  const [covered, setCovered] = useState<{ was: readonly T[]; first: number }>();
  const rows = useMemo(() => {
    if (!covered?.was.length || !data) return data;
    return keyExtractor ? coveredRows(covered.was, covered.first, data, keyExtractor) : covered.was;
  }, [covered, data, keyExtractor]);
  const onDrawn = (isDrawn: boolean) =>
    setCovered(
      isDrawn
        ? undefined
        : { was: rows ?? [], first: Math.max(0, recycler.current?.getFirstVisibleIndex() ?? 0) },
    );
  // A page of a pager beside the one that is seen is drawn too.
  const seen = useIsCurrentPage();
  const scrolled = useRef(0);
  const foot = useFootKept(recycler);
  const keep = useKeptAsItLowers(scroller);
  const leads = useMemo(() => ({ seen, scrolled }), [seen]);
  return sticks.around(
    <>
      <Recycler
        // As `./scroll-view` has it.
        keyboardShouldPersistTaps="handled"
        {...list}
        ref={recycler}
        renderScrollComponent={ListScroller}
        data={rows}
        keyExtractor={keyExtractor}
        style={[!list.horizontal && LEAST_ROOM, list.style]}
        onLayout={(event) => {
          foot.onLayout(event);
          keep(event);
          sticks.look();
          onLayout?.(event);
        }}
        ListHeaderComponent={
          head && (
            <ListHead value={leads}>
              {/* What comes over the controls after them moves them down, and tells them nothing. */}
              <View onLayout={standsStill}>{drawn(head)}</View>
            </ListHead>
          )
        }
        onScroll={(event) => {
          scrolled.current = event.nativeEvent.contentOffset.y;
          foot.onScroll(event.nativeEvent);
          onScroll?.(event);
        }}
        onContentSizeChange={(width, height) => {
          sticks.look();
          onContentSizeChange?.(width, height);
        }}
        onScrollEndDrag={(event) => {
          standsStill();
          onScrollEndDrag?.(event);
        }}
        onMomentumScrollEnd={(event) => {
          standsStill();
          onMomentumScrollEnd?.(event);
        }}
      />
      {/* Beside the list and not in it: a list takes what is scrolled away off the window too. */}
      <Drawn onChange={onDrawn} />
    </>,
  );
}
