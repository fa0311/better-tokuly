import { admin, type common, type Timestamp, toMillis } from "@tokuly/api";
import { formatterLocale } from "@tokuly/i18n/language";
import { Image } from "expo-image";
import { router } from "expo-router";
import {
  CalendarDays,
  type LucideIcon,
  Megaphone,
  PartyPopper,
  Pin,
  Sparkles,
  Wrench,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Card } from "#/components/card";
import { mediaUrl } from "#/lib/config";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { categoryKey, NS } from "./data";

/** What each category looks like: its sticker colour, the ink on it and its icon (as on the web). */
const CATEGORY_STYLE: Record<number, { tint: string; ink: string; Icon: LucideIcon }> = {
  [admin.AnnouncementCategory.UPDATE]: { tint: "bg-lime", ink: INK_ON_BRIGHT, Icon: Sparkles },
  [admin.AnnouncementCategory.MAINTENANCE]: { tint: "bg-sun", ink: INK_ON_BRIGHT, Icon: Wrench },
  [admin.AnnouncementCategory.EVENT]: { tint: "bg-pink", ink: "#ffffff", Icon: PartyPopper },
  [admin.AnnouncementCategory.IMPORTANT]: {
    tint: "bg-coral",
    ink: INK_ON_BRIGHT,
    Icon: Megaphone,
  },
};

const BADGE = "h-7 flex-row items-center gap-1 rounded-full border-2 border-ink px-2.5";

/** The category of an announcement as a little sticker. */
export function CategoryBadge({ category }: { category: admin.AnnouncementCategory }) {
  const { t } = useTranslation(NS);
  const style = CATEGORY_STYLE[category] ?? CATEGORY_STYLE[admin.AnnouncementCategory.UPDATE];
  if (!style) return null;
  const { tint, ink, Icon } = style;
  return (
    <View className={`${BADGE} ${tint}`}>
      <Icon size={14} color={ink} />
      <Text className="text-xs font-black" style={{ color: ink }}>
        {t(categoryKey(category))}
      </Text>
    </View>
  );
}

export function PinnedBadge() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  return (
    <View className={`${BADGE} bg-brand`}>
      <Pin size={14} color={colors["on-brand"]} />
      <Text className="text-xs font-black text-on-brand">{t("pinned")}</Text>
    </View>
  );
}

/** The day an announcement was published, in the reader's language. */
export function PublishedDate({ at }: { at: Timestamp | undefined }) {
  const { i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const millis = toMillis(at);
  if (!millis) return null;
  return (
    <View className="flex-row items-center gap-1">
      <CalendarDays size={14} color={colors["ink-soft"]} />
      <Text className="text-xs font-bold text-ink-soft">
        {new Intl.DateTimeFormat(formatterLocale(i18n.language, Intl.DateTimeFormat), {
          year: "numeric",
          month: "short",
          day: "numeric",
        }).format(new Date(millis))}
      </Text>
    </View>
  );
}

/** Smallest stored rendition that still covers `points` on a 3x screen. */
export function imageUrl(image: common.Image | undefined, points: number): string | undefined {
  if (!image?.url) return undefined;
  const fitting = image.variants
    .filter((variant) => variant.size >= points * 3)
    .sort((a, b) => a.size - b.size)[0];
  return mediaUrl(fitting?.url ?? image.url);
}

/** The header picture of a card or an article, on its dominant colour while it loads. */
export function AnnouncementPicture({ image }: { image: common.Image | undefined }) {
  const url = imageUrl(image, 400);
  if (!url) return null;
  return (
    <View
      className="w-full border-b-2 border-ink bg-surface-3"
      style={{ aspectRatio: 16 / 7, backgroundColor: image?.dominantColor || undefined }}
    >
      <Image source={{ uri: url }} style={{ flex: 1 }} contentFit="cover" accessible={false} />
    </View>
  );
}

/** The labels over a title: pinned, the category, the day. */
export function AnnouncementLabels({ announcement }: { announcement: admin.Announcement }) {
  return (
    <View className="flex-row flex-wrap items-center gap-2">
      {announcement.pinned && <PinnedBadge />}
      <CategoryBadge category={announcement.category} />
      <PublishedDate at={announcement.publishedAt} />
    </View>
  );
}

/** An announcement as a card of the update log's list: the whole card opens it. */
export function AnnouncementCard({ announcement }: { announcement: admin.Announcement }) {
  return (
    <Pressable
      testID={`announcement-${announcement.id}`}
      accessibilityRole="link"
      accessibilityLabel={announcement.title}
      onPress={() =>
        router.push({
          pathname: "/announcements/[announcementId]",
          params: { announcementId: announcement.id },
        })
      }
      className="active:opacity-80"
    >
      <Card className="overflow-hidden" tone={announcement.pinned ? "brandSoft" : "surface"}>
        <AnnouncementPicture image={announcement.image} />
        <View className="gap-2 p-4">
          <AnnouncementLabels announcement={announcement} />
          <Text className="text-lg leading-snug font-black text-ink">{announcement.title}</Text>
          {announcement.summary ? (
            <Text numberOfLines={3} className="text-sm leading-relaxed text-ink-soft">
              {announcement.summary}
            </Text>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
}
