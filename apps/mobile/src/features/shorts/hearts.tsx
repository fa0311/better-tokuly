import { Heart as HeartIcon } from "lucide-react-native";
import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useTheme } from "#/lib/theme";

/** One double tap, and where on the short it was. */
export interface Heart {
  id: number;
  x: number;
  y: number;
}

const SIZE = 96;

/** A heart where a short was tapped twice, as on the web: it comes up, stands a moment and is gone. */
export function Hearts({ hearts, onGone }: { hearts: Heart[]; onGone(id: number): void }) {
  return (
    <View pointerEvents="none" className="absolute inset-0">
      {hearts.map((heart) => (
        <OneHeart key={heart.id} heart={heart} onGone={onGone} />
      ))}
    </View>
  );
}

function OneHeart({ heart: { id, x, y }, onGone }: { heart: Heart; onGone(id: number): void }) {
  const { colors } = useTheme();
  const size = useSharedValue(0.4);
  const shown = useSharedValue(1);
  useEffect(() => {
    size.value = withTiming(1, { duration: 220, easing: Easing.out(Easing.back(2)) });
    shown.value = withDelay(
      580,
      withTiming(0, { duration: 220 }, () => scheduleOnRN(onGone, id)),
    );
  }, []);
  const look = useAnimatedStyle(() => ({
    opacity: shown.value,
    transform: [{ scale: size.value }],
  }));
  return (
    <Animated.View
      testID="short-heart"
      style={[{ position: "absolute", left: x - SIZE / 2, top: y - SIZE / 2 }, look]}
    >
      <HeartIcon size={SIZE} color={colors.pink} fill={colors.pink} />
    </Animated.View>
  );
}
