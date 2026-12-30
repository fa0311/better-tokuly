import { onlineManager } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { FIRST_SHOWING, showingRead, shownAgain, wasNotShown, wasShown } from "@tokuly/core/media";
import type { TriedRead } from "@tokuly/core/query";
import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";
import { TryAgain } from "#/components/try-again";
import { useOwnPicture } from "#/lib/withheld";

/**
 * What a viewer that fills the screen shows, as far as the phone has fetched it (`Showing`). What did not come is
 * asked for again by the person or once the network is back; `key` whatever draws it by `tries`.
 */
export function useShowing() {
  const [showing, setShowing] = useState(FIRST_SHOWING);
  const again = () => setShowing(shownAgain);
  const failed = showing.state === "failed";
  useEffect(
    () =>
      failed ? onlineManager.subscribe((online) => online && setShowing(shownAgain)) : undefined,
    [failed],
  );
  return {
    ...showing,
    failed,
    read: showingRead(showing, again),
    onShown: () => setShowing(wasShown),
    onFailed: () => setShowing(wasNotShown),
    /** Something else is shown from now on. */
    anew: () => setShowing(FIRST_SHOWING),
  };
}

export type ShownPhoto = ReturnType<typeof useShownPhoto>;

/**
 * `useShowing` for a photo, from the start with another `image`: the viewer's own that is `withheld` has not failed, it
 * is being checked.
 */
export function useShownPhoto(image: common.Image | undefined, mine: boolean) {
  const { onFailed, failed, state, anew, ...showing } = useShowing();
  const [of, setOf] = useState(image?.url);
  if (of !== image?.url) {
    setOf(image?.url);
    anew();
  }
  const { withheld, asking, onError } = useOwnPicture(image, mine);
  return {
    ...showing,
    withheld,
    // Which of the two it is comes with an answer: until then it is still on its way.
    state: asking ? "loading" : state,
    failed: failed && !withheld && !asking,
    onFailed: () => {
      onError();
      onFailed();
    },
  };
}

/**
 * In a viewer, where the photo or film would be: that it did not come, and the way to try again. Beside the button a
 * touch is for what lies under it.
 */
export function ViewerFailed({ words, read }: { words: string; read?: TriedRead }) {
  return (
    <View
      testID="viewer-failed"
      pointerEvents="box-none"
      className="absolute inset-0 items-center justify-center gap-4 bg-black px-6"
    >
      <Text
        accessibilityRole="alert"
        className="text-center font-black text-white"
        style={{ pointerEvents: "none" }}
      >
        {words}
      </Text>
      {read && <TryAgain center reads={[read]} testID="viewer-retry" />}
    </View>
  );
}

/** Over a photo or film that is on its way; one that is there at once never shows it. */
export function ViewerWaiting() {
  return (
    <Animated.View
      testID="viewer-waiting"
      pointerEvents="none"
      entering={FadeIn.delay(300)}
      className="absolute inset-0 items-center justify-center"
    >
      <ActivityIndicator size="large" color="#ffffff" />
    </Animated.View>
  );
}
