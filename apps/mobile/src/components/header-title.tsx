import { useLayoutEffect, useRef, useState } from "react";
import { type ColorValue, type HostInstance, Platform, Text, View } from "react-native";
import { FitText } from "#/components/fit-text";
import { useTitleNeeds } from "#/components/header-room";
import { OfflineLine } from "#/components/offline-note";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { useTheme } from "#/lib/theme";

/** The title's size where it fits; the smallest it is written in is 0.7 of it. */
const TITLE_SIZE = Platform.OS === "ios" ? 17 : 20;
const SMALLEST = TITLE_SIZE * 0.7;
const GROWS_TO = 1.2;

/**
 * The title in the navigator's header (`headerTitle` of both navigators), with the room under it
 * for `OfflineLine`: the title itself stands where the system's would.
 *
 * One longer than the room the header's controls leave is written smaller, as in the web's bar; one that
 * is too long for the smallest size too takes a second line, and a long press says it whole. A button beside it
 * gives its words before a word of the title is broken (`header-room.ts`). The `:shortcode:`s of a name are drawn.
 */
export function HeaderTitle({
  children = "",
  tintColor,
}: {
  children?: string;
  /** The header's own (`headerTintColor`): white over a film. */
  tintColor?: ColorValue;
}) {
  const { colors } = useTheme();
  const withEmoji = useEmojiText();
  const [longestWord, setLongestWord] = useState(0);
  const words = useRef<HostInstance>(null);
  // Before it is drawn, so that no button is seen giving way; `onLayout` tells of what changes later.
  useLayoutEffect(() => {
    words.current?.measure((_x, _y, width) => setLongestWord(width));
  }, [children]);
  useTitleNeeds(longestWord * (SMALLEST / TITLE_SIZE));
  const face = { color: tintColor ?? colors.ink, fontWeight: "900" } as const;
  return (
    <View className="justify-center">
      {/* Drawn by hand: a screen's title in its bar. */}
      <FitText
        accessibilityRole="header"
        size={TITLE_SIZE}
        smallest={SMALLEST}
        lines={2}
        sayWhole
        draw={withEmoji}
        maxFontSizeMultiplier={GROWS_TO}
        style={face}
      >
        {children}
      </FitText>
      {/* Never seen: its words one under another, together as wide as the longest. */}
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        className="absolute h-0 w-[4000px] flex-row overflow-hidden"
      >
        <Text
          ref={words}
          maxFontSizeMultiplier={GROWS_TO}
          style={[face, { fontSize: TITLE_SIZE }]}
          onLayout={({ nativeEvent }) => setLongestWord(nativeEvent.layout.width)}
        >
          {withEmoji(children.trim().replace(/\s+/g, "\n"), TITLE_SIZE)}
        </Text>
      </View>
      {/* As wide as its words, whatever the width of the title above. */}
      <OfflineLine className="absolute top-full left-0 -mt-1 w-48" />
    </View>
  );
}
