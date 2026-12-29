import { useState } from "react";
import { Platform, Text, View } from "react-native";
import { OfflineLine } from "#/components/offline-note";
import { toast } from "#/components/toast";
import { useTheme } from "#/lib/theme";

/** The title's size, and the smallest it is written in before it takes a second line. */
const TITLE_SIZE = Platform.OS === "ios" ? 17 : 20;
const SMALLEST_TITLE = TITLE_SIZE * 0.7;

/** The size a title is written in that is `words` wide at its full size and has `room`. */
export function titleSize(words: number, room: number): number {
  if (words <= room + 0.5) return TITLE_SIZE;
  // Letters are not exactly as much narrower as they are smaller: a little less, so that the last one fits.
  const fits = Math.floor(((TITLE_SIZE * room) / words) * 0.99 * 2) / 2;
  return Math.max(fits, SMALLEST_TITLE);
}

/**
 * The title in the navigator's header (`headerTitle` of both navigators), with the room under it
 * for `OfflineLine`: the title itself stands where the system's would.
 *
 * One longer than the room the header's controls leave is written smaller, as in the web's bar; one that
 * is too long for the smallest size too takes a second line, and a long press says it whole.
 * React Native's own `adjustsFontSizeToFit` knows no smallest size on Android and cuts without "…".
 */
export function HeaderTitle({ children = "" }: { children?: string }) {
  const { colors } = useTheme();
  const [words, setWords] = useState(0);
  const [room, setRoom] = useState(Number.POSITIVE_INFINITY);
  const fontSize = titleSize(words, room);
  const smallest = fontSize === SMALLEST_TITLE;
  const written = { color: colors.ink, fontWeight: "900", fontSize: TITLE_SIZE } as const;
  const measured = {
    numberOfLines: 1,
    maxFontSizeMultiplier: 1.2,
    style: written,
  };
  return (
    <View className="justify-center">
      {/* Never seen: the title at its full size, as wide as the header lets it be, and with all the width it wants. */}
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        pointerEvents="none"
        className="h-0 overflow-hidden"
      >
        <View onLayout={({ nativeEvent }) => setRoom(nativeEvent.layout.width)}>
          <Text {...measured}>{children}</Text>
        </View>
        <View className="absolute w-[4000px] flex-row">
          <Text {...measured} onLayout={({ nativeEvent }) => setWords(nativeEvent.layout.width)}>
            {children}
          </Text>
        </View>
      </View>
      {/* Drawn by hand: a screen's title in its bar. */}
      <Text
        accessibilityRole="header"
        numberOfLines={smallest ? 2 : 1}
        maxFontSizeMultiplier={1.2}
        onLongPress={smallest ? () => void toast(children) : undefined}
        // Not before its size is known: the screen coming in would show it at two sizes.
        style={{ ...written, fontSize, opacity: words ? 1 : 0 }}
      >
        {children}
      </Text>
      {/* As wide as its words, whatever the width of the title above. */}
      <OfflineLine className="absolute top-full left-0 -mt-1 w-48" />
    </View>
  );
}
