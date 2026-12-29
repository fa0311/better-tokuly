import { type FlashListProps, type FlashListRef, FlashList as Recycler } from "@shopify/flash-list";
import {
  type ComponentType,
  isValidElement,
  type ReactElement,
  type Ref,
  useMemo,
  useRef,
} from "react";
import { View } from "react-native";
import { ListHead, useStandsStill } from "#/components/stands-on-top";
import { useIsCurrentPage } from "#/components/tabs";

export type { FlashListRef } from "@shopify/flash-list";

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
 */
export function FlashList<T>({
  ListHeaderComponent: head,
  onScroll,
  onScrollEndDrag,
  onMomentumScrollEnd,
  ...list
}: FlashListProps<T> & { ref?: Ref<FlashListRef<T>> }) {
  const standsStill = useStandsStill();
  // A page of a pager beside the one that is seen is drawn too.
  const seen = useIsCurrentPage();
  const scrolled = useRef(0);
  const leads = useMemo(() => ({ seen, scrolled }), [seen]);
  return (
    <Recycler
      {...list}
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
