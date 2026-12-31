import { useEffect } from "react";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from "react-native-reanimated";

function Dot({ after }: { after: number }) {
  const lifted = useSharedValue(0);
  useEffect(() => {
    lifted.value = withDelay(after, withRepeat(withTiming(1, { duration: 400 }), -1, true));
  }, [lifted, after]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * lifted.value }] }));
  return <Animated.View className="size-1.5 rounded-full bg-ink-faint" style={style} />;
}

/** Three dots, one after the other: words are being written. */
export function WritingDots() {
  return (
    <>
      <Dot after={0} />
      <Dot after={140} />
      <Dot after={280} />
    </>
  );
}
