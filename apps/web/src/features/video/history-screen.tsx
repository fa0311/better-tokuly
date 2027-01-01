import {
  type InfiniteData,
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { toDate, video } from "@tokuly/api";
import { dayHeading, groupByDay } from "@tokuly/core/format";
import { HISTORY_PAUSED } from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { History, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Page } from "#/components/ui/page";
import { SteadyText } from "#/components/ui/steady-text";
import { SwitchRow } from "#/components/ui/switch";
import { Nothing } from "#/features/create/nothing";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { nextCursor, playbackClient, videoKeys } from "./api";
import { VideoCard, VideoCardSkeleton } from "./video-card";

type HistoryPages = InfiniteData<video.ListWatchHistoryResponse>;

/** `/watch/history`: what the viewer watched, day by day; entries can be removed, everything cleared, recording paused. */
export function HistoryScreen() {
  const { t, i18n } = useTranslation("video");
  const queryClient = useQueryClient();
  const [clearing, setClearing] = useState(false);
  const history = useInfiniteQuery({
    queryKey: videoKeys.history,
    queryFn: ({ pageParam }) =>
      playbackClient().listWatchHistory({ page: { limit: 30, cursor: pageParam } }),
    initialPageParam: "",
    getNextPageParam: nextCursor,
  });
  const paused = history.data?.pages[0]?.paused ?? false;
  const setPages = (
    change: (page: video.ListWatchHistoryResponse) => video.ListWatchHistoryResponse,
  ) =>
    queryClient.setQueryData<HistoryPages>(videoKeys.history, (data) =>
      data ? { ...data, pages: data.pages.map(change) } : data,
    );
  const onError = (error: unknown) => {
    toast.error(errorMessage(error, { namespace: "video" }));
    void queryClient.invalidateQueries({ queryKey: videoKeys.history });
  };

  const remove = useMutation({
    mutationFn: (videoId: string) => playbackClient().removeWatchHistoryItem({ videoId }),
    onMutate: (videoId) =>
      setPages((page) => ({
        ...page,
        items: page.items.filter((item) => item.video?.id !== videoId),
      })),
    onSuccess: () => say(VIDEO_ANSWERS, "history.removed"),
    onError,
  });
  const clear = useMutation({
    mutationFn: () => playbackClient().clearWatchHistory({}),
    onSuccess: () => {
      setPages((page) => ({ ...page, items: [], page: undefined }));
      // Resume positions went with it: cards elsewhere lose their progress bars.
      void queryClient.invalidateQueries({ queryKey: videoKeys.feeds });
      say(VIDEO_ANSWERS, "history.cleared");
    },
    onError: (error) => {
      onError(error);
    },
  });
  const pause = useMutation({
    mutationFn: (next: boolean) => playbackClient().setWatchHistoryPaused({ paused: next }),
    onMutate: (next) => setPages((page) => ({ ...page, paused: next })),
    onSuccess: ({ paused: now }) =>
      say(VIDEO_ANSWERS, now ? "history.pausedToast" : "history.resumedToast"),
    onError,
  });

  const items = history.data?.pages.flatMap((page) => page.items) ?? [];
  // Entries arrive newest first; a new heading starts whenever the day changes.
  const days = groupByDay(items, (item) => toDate(item.lastWatchedAt));
  const words = { today: t("history.today"), yesterday: t("history.yesterday") };

  return (
    <Page
      title={t("history.title")}
      back="/watch"
      actions={
        items.length > 0 && (
          <Button
            size="sm"
            variant="ghost"
            className="text-danger"
            icon={<Trash2 className="size-4" />}
            onClick={() => setClearing(true)}
          >
            {t("history.clear")}
          </Button>
        )
      }
    >
      <div className="sticker rounded-card bg-surface p-2">
        <SwitchRow
          label={t("history.pause")}
          hint={
            // One is a line longer: the list under it stays where it is.
            <SteadyText others={[t("history.pausedHint"), t("history.pauseHint")]}>
              {paused ? t("history.pausedHint") : t("history.pauseHint")}
            </SteadyText>
          }
          checked={paused}
          disabled={history.isPending}
          onChange={(next) => pause.mutate(next)}
        />
      </div>

      <div className="mt-5">
        {notRead(history) ? (
          <NotRead
            query={history}
            namespace="video"
            loading={
              <div className="flex flex-col gap-3">
                {[0, 1, 2, 3].map((row) => (
                  <VideoCardSkeleton key={row} layout="row" />
                ))}
              </div>
            }
          />
        ) : items.length === 0 ? (
          paused ? (
            <EmptyState
              emoji={HISTORY_PAUSED.emoji}
              title={t(HISTORY_PAUSED.title)}
              body={t(HISTORY_PAUSED.body)}
            />
          ) : (
            <Nothing of="watchHistory" />
          )
        ) : (
          <div className="flex flex-col gap-3">
            {/* One list, its headings in it: past a day's last video comes the next day's first. */}
            <ol className="flex flex-col gap-3">
              {days.map((day) =>
                day.items.map(
                  ({ video: summary }, index) =>
                    summary && (
                      <li key={summary.id} className="flex flex-col gap-3">
                        {index === 0 && day.date && (
                          <Heading level={4} icon={<History />} className="px-1 pt-2">
                            {dayHeading(day.date, i18n.language, words)}
                          </Heading>
                        )}
                        <VideoCard
                          video={summary}
                          layout="row"
                          source={video.TrafficSource.HISTORY}
                          actions={[
                            {
                              label: t("history.remove"),
                              icon: <X />,
                              onSelect: () => remove.mutate(summary.id),
                            },
                          ]}
                        />
                      </li>
                    ),
                ),
              )}
            </ol>
            <LoadMore query={history} showEnd={items.length > 20} />
          </div>
        )}
      </div>

      <ConfirmDialog
        open={clearing}
        onOpenChange={setClearing}
        title={t("history.confirmClear")}
        description={t("history.confirmClearBody")}
        confirmLabel={t("history.clear")}
        danger
        send={() => clear.mutateAsync()}
      />
    </Page>
  );
}
