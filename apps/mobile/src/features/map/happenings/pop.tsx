import { Marker } from "@maplibre/maplibre-react-native";
import type { common } from "@tokuly/api";
import { BUBBLE_POINTS, type Happening } from "@tokuly/core/happenings";
import { Image } from "expo-image";
import { useEffect, useLayoutEffect, useRef } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { UserFace } from "#/components/identity";
import { useHaptics, useLiveliness } from "#/features/settings/preferences";
import { mediaUrl } from "#/lib/config";
import { sticker, useTheme } from "#/lib/theme";
import { isReplaying } from "../replay-store";
import { LAYERS, type Placed } from "./geometry";
import { tint } from "./stickers";

/** How long what was just posted is read out before it settles into its bubble. */
const SPEECH_MS = 4_500;
/** Without words there is nothing to read. */
const BURST_MS = 1_200;
export const popLasts = ({ title }: Happening) => (title ? SPEECH_MS : BURST_MS);
/** The words on a card grow with the phone's text up to this. */
export const SPEECH_TEXT_MOST = 1.5;
const SPARKS = 12;
const WIDTH = 250;
const HEIGHT = 150;
/** The round buttons along the map's right edge: what is said stays clear of them. */
export const BUTTONS_POINTS = 72;

/** How far the card moves aside so that all of it is on the map; its tail stays at the pin. */
function aside(x: number, title: string, width: number): number {
  const half = (62 + Math.min(168, Array.from(title).length * 13)) / 2;
  const right = width - BUTTONS_POINTS - half;
  const middle = Math.max(half + 8, Math.min(x, right));
  // The tail needs an edge of the card to hang from.
  return Math.max(-half + 22, Math.min(half - 22, middle - x));
}

/**
 * What just happened, for the moment it happens: it springs out of the pin
 * with sparks and says its words, then draws together into the bubble that
 * stays.
 */
export function Pop({
  placed: { entry, spot, offset },
  width,
  onOpen,
}: {
  placed: Placed;
  /** The map's. */
  width: number;
  onOpen(): void;
}) {
  const { colors } = useTheme();
  // Where no pin below says whose it is.
  const [author] = entry.faces;
  const { top } = entry;
  const scale = useSharedValue(0);
  const burst = useSharedValue(0);
  const lasts = popLasts(top);
  const lively = useLiveliness();
  const sparks = Math.round(SPARKS * lively);
  const vibrate = useHaptics();
  const latest = useRef(vibrate);
  useLayoutEffect(() => {
    latest.current = vibrate;
  });
  // What is only told again is not felt again.
  useEffect(() => {
    if (!isReplaying()) latest.current("light");
  }, []);
  useEffect(() => {
    // The livelier, the further it springs past its size; not at all where nothing moves.
    scale.value =
      lively > 0 ? withSpring(1, { damping: 9 / lively, stiffness: 190, mass: 0.7 }) : 1;
    burst.value = withTiming(1, { duration: 700 * lively, easing: Easing.out(Easing.cubic) });
    const settling = setTimeout(() => {
      if (lively > 0) scale.value = withTiming(0.3, { duration: 200 });
    }, lasts - 200);
    return () => clearTimeout(settling);
  }, [scale, burst, lasts, lively]);
  const card = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Marker
      id={`pop-${top.id}`}
      lngLat={[spot.lng, spot.lat]}
      anchor="bottom"
      offset={[offset[0], offset[1] + BUBBLE_POINTS / 2 + 10]}
      style={{ zIndex: LAYERS.pop }}
    >
      <View
        pointerEvents="box-none"
        style={{ width: WIDTH, height: HEIGHT }}
        className="items-center justify-end"
      >
        {Array.from({ length: sparks }, (_, index) => (
          <Spark
            key={index}
            index={index}
            of={sparks}
            burst={burst}
            color={
              [colors.pink, colors.sun, colors.lime, colors.sky, colors.brand][index % 5] as string
            }
          />
        ))}
        <Animated.View style={[card, { transformOrigin: "bottom" }]} className="items-center">
          <Speech
            testID="happening-pop"
            thing={top}
            author={author}
            label={top.title}
            aside={aside(entry.x, top.title, width)}
            onOpen={onOpen}
          />
        </Animated.View>
      </View>
    </Marker>
  );
}

/** A card with what was said, and its tail; `ago`, over the words: how long ago, of an echo. */
export function Speech({
  testID,
  thing,
  author,
  ago,
  label,
  aside,
  size,
  onOpen,
}: {
  testID: string;
  thing: Happening;
  author: common.UserSummary | undefined;
  ago?: string;
  label: string;
  /** How far the card's middle is from its tail. */
  aside: number;
  /** Where the map made room for just this much. */
  size?: { width: number; height: number };
  onOpen(): void;
}) {
  const { colors } = useTheme();
  const picture = mediaUrl(thing.picture);
  return (
    <>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        onPress={onOpen}
        className="min-h-[52px] max-w-[230px] flex-row items-center gap-2 rounded-[18px] bg-surface p-1.5"
        style={[sticker(colors), size, { transform: [{ translateX: aside }] }]}
      >
        {picture ? (
          <Image
            source={picture}
            contentFit="cover"
            style={{ width: 38, height: 38, borderRadius: 12 }}
          />
        ) : (
          <View
            className="size-[38px] items-center justify-center rounded-xl"
            style={{ backgroundColor: tint(thing.id, colors) }}
          >
            <Text allowFontScaling={false} className="text-2xl">
              {thing.emoji}
            </Text>
          </View>
        )}
        {author && (
          <View className="absolute -bottom-2 -left-2">
            <UserFace link={false} user={author} size="xs" outlined />
          </View>
        )}
        <View className="shrink pr-1.5">
          {ago && (
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={SPEECH_TEXT_MOST}
              className="text-[13px] font-black text-brand"
            >
              {ago}
            </Text>
          )}
          {thing.title !== "" && (
            <Text
              numberOfLines={2}
              maxFontSizeMultiplier={SPEECH_TEXT_MOST}
              className="text-[13px] font-black text-ink"
            >
              {thing.title}
            </Text>
          )}
        </View>
      </Pressable>
      <View
        className="-mt-[7px] size-3 rotate-45 border-r-2 border-b-2 bg-surface"
        style={{ borderColor: colors.ink }}
      />
    </>
  );
}

function Spark({
  index,
  of,
  burst,
  color,
}: {
  index: number;
  /** How many there are around it. */
  of: number;
  burst: SharedValue<number>;
  color: string;
}) {
  const angle = (index / of) * Math.PI * 2 + 0.3;
  const reach = 40 + (index % 3) * 14;
  const style = useAnimatedStyle(() => ({
    opacity: 1 - burst.value,
    transform: [
      { translateX: Math.cos(angle) * (20 + burst.value * reach) },
      {
        translateY: Math.sin(angle) * (20 + burst.value * reach) + burst.value * burst.value * 18,
      },
      { scale: 1 - burst.value * 0.5 },
    ],
  }));
  const size = index % 2 ? 9 : 6;
  return (
    <Animated.View
      pointerEvents="none"
      className="absolute rounded-full"
      style={[
        style,
        { width: size, height: size, bottom: 36, left: WIDTH / 2, backgroundColor: color },
      ]}
    />
  );
}
