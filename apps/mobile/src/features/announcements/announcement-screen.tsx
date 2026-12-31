import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { NotRead, Page, Skeleton } from "#/components/page";
import { NS, useAnnouncement } from "./data";
import { Markdown } from "./markdown";
import { AnnouncementLabels, AnnouncementPicture } from "./parts";

/** `/announcements/<id>`: one announcement in full, as on the web. */
export function AnnouncementScreen({ announcementId }: { announcementId: string }) {
  const { t, i18n } = useTranslation(NS);
  const detail = useAnnouncement(i18n.language, announcementId);
  const announcement = detail.data?.announcement;

  const onward = (
    <Button testID="announcement-back" onPress={() => router.replace("/announcements")}>
      {t("backToList")}
    </Button>
  );
  if (!announcement)
    return (
      <Page testID="announcement-unread" refresh={() => detail.refetch()}>
        <NotRead
          query={detail}
          loading={
            <>
              <Skeleton className="h-48 w-full rounded-card" />
              <Skeleton className="h-72 w-full rounded-card" />
            </>
          }
          gone={onward}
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
        </View>
      </Card>
    </Page>
  );
}
