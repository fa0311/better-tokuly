import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { live } from "@tokuly/api";
import { ARCHIVE_NOTES, addChatMessages, archiveState, liveQueries } from "@tokuly/core/live";
import { Film, Hourglass, Scissors, TriangleAlert } from "lucide-react";
import { type ReactNode, type RefObject, useEffect, useRef, useState } from "react";
import { BelowPlayer } from "#/components/below-player";
import { EmptyState } from "#/components/ui/page";
import { type PlayerHandle, playbackAgain, VideoPlayer } from "#/features/video";
import { cn } from "#/lib/cn";
import { useHeadOfPage, useRoomUnderHead } from "#/lib/under-bar";
import { useTranslation } from "#/lib/use-translation";
import { chatClient, useGiftTiers, videoClient } from "./api";
import { ChatHeader } from "./chat/chat-header";
import { ChatList } from "./chat/chat-list";
import { isOpenVisibility } from "./labels";

/** The archive video of a stream as the caller may see it; `null` when it is gone or not theirs to watch. */
export function useArchiveVideo(videoId: string) {
  return useQuery(liveQueries.archive(videoClient, videoId));
}

/** The chat of an ended stream is fetched in windows of this length as playback moves through it. */
const WINDOW_MS = 5 * 60_000;

/**
 * Chat replay: the lines of the stream's chat appear as the archive reaches
 * the moment they were written, and disappear again when it is rewound.
 */
export function ChatReplay({
  streamId,
  player,
  className,
  notices = [],
}: {
  streamId: string;
  player: RefObject<PlayerHandle | null>;
  className?: string;
  /** What the page has to say over the lines; what is not there is false. */
  notices?: ReactNode[];
}) {
  const { t } = useTranslation("live");
  const tiers = useGiftTiers().data?.tiers ?? [];
  const [positionMs, setPositionMs] = useState(0);
  const [loaded, setLoaded] = useState<live.ChatMessage[]>([]);
  /** Windows already asked for, by their index. */
  const fetched = useRef(new Set<number>());

  useEffect(() => {
    const timer = setInterval(() => {
      const seconds = player.current?.currentTime() ?? 0;
      setPositionMs(Math.floor(seconds * 1000));
    }, 500);
    return () => clearInterval(timer);
  }, [player]);

  const windowIndex = Math.floor(positionMs / WINDOW_MS);
  useEffect(() => {
    let cancelled = false;
    // The window being played and the one after it, so lines are there before they are due.
    for (const index of [windowIndex, windowIndex + 1]) {
      if (fetched.current.has(index)) continue;
      fetched.current.add(index);
      const load = async (fromOffsetMs: number) => {
        const response = await chatClient().listChatReplay({
          streamId,
          fromOffsetMs: BigInt(fromOffsetMs),
          toOffsetMs: BigInt((index + 1) * WINDOW_MS),
        });
        if (cancelled) return;
        setLoaded((current) => addChatMessages(current, response.messages, 5000));
        const last = response.messages.at(-1);
        // A busy stretch comes in several answers.
        if (response.truncated && last && Number(last.offsetMs) + 1 < (index + 1) * WINDOW_MS)
          await load(Number(last.offsetMs) + 1);
      };
      load(index * WINDOW_MS).catch(() => fetched.current.delete(index));
    }
    return () => {
      cancelled = true;
    };
  }, [streamId, windowIndex]);

  const head = useHeadOfPage<HTMLDivElement>();
  const under = useRoomUnderHead();
  const over = notices.filter(Boolean);
  const shown = loaded.filter((message) => Number(message.offsetMs) <= positionMs).slice(-300);
  return (
    <section
      className={cn("flex min-h-0 flex-col bg-surface", className)}
      aria-label={t("replay.title")}
      data-testid="chat-replay"
    >
      <div ref={head} className="shrink-0">
        <ChatHeader title={t("replay.title")} />
      </div>
      {over.length > 0 && <BelowPlayer room={under}>{over}</BelowPlayer>}
      <ChatList
        className="flex-1"
        room={over.length > 0 ? 0 : under}
        messages={shown}
        tiers={tiers}
        empty={<EmptyState emoji="🎞️" title={t("replay.emptyTitle")} body={t("replay.emptyBody")} />}
      />
    </section>
  );
}

/**
 * What an ended stream shows where the player was: its archive once that
 * plays, or how far it is.
 */
export function ArchiveStage({
  stream,
  player,
}: {
  stream: live.Stream;
  player: RefObject<PlayerHandle | null>;
}) {
  const { t } = useTranslation("live");
  const archive = useArchiveVideo(stream.archiveVideoId);
  const video = archive.data;
  // Gone, or closed to them, since the stream was read.
  const state = video === null ? "none" : archiveState(stream);
  const ready = state === "ready";
  return (
    <div data-testid={video?.playback && "archive-player"}>
      {video?.playback ? (
        <VideoPlayer
          ref={player}
          source={video.playback}
          readAgain={playbackAgain(archive)}
          title={stream.summary?.title}
          shortcuts
          className="md:rounded-2xl"
        />
      ) : (
        <div className="grid aspect-video w-full place-items-center bg-[#17122b] p-6 text-center text-white md:rounded-2xl">
          <div className="flex max-w-sm flex-col items-center gap-2">
            <p className="text-4xl" aria-hidden>
              {ready || state === "preparing" ? "📼" : "👋"}
            </p>
            <p className="text-xl font-black">{t("ended.title")}</p>
            {!ready && (
              <p
                className="flex items-center gap-1.5 text-sm font-bold text-white/80"
                data-testid={`archive-${state}`}
              >
                {state === "preparing" && <Hourglass className="size-4" />}
                {state === "failed" && <TriangleAlert className="size-4" />}
                {t(ARCHIVE_NOTES[state])}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * The ways on from the archive of an ended stream. Their room is there from the end on, so that nothing moves when
 * the archive comes or fails; nothing where there will be none.
 */
export function useArchiveWays(stream: live.Stream): ReactNode {
  const { t } = useTranslation("live");
  const { data: video } = useArchiveVideo(
    stream.summary?.status === live.StreamStatus.ENDED ? stream.archiveVideoId : "",
  );
  const state = video === null ? "none" : archiveState(stream);
  const ready = state === "ready";
  if (stream.summary?.status !== live.StreamStatus.ENDED || state === "none") return null;
  return (
    <div
      inert={!ready}
      className={cn("flex flex-wrap items-center gap-2 px-3 pt-2 md:px-0", !ready && "invisible")}
    >
      <Link
        to="/watch/$videoId"
        params={{ videoId: stream.archiveVideoId }}
        className="pressable sticker-sm inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-black"
        data-testid="archive-link"
      >
        <Film className="size-4" />
        {t("archive.open")}
      </Link>
      {stream.summary && isOpenVisibility(stream.summary.visibility) && (
        <Link
          to="/live/clips/new"
          search={{ video: stream.archiveVideoId }}
          className="pressable sticker-sm inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-black"
        >
          <Scissors className="size-4" />
          {t("clip.make")}
        </Link>
      )}
    </div>
  );
}
