import type { ComponentProps, ComponentRef, Ref } from "react";
import { FlatList as BareList, ScrollView as BareView, type FlatListProps } from "react-native";
import Animated from "react-native-reanimated";

/**
 * What scrolls, for every screen (`FlashList` of `./list` is the third): a tap on what is in it does at once what it
 * does with the keyboard up too, as in a browser. React Native's own takes the first tap to put the keyboard away and
 * loses it, also from a row of chips inside a form that lets taps through. A tap on nothing still puts it away.
 */
export function ScrollView(props: ComponentProps<typeof BareView>) {
  return <BareView keyboardShouldPersistTaps="handled" {...props} />;
}

/** One whose scrolling an animation follows or drives, frame by frame (Reanimated's). */
export function AnimatedScrollView(props: ComponentProps<typeof Animated.ScrollView>) {
  return <Animated.ScrollView keyboardShouldPersistTaps="handled" {...props} />;
}

/** What says whether a component stands in something that scrolls. */
export const ScrollViewContext = BareView.Context;

export type FlatListRef<T> = ComponentRef<typeof BareList<T>>;

export function FlatList<T>(props: FlatListProps<T> & { ref?: Ref<FlatListRef<T>> }) {
  return <BareList<T> keyboardShouldPersistTaps="handled" {...props} />;
}
