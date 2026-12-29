import type { engagement } from "@tokuly/api";
import { SUBJECT_TYPE_EMOJI, subjectTypeKey } from "@tokuly/core/engagement";
import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Row } from "#/components/page";
import { openPath } from "#/features/history/open";
import { mediaUrl } from "#/lib/config";

/**
 * One saved (or reacted-to) subject, as the web's generic card: its picture
 * or the emoji of its type, the type, the title, and a way to it. A subject
 * that is gone says so.
 */
export function SubjectCard({ preview }: { preview: engagement.SubjectPreview }) {
  const { t } = useTranslation("engagement");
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
    <Row
      card
      onPress={preview.path ? () => openPath(preview.path) : undefined}
      leads={Boolean(preview.path)}
      leading={
        image ? (
          <Image
            source={image}
            style={{ width: 64, height: 64, borderRadius: 16 }}
            contentFit="cover"
          />
        ) : (
          <View className="size-16 items-center justify-center rounded-2xl bg-surface-2">
            <Text className="text-3xl">{preview.emoji || SUBJECT_TYPE_EMOJI[key]}</Text>
          </View>
        )
      }
      title={preview.title || t("subjects.untitled")}
      twoLines
      note={t(`subjects.${key}`)}
    />
  );
}
