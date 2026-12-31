import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { buttonLook } from "#/components/ui/button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { useTranslation } from "#/lib/use-translation";
import { announcementClient } from "./api";
import { AnnouncementArticle } from "./article";

/** `/announcements/:announcementId`: one announcement in full. */
export function AnnouncementScreen({ announcementId }: { announcementId: string }) {
  const { t, i18n } = useTranslation("announcements");
  const detail = useQuery({
    queryKey: ["admin", "announcements", "published", i18n.language, "detail", announcementId],
    queryFn: () =>
      announcementClient().getAnnouncement({ id: announcementId, locale: i18n.language }),
  });
  const announcement = detail.data?.announcement;

  return (
    <Page title={t("title")} back="/announcements">
      {notRead(detail) || !announcement ? (
        <NotRead
          query={detail}
          loading={
            <div className="flex flex-col gap-4" aria-busy>
              <Skeleton className="h-48" />
              <Skeleton className="h-72" />
            </div>
          }
          gone={
            <Link to="/announcements" className={buttonLook()}>
              {t("backToList")}
            </Link>
          }
        />
      ) : (
        <AnnouncementArticle announcement={announcement} />
      )}
    </Page>
  );
}
