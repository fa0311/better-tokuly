import { type FlashListProps, type FlashListRef, FlashList as Recycler } from "@shopify/flash-list";
import {
  type ComponentType,
  isValidElement,
  type ReactElement,
  type Ref,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { type ScrollViewInstance, View } from "react-native";
import { coveredRows } from "#/components/covered-rows";
import { LEAST_ROOM } from "#/components/scroll-view";
import { ListHead, useStandsStill } from "#/components/stands-on-top";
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

/** What a list begins with, as the library takes it: an element or a component. */
function drawn(head: ComponentType | ReactElement): ReactElement {
  if (isValidElement(head)) return head;
  const Head = head as ComponentType;
  return <Head />;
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
  ...list
}: FlashListProps<T> & { ref?: Ref<FlashListRef<T>> }) {
  const standsStill = useStandsStill();
  const recycler = useRef<FlashListRef<T>>(null);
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
  const leads = useMemo(() => ({ seen, scrolled }), [seen]);
  return (
    <>
      <Recycler
        // As `./scroll-view` has it.
        keyboardShouldPersistTaps="handled"
        {...list}
        ref={recycler}
        data={rows}
        keyExtractor={keyExtractor}
        style={[!list.horizontal && LEAST_ROOM, list.style]}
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
          onScroll?.(event);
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
    </>
  );
}
