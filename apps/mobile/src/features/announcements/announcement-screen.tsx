import { router } from "expo-router";
import { ChevronLeft } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { EmptyState, NotRead, notRead, Page, Skeleton } from "#/components/page";
import { useTheme } from "#/lib/theme";
import { NS, useAnnouncement } from "./data";
import { Markdown } from "./markdown";
import { AnnouncementLabels, AnnouncementPicture } from "./parts";

/** Back to the update log: the list under this screen when it is there, a new one otherwise (a link opened the announcement). */
const toList = () => (router.canGoBack() ? router.back() : router.replace("/announcements"));

/** `/announcements/<id>`: one announcement in full, as on the web. */
export function AnnouncementScreen({ announcementId }: { announcementId: string }) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const detail = useAnnouncement(i18n.language, announcementId);
  const announcement = detail.data?.announcement;

  if (detail.isPending)
    return (
      <Page testID="announcement-loading">
        <Skeleton className="h-48 w-full rounded-card" />
        <Skeleton className="h-72 w-full rounded-card" />
      </Page>
    );
  if (notRead(detail))
    return (
      <Page testID="announcement-failed">
        <NotRead query={detail} />
      </Page>
    );
  if (!announcement)
    return (
      <Page testID="announcement-gone" refresh={() => detail.refetch()}>
        <EmptyState
          emoji="🧭"
          title={t("errors:ANNOUNCEMENT_NOT_FOUND")}
          action={
            <Button testID="announcement-back" onPress={() => router.replace("/announcements")}>
              {t("backToList")}
            </Button>
          }
        />
      </Page>
    );

  return (
    <Page testID="announcement" refresh={() => detail.refetch()}>
      <Card className="overflow-hidden">
        <AnnouncementPicture image={announcement.image} />
        <View className="p-5">
          <AnnouncementLabels announcement={announcement} />
          <Text selectable className="mt-3 text-2xl leading-snug font-black text-ink">
            {announcement.title}
          </Text>
          <View className="mt-3">
            <Markdown testID="announcement-body" source={announcement.body} />
          </View>
          <Pressable
            testID="announcement-to-list"
            accessibilityRole="link"
            onPress={toList}
            className="mt-6 flex-row items-center gap-1 self-start py-1"
          >
            <ChevronLeft size={16} color={colors.brand} />
            <Text className="text-sm font-bold text-brand">{t("backToList")}</Text>
          </Pressable>
        </View>
      </Card>
    </Page>
  );
}
