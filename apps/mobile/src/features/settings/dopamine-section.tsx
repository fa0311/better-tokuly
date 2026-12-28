import { LIVELINESS_MOST } from "@tokuly/core/settings";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import Animated, {
  Easing,
  type SharedValue,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Button } from "#/components/button";
import { Section } from "#/components/page";
import { Slider } from "#/components/slider";
import { sticker, useTheme } from "#/lib/theme";
import { useLiveliness } from "./preferences";

const GLYPHS = ["✨", "💜", "⭐", "🎉", "💫"];

type Level = 0 | 1 | 2 | 3 | 4 | 5;

/** ドパガキ度, as on the web: how far things bounce and sparkle, and what that looks like. */
export function DopamineSection({
  level,
  onChange,
}: {
  level: number;
  onChange(level: number): void;
}) {
  const { t } = useTranslation("settings");
  const at = level as Level;
  const name = t(`appearance.dopamine.levels.${at}.name`);
  return (
    <Section title={t("appearance.dopamine.title")} lead={t("appearance.dopamine.lead")}>
      <View className="gap-2 p-4">
        <View className="flex-row items-center gap-2">
          <View className="size-8 items-center justify-center rounded-full border-2 border-ink bg-lime">
            <Text className="font-black" style={{ color: "#17122b" }}>
              {level}
            </Text>
          </View>
          <Text testID="dopamine-level" className="flex-1 text-lg font-black text-ink">
            {name}
          </Text>
          <Text className="text-xs font-bold text-ink-faint">0 – {LIVELINESS_MOST}</Text>
        </View>
        {/* Two lines whatever the level says, so the slider under the finger stays where it is. */}
        <Text className="min-h-10 text-sm leading-5 text-ink-soft">
          {t(`appearance.dopamine.levels.${at}.body`)}
        </Text>
        <Slider
          bare
          testID="appearance-dopamine"
          label={t("appearance.dopamine.title")}
          valueText={`${level}: ${name}`}
          value={level}
          min={0}
          max={LIVELINESS_MOST}
          onChange={(next) => {
            if (next !== level) onChange(next);
          }}
        />
        <View
          className="flex-row justify-between px-1"
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
        >
          <Text className="text-xs font-bold text-ink-faint">{t("appearance.dopamine.calm")}</Text>
          <Text className="text-xs font-bold text-ink-faint">{t("appearance.dopamine.wild")}</Text>
        </View>
        <Preview level={at} />
      </View>
    </Section>
  );
}

/** A card that springs in and sparks that fly, as lively as the level; again when it changes. */
function Preview({ level }: { level: Level }) {
  const { t } = useTranslation("settings");
  const { colors } = useTheme();
  const factor = useLiveliness();
  const [replays, setReplays] = useState(0);
  const run = `${level}:${replays}`;
  return (
    <View
      testID="dopamine-preview"
      className="gap-6 overflow-hidden rounded-2xl bg-surface-2 p-4 pt-8"
    >
      <Burst key={run} factor={factor}>
        <View
          className="flex-row items-center gap-3 self-center rounded-3xl bg-surface py-3 pr-5 pl-4"
          style={sticker(colors)}
        >
          <Text className="text-3xl">🎉</Text>
          <View className="shrink">
            <Text numberOfLines={1} className="font-black text-ink">
              {t("appearance.dopamine.preview.title")}
            </Text>
            <Text numberOfLines={1} className="text-sm text-ink-soft">
              {t("appearance.dopamine.preview.body")}
            </Text>
          </View>
        </View>
      </Burst>
      <View className="flex-row items-center gap-3">
        <Text className="flex-1 text-xs leading-5 font-bold text-ink-soft">
          {t(`appearance.dopamine.effects.${level}`)}
        </Text>
        <Button
          testID="dopamine-replay"
          size="sm"
          variant="secondary"
          onPress={() => setReplays((count) => count + 1)}
        >
          {t("appearance.dopamine.preview.replay")}
        </Button>
      </View>
    </View>
  );
}

function Burst({ factor, children }: { factor: number; children: React.ReactNode }) {
  // Read once a run: a new level is a new run.
  const [lively] = useState(factor);
  const sparks = Math.round(8 * lively);
  const scale = useSharedValue(lively > 0 ? 0.6 : 1);
  const flown = useSharedValue(0);
  useEffect(() => {
    if (lively === 0) return;
    scale.value = withSpring(1, { damping: 9 / lively, stiffness: 190, mass: 0.7 });
    flown.value = withTiming(1, {
      duration: 500 + 500 * lively,
      easing: Easing.out(Easing.quad),
    });
  }, [lively, scale, flown]);
  const card = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <View>
      <Animated.View style={card}>{children}</Animated.View>
      {Array.from({ length: sparks }, (_, index) => (
        <Sparkle key={index} index={index} of={sparks} reach={50 + 60 * lively} flown={flown} />
      ))}
    </View>
  );
}

function Sparkle({
  index,
  of,
  reach,
  flown,
}: {
  index: number;
  of: number;
  reach: number;
  flown: SharedValue<number>;
}) {
  const angle = (index / of) * Math.PI * 2 + 0.3;
  const style = useAnimatedStyle(() => ({
    opacity: Math.min(1, flown.value * 4, (1 - flown.value) * 2.5),
    transform: [
      { translateX: Math.cos(angle) * reach * 1.5 * flown.value - 12 },
      { translateY: Math.sin(angle) * reach * 0.75 * flown.value - 12 },
      { scale: 0.3 + 0.7 * flown.value },
    ],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      className="absolute top-1/2 left-1/2"
      style={style}
    >
      <Text allowFontScaling={false} className="text-xl">
        {GLYPHS[index % GLYPHS.length]}
      </Text>
    </Animated.View>
  );
}
