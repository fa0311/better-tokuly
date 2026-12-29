import { Platform, View } from "react-native";
import { FitText } from "#/components/fit-text";
import { OfflineLine } from "#/components/offline-note";
import { useTheme } from "#/lib/theme";

/** The title's size where it fits; the smallest it is written in is 0.7 of it. */
const TITLE_SIZE = Platform.OS === "ios" ? 17 : 20;

/**
 * The title in the navigator's header (`headerTitle` of both navigators), with the room under it
 * for `OfflineLine`: the title itself stands where the system's would.
 *
 * One longer than the room the header's controls leave is written smaller, as in the web's bar; one that
 * is too long for the smallest size too takes a second line, and a long press says it whole.
 */
export function HeaderTitle({ children = "" }: { children?: string }) {
  const { colors } = useTheme();
  return (
    <View className="justify-center">
      {/* Drawn by hand: a screen's title in its bar. */}
      <FitText
        accessibilityRole="header"
        size={TITLE_SIZE}
        smallest={TITLE_SIZE * 0.7}
        lines={2}
        sayWhole
        maxFontSizeMultiplier={1.2}
        style={{ color: colors.ink, fontWeight: "900" }}
      >
        {children}
      </FitText>
      {/* As wide as its words, whatever the width of the title above. */}
      <OfflineLine className="absolute top-full left-0 -mt-1 w-48" />
    </View>
  );
}
