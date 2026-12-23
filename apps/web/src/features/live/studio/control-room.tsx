import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { live } from "@tokuly/api";
import { lastStreamQuery, liveQueries } from "@tokuly/core/live";
import { Plus } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "#/components/ui/button";
import { LoadFailed } from "#/components/ui/load-failed";
import { EmptyState, FillPage } from "#/components/ui/page";
import { Scroller } from "#/components/ui/scroller";
import { PaneSpinner } from "#/components/ui/spinner";
import { Tabs } from "#/components/ui/tabs";
import { ChannelPicker } from "#/features/creator-studio/channel-picker";
import { useStudioChannel } from "#/features/creator-studio/channel-selection";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { useHideTabBar } from "#/stores/shell";
import { analyticsClient, liveKeys, pollClient, streamClient, useStream } from "../api";
import { LiveChat } from "../chat/chat-panel";
import { ViewerList } from "../chat/viewers";
import { ReceivedGifts } from "../gifts/history-screen";
import { formatCount, useNow } from "../parts";
import { clock } from "../player/live-player";
import { CreatePollDialog, PollCard } from "../polls";
import { useLiveRoom } from "../room";
import { ViewerChart } from "./analytics";
import { NoChannel, Section, Stat } from "./shared";
import { type NewStream, Stage } from "./stage";

const { StreamStatus } = live;

/** The stream ID in the address of a stream that is not made yet. */
const NEW_STREAM = "new";

type Pane = "stream" | "chat" | "viewers" | "polls" | "gifts";

/**
 * `/studio/live/new` and `/studio/live/<id>`: going live, and the control room of one stream of
 * the caller. One screen from before the stream exists to after it is over: it opens on the
 * camera's picture, and the stream is made when the person goes on air.
 */
export function ControlRoomScreen({ streamId }: { streamId: string }) {
  const { t } = useTranslation("live");
  const isNew = streamId === NEW_STREAM;
  const query = useStream(isNew ? "" : streamId);
  const studio = useStudioChannel();
  const channel = studio.channel?.summary;
  const last = useQuery({
    ...lastStreamQuery(streamClient, channel?.id ?? ""),
    enabled: isNew && channel !== undefined,
    // Another channel: the settings on the screen stay until its own are there.
    placeholderData: keepPreviousData,
  });
  useHideTabBar();
  // Another stream opens a room of its own; the one just made here goes on in this one, camera
  // and all.
  const [room, setRoom] = useState({ of: streamId, key: 0, made: "" });
  if (room.of !== streamId)
    setRoom({ of: streamId, key: room.made === streamId ? room.key : room.key + 1, made: "" });

  // The header keeps its place while the stream is read, and when it is not the viewer's.
  const instead = (children: ReactNode) => (
    <FillPage width="full" back="/studio/live" title={t("studio.title")}>
      <div className="grid min-h-0 flex-1 place-items-center">{children}</div>
    </FillPage>
  );
  if (isNew) {
    if (studio.query.isPending) return instead(<PaneSpinner />);
    if (studio.query.isLoadingError)
      return instead(
        <LoadFailed error={studio.query.error} retry={() => void studio.query.refetch()} />,
      );
    if (!channel) return instead(<NoChannel resumeCreation />);
    if (last.isPending) return instead(<PaneSpinner />);
    if (last.isLoadingError)
      return instead(
        <LoadFailed error={last.error} retry={() => void last.refetch()} namespace="live" />,
      );
  } else {
    if (query.isPending) return instead(<PaneSpinner />);
    if (query.isLoadingError)
      return instead(
        <LoadFailed error={query.error} retry={() => void query.refetch()} namespace="live" />,
      );
    if (!query.data?.viewer?.isOwner)
      return instead(
        <EmptyState
          emoji="🎛️"
          title={t("studio.notYours")}
          action={
            <Link
              to="/studio/live"
              className="pressable sticker inline-flex h-11 items-center rounded-full bg-brand px-5 font-bold text-on-brand"
            >
              {t("studio.backToStudio")}
            </Link>
          }
        />,
      );
  }
  return (
    <ControlRoom
      key={room.key}
      stream={isNew ? undefined : (query.data ?? undefined)}
      fresh={{
        channel,
        last: last.data ?? null,
        ready: !last.isPlaceholderData,
        channels: (
          <ChannelPicker className="mb-4" channels={studio.channels} selectedId={channel?.id} />
        ),
      }}
      onMade={(shortId) => setRoom((current) => ({ ...current, made: shortId }))}
    />
  );
}

