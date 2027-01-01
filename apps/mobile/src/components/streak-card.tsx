import {
  flameStyle,
  STREAK_COLOUR,
  STREAK_EMOJI,
  type StreakLook,
  type StreakTone,
} from "@tokuly/core/streak";
import { TEXT_CLASS } from "@tokuly/core/tokens/tints";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { ProgressBar } from "./progress-bar";

/**
 * The one card of days in a row, with a friend or by oneself: how many, what keeps it, and when it ends.
 * The web has the same component.
 */
export function StreakCard({
  testID,
  label,
  look,
  face,
  title,
  keep,
  tone,
  ends,
  days,
  best,
  next,
  children,
}: {
  testID?: string;
  /** The whole card, for screen readers ("あおいと3日連続"). */
  label: string;
  look: StreakLook;
  /** Whose it is with. */
  face?: ReactNode;
  title: string;
  /** What keeps it, or that today's part is done. */
  keep: string;
  tone: StreakTone;
  /** When it ends: words of `useStreakEnds`. */
  ends?: string;
  days: number;
  best: number;
  /** The way to the next milestone, 0–1, and in words. */
  next?: { fraction: number; label: string; text: string };
  /** What can be done about it. */
  children?: ReactNode;
}) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const soon = look === "soon";
  const ink = soon ? { color: INK_ON_BRIGHT } : undefined;
  return (
    <View
      testID={testID}
      accessibilityLabel={label}
      className={`gap-3 rounded-card p-4 ${soon ? "bg-sun" : "bg-surface"}`}
      style={sticker(colors, "sm")}
    >
      <View className="flex-row items-center gap-3">
        {face}
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="font-black text-ink" style={ink}>
            {title}
          </Text>
          <Text
            className={`text-sm font-bold ${soon ? "" : TEXT_CLASS[STREAK_COLOUR[tone]]}`}
            style={ink}
          >
            {keep}
          </Text>
          {ends && (
            <Text className="text-xs font-bold text-ink-soft" style={ink}>
              {ends}
            </Text>
          )}
        </View>
        <View className="items-end">
          <View className="flex-row items-center">
            {/* A text of its own: a part of one takes no filter. */}
            <Text className="text-3xl font-black text-ink" style={flameStyle(days)}>
              {STREAK_EMOJI[look]}
            </Text>
            <Text className="text-3xl font-black text-ink" style={ink}>
              {days}
            </Text>
          </View>
          <Text className="text-[11px] font-bold text-ink" style={ink}>
            {t("streak.daysUnit", { count: days })}
          </Text>
        </View>
      </View>
      {next && (
        <View className="flex-row items-center gap-2">
          <View className="flex-1">
            <ProgressBar value={next.fraction} label={next.label} thin />
          </View>
          <Text className="text-xs font-black text-ink" style={ink}>
            {next.text}
          </Text>
        </View>
      )}
      {/* A button's height where a card may have one. */}
      <View
        className={`flex-row items-center justify-between gap-3 ${children === undefined ? "" : "min-h-9"}`}
      >
        <Text className={`text-xs font-bold ${soon ? "" : "text-ink-faint"}`} style={ink}>
          {t("streak.best", { count: best })}
        </Text>
        {children}
      </View>
    </View>
  );
}
