import type { moments } from "@tokuly/api";
import { vlogStamp } from "@tokuly/core/moments";
import { MapPin } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, useWindowDimensions, View } from "react-native";
import { FitText } from "#/components/fit-text";

/** The time is large as it is: it grows less than what is read. */
const GROWS_TO = 1.2;
const LINE = 20;

/**
 * When a vlog was filmed, and where, large on its film, which is `across` wide. It is as high whatever stands in it, so
 * nothing moves as clips follow each other. What holds it gives it its scrim.
 */
export function VlogStamp({ vlog, across }: { vlog: moments.Vlog; across: number }) {
  const { i18n } = useTranslation("moments");
  const { fontScale } = useWindowDimensions();
  const { day, time, place } = vlogStamp(vlog, i18n.language);
  const size = Math.round(Math.min(across * 0.16, 72));
  const line = Math.round(size * 1.1);
  return (
    <View testID="vlog-stamp" pointerEvents="none">
      <Text numberOfLines={1} className="text-sm font-bold text-white">
        {day}
      </Text>
      <View style={{ height: line * Math.min(fontScale, GROWS_TO) }} className="justify-center">
        <FitText
          testID="vlog-stamp-time"
          size={size}
          smallest={24}
          maxFontSizeMultiplier={GROWS_TO}
          className="font-black text-white"
          style={{ lineHeight: line, fontVariant: ["tabular-nums"] }}
        >
          {time}
        </FitText>
      </View>
      <View className="flex-row items-center gap-1" style={{ height: LINE * fontScale }}>
        {place ? (
          <>
            <MapPin color="white" size={16} />
            <Text numberOfLines={1} className="shrink text-sm font-bold text-white">
              {place}
            </Text>
          </>
        ) : null}
      </View>
    </View>
  );
}