function ControlRoom({
  stream,
  fresh,
  onMade,
}: {
  stream: live.Stream | undefined;
  fresh: NewStream;
  onMade(shortId: string): void;
}) {
  const { t } = useTranslation("live");
  const status = stream?.summary?.status;
  const [pane, setPane] = useState<Pane>("stream");
  const panes: { value: Pane; label: string }[] = [
    { value: "stream", label: t("control.panes.stream") },
    { value: "chat", label: t("control.panes.chat") },
    { value: "viewers", label: t("control.panes.viewers") },
    { value: "polls", label: t("control.panes.polls") },
    { value: "gifts", label: t("control.panes.gifts") },
  ];
  // Wide screens keep the broadcast and the chat side by side; the other panes share the right column.
  const side: Pane = pane === "stream" ? "chat" : pane;
  return (
    <div className="flex h-full flex-col" data-testid="control-room" data-status={status}>
      {stream && <Room stream={stream} />}
      <Stage
        stream={stream}
        fresh={fresh}
        onMade={onMade}
        tabs={
          <div className="shrink-0 border-b-2 border-line px-3 py-2 md:hidden">
            <Tabs<Pane> items={panes} value={pane} onChange={setPane} />
          </div>
        }
        stageShown={pane === "stream"}
        below={
          stream && status === StreamStatus.LIVE ? (
            <Health streamId={stream.summary?.id ?? ""} />
          ) : null
        }
        side={
          <div
            className={cn(
              "min-h-0 min-w-0 flex-1 flex-col md:flex md:w-[24rem] md:flex-none md:border-l-2 md:border-line",
              pane === "stream" ? "hidden" : "flex",
            )}
          >
            <div className="hidden shrink-0 border-b-2 border-line px-3 py-2 md:block">
              <Tabs<Pane>
                items={panes.filter((item) => item.value !== "stream")}
                value={side}
                onChange={setPane}
              />
            </div>
            <div className="min-h-0 flex-1">
              {stream ? (
                <SidePane pane={side} stream={stream} />
              ) : (
                <EmptyState emoji="📡" title={t("stage.notYet")} />
              )}
            </div>
          </div>
        }
      />
    </div>
  );
}

/** Keeps the open stream current. */
function Room({ stream }: { stream: live.Stream }) {
  useLiveRoom(stream);
  return null;
}

/** The chat, the viewers, the polls or the gifts of the stream. */
function SidePane({ pane, stream }: { pane: Pane; stream: live.Stream }) {
  const { t } = useTranslation("live");
  if (pane === "chat") return <LiveChat stream={stream} header={false} className="h-full" />;
  return (
    <Scroller name="pane" view={pane} className="p-4">
      {pane === "viewers" ? (
        stream.summary?.status === StreamStatus.ENDED ? (
          <EmptyState emoji="👀" title={t("viewersList.endedTitle")} />
        ) : (
          <ViewerList stream={stream} />
        )
      ) : pane === "polls" ? (
        <PollsPane stream={stream} />
      ) : (
        <>
          {stream.studio?.giftsAgeRestricted && (
            <p className="pb-3 text-sm font-bold text-ink-soft">🎁 {t("gift.ageRestricted")}</p>
          )}
          <ReceivedGifts
            channelId={stream.summary?.channel?.id ?? ""}
            streamId={stream.summary?.id ?? ""}
          />
        </>
      )}
    </Scroller>
  );
}

/** The dashboard of a stream that is on air: how many watch, how busy the chat is, what came in. */
function Health({ streamId }: { streamId: string }) {
  const { t, i18n } = useTranslation("live");
  const query = useQuery({
    queryKey: liveKeys.realtimeStats(streamId),
    queryFn: async () => (await analyticsClient().getRealtimeStats({ streamId })).stats ?? null,
    refetchInterval: 5000,
  });
  const stats = query.data;
  const now = useNow();
  if (!stats) return null;
  const count = (value: bigint) => formatCount(value, i18n.language);
  // Between two answers the uptime keeps counting on its own.
  const uptime = Number(stats.uptimeSeconds) + Math.floor((now - query.dataUpdatedAt) / 1000);
  return (
    <Section title={t("health.title")}>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" data-testid="health">
        <Stat label={t("health.viewers")} value={count(stats.viewers)} testId="health-viewers" />
        <Stat label={t("health.peak")} value={count(stats.peakViewers)} />
        <Stat
          label={t("health.uptime")}
          value={stats.status === StreamStatus.LIVE ? clock(uptime) : "–"}
        />
        <Stat label={t("health.likes")} value={count(stats.likeCount)} />
        <Stat label={t("health.chat")} value={count(stats.chatMessageCount)} />
        <Stat label={t("health.chatRate")} value={count(stats.chatMessagesPerMinute)} />
        <Stat label={t("health.gifts")} value={count(stats.giftCoins)} />
        <Stat label={t("health.subscribers")} value={count(stats.newSubscribers)} />
      </div>
      {stats.viewerSamples.length > 1 && (
        <ViewerChart samples={stats.viewerSamples} label={t("health.chart")} />
      )}
    </Section>
  );
}

/** The polls of a stream: the open one, a way to start the next, and the ones before. */
function PollsPane({ stream }: { stream: live.Stream }) {
  const { t } = useTranslation("live");
  const streamId = stream.summary?.id ?? "";
  const [creating, setCreating] = useState(false);
  const query = useQuery(liveQueries.polls(pollClient, streamId));
  const open = stream.activePoll && !stream.activePoll.endedAt ? stream.activePoll : undefined;
  const past = (query.data ?? []).filter((poll) => poll.id !== open?.id);
  const writable = stream.summary?.status !== StreamStatus.ENDED;
  return (
    <div className="flex flex-col gap-3">
      {writable && !open && (
        <Button icon={<Plus className="size-4" />} onClick={() => setCreating(true)}>
          {t("poll.create")}
        </Button>
      )}
      {open && <PollCard poll={open} canVote={false} canManage />}
      {past.length > 0 && (
        <h3 className="mt-2 text-sm font-black text-ink-soft">{t("poll.past")}</h3>
      )}
      {past.map((poll) => (
        <PollCard key={poll.id} poll={poll} canVote={false} canManage={false} />
      ))}
      {query.isLoadingError && (
        <LoadFailed error={query.error} retry={() => void query.refetch()} namespace="live" />
      )}
      {!open && past.length === 0 && query.isSuccess && (
        <EmptyState emoji="📊" title={t("poll.emptyTitle")} body={t("poll.emptyBody")} />
      )}
      <CreatePollDialog streamId={streamId} open={creating} onOpenChange={setCreating} />
    </div>
  );
}
