import { View, type ViewStyle } from "react-native";

/** How far the shade runs on past the words, fading: the room to leave for it under them. */
export const SCRIM_FADE = 32;

/**
 * Darkens a photo or a video behind white words at one of its edges, so that they are read over a white one too:
 * the first child of what holds the words and `SCRIM_FADE` after them. As dark behind the last word as behind the
 * first, a little more at the edge, and gone at the end of the fade; the web's `scrim-top` and `scrim-bottom`.
 */
export function Scrim({ from, style }: { from: "top" | "bottom"; style?: ViewStyle }) {
  return (
    <View
      testID="scrim"
      pointerEvents="none"
      className="absolute inset-0"
      // Counted from the far end, so that the fade has its length whatever stands in it.
      style={[
        {
          backgroundImage: `linear-gradient(to ${from}, transparent, rgba(0, 0, 0, 0.55) ${SCRIM_FADE}px, rgba(0, 0, 0, 0.7))`,
        },
        style,
      ]}
    />
  );
}
