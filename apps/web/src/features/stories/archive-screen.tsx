import type { notes } from "@tokuly/api";
import { toMillis } from "@tokuly/api";
import { monthOf, parseDay } from "@tokuly/core/format";
import { storyPosts } from "@tokuly/core/stories";
import { Eye, Images, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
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
import { useMe } from "#/stores/session";
import { storyCover, useArchivedStories, useStoryCalendar } from "./api";
import { StoryCover } from "./cover";
import { CreateStoryDialog } from "./create";
import { openStoryViewer } from "./viewer-store";

/**
 * The viewer's own stories, kept after their day is over: a calendar that
 * shows the picture of each day with stories, and the stories of the day
 * picked (or all of them, newest first).
 */
export function StoryArchiveScreen() {
  const { t, i18n } = useTranslation("stories");
  const me = useMe();
  const today = useAccountToday();
  const [month, setMonth] = useState(() => monthOf(today));
  const [date, setDate] = useState("");
  // Opened from the share page with what another app shared: the new story starts with it.
  const [creating, setCreating] = useState(() => hasShared("story"));
  const calendar = useStoryCalendar(month);
  const archive = useArchivedStories(date);
  const stories = archive.data?.pages.flatMap((page) => page.stories) ?? [];

  const days = new Map(calendar.data?.map((day) => [day.date, day]));
  const play = (story: notes.Story) =>
    me?.user &&
    openStoryViewer([{ user: me.user, posts: storyPosts(stories) }], { postId: story.id });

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
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3" data-testid="archived-stories">
            {stories.map((story) => (
              <li key={story.id}>
                <button
                  type="button"
                  onClick={() => play(story)}
                  className="pressable sticker relative block aspect-[3/4] w-full overflow-hidden rounded-card bg-surface-3 text-left text-white"
                  data-testid="archived-story"
                >
                  <StoryCover image={storyCover(story)} width={240} className="absolute inset-0" />
                  <span className="absolute inset-x-0 top-0 flex flex-wrap gap-1 p-2">
                    {!story.expired && (
                      <Chip className="border-2 border-ink bg-lime text-[11px] font-black text-[#17122b]">
                        {t("archive.live")}
                      </Chip>
                    )}
                    {story.highlighted && (
                      <Chip className="border-2 border-ink bg-sun text-[11px] font-black text-[#17122b]">
                        <Sparkles className="size-3" />
                        {t("archive.highlighted")}
                      </Chip>
                    )}
                  </span>
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2.5 pt-8 pb-2">
                    {story.title && (
                      <span className="line-clamp-2 text-sm font-black leading-snug">
                        {story.title}
                      </span>
                    )}
                    <span className="mt-0.5 flex items-center gap-2 text-xs font-bold text-white/85">
                      <span>
                        {new Date(toMillis(story.createdAt)).toLocaleDateString(i18n.language, {
                          month: "short",
                          day: "numeric",
                        })}
                      </span>
                      <span className="inline-flex items-center gap-0.5">
                        <Eye className="size-3.5" />
                        {story.viewCount}
                      </span>
                      {story.items.length > 1 && (
                        <span className="inline-flex items-center gap-0.5">
                          <Images className="size-3.5" />
                          {story.items.length}
                        </span>
                      )}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <LoadMore query={archive} />
        </>
      )}
      {creating && <CreateStoryDialog onClose={() => setCreating(false)} />}
    </Page>
  );
}
