import { Marker } from "@maplibre/maplibre-react-native";
import { agoText, ECHO_LASTS_MS, type Happening } from "@tokuly/core/happenings";
import { lazy, Suspense, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useNameOf } from "#/components/identity";
import { useSharingState } from "../sharing";
import { LAYERS, type Placed } from "./geometry";
import { type OpensOnMap, useOpenHappening } from "./open";
import { SPEECH_TEXT_MOST, Speech } from "./pop";
import { useHappenings } from "./store";

const EchoWatch = lazy(() =>
  import("./echo-watch").then((module) => ({ default: module.EchoWatch })),
);

/**
 * Finds what echoes, with the library of the cells, only while this phone shares its position.
 * `busy`: a sheet is open.
 */
export function Echoes({ busy }: { busy: boolean }) {
  return (
    useSharingState() === "sharing" && (
      <Suspense fallback={null}>
        <EchoWatch busy={busy} />
      </Suspense>
    )
  );
}

/** A letter of the words, and a line of them; what is beside and around them on the card. */
const LETTER = 13;
const LINE = 19;
const BESIDE = 68;
const AROUND = 16;
const WIDEST = 230;
const LOWEST = 52;
/** From the card to the point of its tail. */
const TAIL = 8;

/** How large an echo's card is, known before it is drawn: the map makes room for just that. */
export function echoSize(thing: Happening, ago: string, fontScale: number) {
  const text = Math.min(fontScale, SPEECH_TEXT_MOST);
  const wide = (words: string) => Array.from(words).length * LETTER * text;
  const most = WIDEST - BESIDE;
  const lines = 1 + (thing.title ? (wide(thing.title) > most ? 2 : 1) : 0);
  return {
    width: BESIDE + Math.min(most, Math.max(wide(ago), wide(thing.title))),
    height: Math.max(LOWEST, AROUND + lines * LINE * text),
  };
}

/** What was posted here before comes up at its spot, says how long ago that was, and is gone. */
export function EchoCard({
  placed: { entry, spot, offset },
  size,
  ...opens
}: { placed: Placed; size: { width: number; height: number } } & OpensOnMap) {
  const { t } = useTranslation("map");
  const nameOf = useNameOf();
  const open = useOpenHappening(opens);
  const echo = useHappenings((state) => state.echo);
  const scale = useSharedValue(0);
  useEffect(() => {
    scale.value = withSpring(1, { damping: 12, stiffness: 190, mass: 0.7 });
    const leaving = setTimeout(() => {
      scale.value = withTiming(0, { duration: 200 });
    }, ECHO_LASTS_MS - 200);
    return () => clearTimeout(leaving);
  }, [scale]);
  const card = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const { top } = entry;
  if (echo?.thing.id !== top.id) return null;
  const ago = agoText(t, echo.ago);
  return (
    <Marker
      id={`echo-${top.id}`}
      lngLat={[spot.lng, spot.lat]}
      anchor="bottom"
      offset={[0, offset[1] + size.height / 2 + TAIL]}
      style={{ zIndex: LAYERS.pop }}
    >
      <View
        pointerEvents="box-none"
        // Wide enough for the card wherever it moves aside to: outside of it nothing is tapped.
        style={{ width: size.width * 2 }}
        className="items-center justify-end"
      >
        <Animated.View style={[card, { transformOrigin: "bottom" }]} className="items-center">
          <Speech
            testID="happening-echo"
            thing={top}
            author={top.user}
            ago={ago}
            label={[top.user && nameOf({ user: top.user }), ago, top.title]
              .filter(Boolean)
              .join(" ")}
            aside={entry.aside ?? 0}
            size={size}
            onOpen={() => open(top)}
          />
        </Animated.View>
      </View>
    </Marker>
  );
}
