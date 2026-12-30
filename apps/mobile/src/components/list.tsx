import { type FlashListProps, type FlashListRef, FlashList as Recycler } from "@shopify/flash-list";
import {
  type ComponentType,
  isValidElement,
  type ReactElement,
  type Ref,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { type ScrollViewInstance, View } from "react-native";
import { ListHead, useStandsStill } from "#/components/stands-on-top";
import { useIsCurrentPage } from "#/components/tabs";
import { useScreenInFront } from "#/lib/screen-in-front";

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

/** Whether the screen this is in is in front and drawn again: it is off the window until a frame after it comes back. */
function useBackOnScreen(): boolean {
  const inFront = useScreenInFront();
  const [back, setBack] = useState(inFront);
  if (!inFront && back) setBack(false);
  useEffect(() => {
    if (!inFront) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setBack(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [inFront]);
  return inFront && back;
}

/**
 * The app's list, `FlashList` with what every screen's has: the controls it begins with (its
 * `ListHeaderComponent`) have the toasts under them for as long as they are in view
 * (`stands-on-top.tsx`), as those have that do not scroll. Where they are is looked at each time the list
 * has come to a stand.
 *
 * Under another page it keeps the rows it had, and takes the new ones as that page goes. A list that is
 * covered is off the window, and Android moves nothing for rows that come above the one being read there
 * (`MaintainVisibleScrollPositionHelper` stops): they would push it down for whoever comes back.
 */
export function FlashList<T>({
  data,
  ListHeaderComponent: head,
  onScroll,
  onScrollEndDrag,
  onMomentumScrollEnd,
  ...list
}: FlashListProps<T> & { ref?: Ref<FlashListRef<T>> }) {
  const standsStill = useStandsStill();
  const inFront = useBackOnScreen();
  const drawnRows = useRef(data);
  if (inFront || !drawnRows.current?.length) drawnRows.current = data;
  // A page of a pager beside the one that is seen is drawn too.
  const seen = useIsCurrentPage();
  const scrolled = useRef(0);
  const leads = useMemo(() => ({ seen, scrolled }), [seen]);
  return (
    <Recycler
      {...list}
      data={drawnRows.current}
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
  );
}
