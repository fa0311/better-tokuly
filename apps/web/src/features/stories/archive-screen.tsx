import { monthOf, parseDay } from "@tokuly/core/format";
import { X } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { LoadMore } from "#/components/ui/load-more";
import { MonthGrid } from "#/components/ui/month-grid";
import { NewButton } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Page, Skeleton } from "#/components/ui/page";
import { Nothing } from "#/features/create/nothing";
import { useAccountToday } from "#/lib/account-time";
import { pictureUrl } from "#/lib/picture";
import { hasShared } from "#/lib/shared-in";
import { useTranslation } from "#/lib/use-translation";
import { useArchivedStories, useStoryCalendar } from "./api";
import { ArchivedStories } from "./archived";
import { CreateStoryDialog } from "./create";

/**
 * The viewer's own stories, kept after their day is over: a calendar that
 * shows the picture of each day with stories, and the stories of the day
 * picked (or all of them, newest first).
 */
export function StoryArchiveScreen() {
  const { t, i18n } = useTranslation("stories");
  const today = useAccountToday();
  const [month, setMonth] = useState(() => monthOf(today));
  const [date, setDate] = useState("");
  // Opened from the share page with what another app shared: the new story starts with it.
  const [creating, setCreating] = useState(() => hasShared("story"));
  const calendar = useStoryCalendar(month);
  const archive = useArchivedStories(date);
  const stories = archive.data?.pages.flatMap((page) => page.stories) ?? [];

  const days = new Map(calendar.data?.map((day) => [day.date, day]));

  return (
    <Page
      title={t("archive.title")}
      back="/me"
      actions={<NewButton onClick={() => setCreating(true)}>{t("archive.add")}</NewButton>}
    >
      <section className="sticker rounded-card bg-surface p-4" aria-label={t("archive.calendar")}>
        <MonthGrid
          month={month}
          onMonthChange={(next) => {
            setMonth(next);
            setDate("");
          }}
          today={today}
          lastMonth={monthOf(today)}
          testId="story-calendar"
          day={(key) => {
            const day = days.get(key);
            if (!day) return undefined;
            return {
              label: t("archive.day", {
                date: parseDay(key)!.toLocaleDateString(i18n.language, {
                  month: "long",
                  day: "numeric",
                }),
                count: day.storyCount,
              }),
              onPick: () => setDate(date === key ? "" : key),
              chosen: date === key,
              active: true,
              picture: pictureUrl(day.cover, 56),
              color: day.cover?.dominantColor,
              corner: day.storyCount > 1 && (
                <span className="rounded-full bg-pink px-1 text-[10px] leading-4 text-white">
                  {day.storyCount}
                </span>
              ),
            };
          }}
        />
      </section>

      <div className="mt-5 mb-2.5 flex items-center gap-2">
        <h2 className="flex-1 text-lg font-black">
          {date
            ? new Date(`${date}T00:00:00`).toLocaleDateString(i18n.language, {
                month: "long",
                day: "numeric",
                weekday: "short",
              })
            : t("archive.all")}
        </h2>
        {date && (
          <Button
            variant="ghost"
            size="sm"
            icon={<X className="size-4" />}
            onClick={() => setDate("")}
          >
            {t("archive.showAll")}
          </Button>
        )}
      </div>

      {notRead(archive) ? (
        <NotRead
          query={archive}
          namespace="stories"
          loading={
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Skeleton className="aspect-[3/4]" />
              <Skeleton className="aspect-[3/4]" />
              <Skeleton className="aspect-[3/4]" />
            </div>
          }
        />
      ) : stories.length === 0 ? (
        <Nothing of="stories" />
      ) : (
        <>
          <ArchivedStories stories={stories} />
          <LoadMore query={archive} />
        </>
      )}
      {creating && <CreateStoryDialog onClose={() => setCreating(false)} />}
    </Page>
  );
}
