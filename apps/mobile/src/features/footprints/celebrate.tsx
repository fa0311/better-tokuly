import { useEffect, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { create } from "zustand";
import { ToastArea } from "#/components/toast-area";
import { useLayout } from "#/lib/layout";

/** How many fall, and for how long: the web's at its usual liveliness (the app has no such setting). */
const PIECES = 30;
const FALL_MS = 2200;
/** The last ones start this much later. */
const SPREAD_MS = 500;

interface Piece {
  id: number;
  glyph: string;
  /** Where it falls, from 0 (left) to 1. */
  at: number;
  delay: number;
  drift: number;
  spin: number;
  size: number;
}

const useShower = create<{ shower?: { id: number; pieces: Piece[] } }>(() => ({}));
let nextId = 0;

/**
 * Rains glyphs down the whole screen: for a level-up, a region entered for the first time. With
 * reduced motion nothing falls: the toast or card that goes with it says the same in words.
 */
export function celebrate(glyphs: readonly string[]): void {
  useShower.setState({ shower: { id: ++nextId, pieces: piecesOf(glyphs) } });
}

const piecesOf = (glyphs: readonly string[]): Piece[] =>
  Array.from({ length: PIECES }, (_, index) => ({
    id: index,
    glyph: glyphs[index % glyphs.length] ?? "",
    at: Math.random(),
    delay: Math.random() * SPREAD_MS,
    drift: (Math.random() - 0.5) * 120,
    spin: (Math.random() - 0.5) * 540,
    size: 19 + Math.random() * 22,
  }));

/**
 * The same rain over an open sheet, once, from the moment this is drawn in it: a sheet has a window of
 * its own over the pages, and what `celebrate()` draws falls behind it.
 */
export function CelebrationInSheet({ glyphs }: { glyphs: readonly string[] }) {
  const still = useReducedMotion();
  const [pieces, setPieces] = useState<Piece[] | null>(() => piecesOf(glyphs));
  useEffect(() => {
    const timer = setTimeout(() => setPieces(null), FALL_MS + SPREAD_MS);
    return () => clearTimeout(timer);
  }, []);
  return pieces && !still ? (
    <ToastArea inSheet>
      <Falling pieces={pieces} />
    </ToastArea>
  ) : null;
}

/** Where `celebrate()` draws, over every page: once, for the signed-in app. */
export function CelebrationLayer() {
  const still = useReducedMotion();
  const shower = useShower((state) => state.shower);
  const id = shower?.id;
  useEffect(() => {
    if (id === undefined) return;
    const timer = setTimeout(() => useShower.setState({ shower: undefined }), FALL_MS + SPREAD_MS);
    return () => clearTimeout(timer);
  }, [id]);
  // What was falling when the account left does not fall for the next one.
  useEffect(() => () => useShower.setState({ shower: undefined }), []);
  return shower && !still ? <Falling key={shower.id} pieces={shower.pieces} /> : null;
}

function Falling({ pieces }: { pieces: Piece[] }) {
  const since = useSharedValue(0);
  useEffect(() => {
    const all = FALL_MS + SPREAD_MS;
    since.value = withTiming(all, { duration: all, easing: Easing.linear });
  }, [since]);
  return (
    <View
      testID="celebration"
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[StyleSheet.absoluteFill, { zIndex: 70, elevation: 14 }]}
    >
      {pieces.map((piece) => (
        <Glyph key={piece.id} piece={piece} since={since} />
      ))}
    </View>
  );
}

function Glyph({ piece, since }: { piece: Piece; since: SharedValue<number> }) {
  const { width } = useLayout();
  const { height } = useWindowDimensions();
  const { at, delay, drift, spin, size } = piece;
  const style = useAnimatedStyle(() => {
    const part = Math.min(1, Math.max(0, (since.value - delay) / FALL_MS));
    // Faster and faster, and gone before the bottom.
    const fallen = part * part;
    return {
      opacity: part < 0.7 ? 1 : (1 - part) / 0.3,
      transform: [
        { translateX: drift * fallen },
        { translateY: -0.1 * height + 1.2 * height * fallen },
        { rotate: `${spin * fallen}deg` },
      ],
    };
  });
  return (
    <Animated.Text
      style={[{ position: "absolute", top: 0, left: at * width - size / 2, fontSize: size }, style]}
    >
      {piece.glyph}
    </Animated.Text>
  );
}
