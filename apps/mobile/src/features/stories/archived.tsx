import { type notes, toMillis } from "@tokuly/api";
import { storyCover } from "@tokuly/core/stories";
import { formatterLocale } from "@tokuly/i18n/language";
import { Eye, Images, Sparkles } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { StoryCover } from "./cover";

/** A date in the language shown (the phone's own zone: a story's day is the day it was left). */
export function formatDate(
  date: Date,
  language: string,
  options: Intl.DateTimeFormatOptions,
): string {
  return new Intl.DateTimeFormat(formatterLocale(language, Intl.DateTimeFormat), options).format(
    date,
  );
}

/** One kept story as a tile: its picture, whether it is still up or in a highlight, its day and its views. */
export function ArchivedStory({ story, onPress }: { story: notes.Story; onPress(): void }) {
  const { t, i18n } = useTranslation("stories");
  const { colors } = useTheme();
  const day = formatDate(new Date(toMillis(story.createdAt)), i18n.language, {
    month: "short",
    day: "numeric",
  });
  return (
    <Pressable
      testID={`archived-story-${story.id}`}
      accessibilityRole="button"
      accessibilityLabel={story.title ? `${story.title} ${day}` : day}
      onPress={onPress}
      className="aspect-[3/4] flex-1 overflow-hidden rounded-card bg-surface-3 active:opacity-80"
      style={sticker(colors, "sm")}
    >
      <StoryCover image={storyCover(story)} width={240} />
      <View className="flex-row flex-wrap gap-1 p-2">
        {!story.expired && <Mark tone="bg-lime">{t("archive.live")}</Mark>}
        {story.highlighted && (
          <Mark tone="bg-sun" icon={<Sparkles size={12} color={INK_ON_BRIGHT} />}>
            {t("archive.highlighted")}
          </Mark>
        )}
      </View>
      <View className="absolute inset-x-0 bottom-0 bg-black/55 px-2.5 pt-2 pb-2">
        {story.title ? (
          <Text numberOfLines={2} className="text-sm font-black leading-5 text-white">
            {story.title}
          </Text>
        ) : null}
        <View className="mt-0.5 flex-row items-center gap-2">
          <Text className="text-xs font-bold text-white/85">{day}</Text>
          <View className="flex-row items-center gap-0.5">
            <Eye size={14} color="rgba(255,255,255,0.85)" />
            <Text className="text-xs font-bold text-white/85">{story.viewCount}</Text>
          </View>
          {story.items.length > 1 && (
            <View className="flex-row items-center gap-0.5">
              <Images size={14} color="rgba(255,255,255,0.85)" />
              <Text className="text-xs font-bold text-white/85">{story.items.length}</Text>
            </View>
          )}
        </View>
      </View>
    </Pressable>
  );
}

/** A small label on a tile: 公開中, ハイライト. */
function Mark({ children, tone, icon }: { children: string; tone: string; icon?: ReactNode }) {
  return (
    <View
      className={`h-6 flex-row items-center gap-1 rounded-full border-2 px-2 ${tone}`}
      style={{ borderColor: INK_ON_BRIGHT }}
    >
      {icon}
      <Text className="text-[11px] font-black" style={{ color: INK_ON_BRIGHT }}>
        {children}
      </Text>
    </View>
  );
}
