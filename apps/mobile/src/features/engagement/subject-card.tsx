import { common, type engagement } from "@tokuly/api";
import { Image } from "expo-image";
import { ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { openPath } from "#/features/history/open";
import { mediaUrl } from "#/lib/config";
import { useTheme } from "#/lib/theme";

const TYPE_KEYS: Partial<Record<common.SubjectType, string>> = {
  [common.SubjectType.USER]: "user",
  [common.SubjectType.CHANNEL]: "channel",
  [common.SubjectType.NOTE]: "note",
  [common.SubjectType.STORY]: "story",
  [common.SubjectType.VIDEO]: "video",
  [common.SubjectType.SHORT]: "short",
  [common.SubjectType.LIVE_STREAM]: "live",
  [common.SubjectType.CLIP]: "clip",
  [common.SubjectType.PLAYLIST]: "playlist",
  [common.SubjectType.COMMENT]: "comment",
  [common.SubjectType.STAMP_PACK]: "stampPack",
  [common.SubjectType.STAMP]: "stamp",
  [common.SubjectType.PLACE]: "place",
  [common.SubjectType.NEWS_ARTICLE]: "news",
  [common.SubjectType.REMOTE_ACCOUNT]: "user",
};

const TYPE_EMOJI: Record<string, string> = {
  user: "🧑",
  channel: "📺",
  note: "📝",
  story: "📸",
  video: "🎬",
  short: "⚡",
  live: "🔴",
  clip: "✂️",
  playlist: "🎶",
  comment: "💬",
  stampPack: "🧸",
  stamp: "🧸",
  place: "📍",
  news: "📰",
  other: "✨",
};

/** Name of a subject type in `mobile:myReports.subjects`, with a catch-all. */
export const subjectTypeKey = (type: common.SubjectType | undefined): string =>
  (type !== undefined && TYPE_KEYS[type]) || "other";

/**
 * One saved (or reacted-to) subject, as the web's generic card: its picture
 * or the emoji of its type, the type, the title, and a way to it. A subject
 * that is gone says so.
 */
export function SubjectCard({ preview }: { preview: engagement.SubjectPreview }) {
  const { t } = useTranslation("mobile");
  const { colors } = useTheme();
  const key = subjectTypeKey(preview.subject?.type);
  if (!preview.available)
    return (
      <View className="flex-row items-center gap-3 rounded-card border-2 border-dashed border-line px-4 py-5">
        <Text className="text-2xl">🫥</Text>
        <View className="min-w-0">
          <Text className="font-bold text-ink-soft">{t("bookmarks.unavailable")}</Text>
          <Text className="text-sm text-ink-faint">{t(`myReports.subjects.${key}`)}</Text>
        </View>
      </View>
    );
  const image = mediaUrl(preview.imageUrl);
  return (
    <Pressable
      accessibilityRole={preview.path ? "link" : undefined}
      disabled={!preview.path}
      onPress={() => openPath(preview.path)}
      className="flex-row items-center gap-3 rounded-card border-2 border-line bg-surface p-3 active:bg-surface-2"
    >
      {image ? (
        <Image
          source={image}
          style={{ width: 64, height: 64, borderRadius: 16 }}
          contentFit="cover"
        />
      ) : (
        <View className="size-16 items-center justify-center rounded-2xl bg-surface-2">
          <Text className="text-3xl">{TYPE_EMOJI[key]}</Text>
        </View>
      )}
      <View className="min-w-0 flex-1">
        <Text className="text-xs font-black text-brand">{t(`myReports.subjects.${key}`)}</Text>
        <Text numberOfLines={2} className="font-bold text-ink">
          {preview.title || t("myReports.subjects.untitled")}
        </Text>
      </View>
      {preview.path ? <ChevronRight size={20} color={colors["ink-faint"]} /> : null}
    </Pressable>
  );
}
