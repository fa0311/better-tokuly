import LottieView from "lottie-react-native";
import { useEffect, useRef } from "react";
import { Text, UIManager, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { useScreenInFront } from "#/lib/screen-in-front";

/** Whether this build of the app has the player: a development client made before it has not. */
const canPlay = (): boolean => UIManager.hasViewManagerConfig("LottieAnimationView");

/**
 * A Lottie stamp, which the server has no still of. It loops while its screen is in front; for
 * someone who asked for less motion it rests on a frame from the middle (the start of a sticker's
 * animation is often empty), as on the web.
 */
export function LottieStamp({
  url,
  name,
  size,
  onError,
}: {
  url: string;
  name: string;
  size: number;
  onError(): void;
}) {
  const still = useReducedMotion();
  const inFront = useScreenInFront();
  const player = useRef<LottieView>(null);
  const paused = useRef(false);
  useEffect(() => {
    if (still || inFront !== paused.current) return;
    paused.current = !inFront;
    if (inFront) player.current?.resume();
    else player.current?.pause();
  }, [still, inFront]);

  const box = { width: size, height: size };
  if (!canPlay())
    return (
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={name}
        style={box}
        className="items-center justify-center rounded-2xl bg-surface-2 p-1"
      >
        <Text numberOfLines={2} className="text-center text-xs font-bold text-ink-soft">
          {name}
        </Text>
      </View>
    );
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={name} style={box}>
      <LottieView
        // Whether it moves is settled when it is made.
        key={still ? "still" : "moving"}
        ref={player}
        testID="lottie-stamp"
        source={{ uri: url }}
        autoPlay={!still}
        progress={still ? 0.5 : 0}
        loop
        resizeMode="contain"
        // It starts by itself once it is there, also when the screen went behind another meanwhile.
        onAnimationLoaded={() => {
          if (paused.current) player.current?.pause();
        }}
        onAnimationFailure={onError}
        style={box}
      />
    </View>
  );
}
