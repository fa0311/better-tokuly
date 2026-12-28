import type { engagement } from "@tokuly/api";
import { SUBJECT_TYPE_EMOJI, subjectTypeKey } from "@tokuly/core/engagement";
import { Image } from "expo-image";
import { ChevronRight } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { openPath } from "#/features/history/open";
import { mediaUrl } from "#/lib/config";
import { useTheme } from "#/lib/theme";

/**
 * One saved (or reacted-to) subject, as the web's generic card: its picture
 * or the emoji of its type, the type, the title, and a way to it. A subject
 * that is gone says so.
 */
export function SubjectCard({ preview }: { preview: engagement.SubjectPreview }) {
  const { t } = useTranslation("engagement");
  const { colors } = useTheme();
  const key = subjectTypeKey(preview.subject?.type);
  if (!preview.available)
    return (
      <View className="flex-row items-center gap-3 rounded-card border-2 border-dashed border-line px-4 py-5">
        <Text className="text-2xl">🫥</Text>
        <View className="min-w-0">
          <Text className="font-bold text-ink-soft">{t("subjects.unavailable")}</Text>
          <Text className="text-sm text-ink-faint">{t(`subjects.${key}`)}</Text>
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
          <Text className="text-3xl">{preview.emoji || SUBJECT_TYPE_EMOJI[key]}</Text>
        </View>
      )}
      <View className="min-w-0 flex-1">
        <Text className="text-xs font-black text-brand">{t(`subjects.${key}`)}</Text>
        <Text numberOfLines={2} className="font-bold text-ink">
          {preview.title || t("subjects.untitled")}
        </Text>
      </View>
      {preview.path ? <ChevronRight size={20} color={colors["ink-faint"]} /> : null}
    </Pressable>
  );
}
