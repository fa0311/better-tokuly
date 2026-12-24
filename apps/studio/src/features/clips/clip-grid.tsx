import { useInfiniteQuery } from "@tanstack/react-query";
import { live } from "@tokuly/api";
import { liveQueries } from "@tokuly/core/live";
import { imageUrl } from "@tokuly/core/media";
import { Loader, Scissors, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { LoadFailed } from "#/components/load-failed";
import { LoadMore } from "#/components/load-more";
import { clipClient } from "#/lib/api";

const { ClipStatus } = live;

const GRID = "grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-x-3 gap-y-4";

/** The clips cut from a stream or from the whole channel, newest first; pressing one opens it. */
export function ClipGrid({
  kind,
  id,
  onOpen,
  children,
}: {
  kind: "stream" | "channel";
  id: string;
  onOpen(clipId: string): void;
  /** What stands there when there are none. */
  children: ReactNode;
}) {
  const query = useInfiniteQuery(liveQueries.clips(clipClient, kind, id));
  const clips = query.data?.pages.flatMap((page) => page.clips) ?? [];
  if (query.isPending)
    return (
      <div className={GRID}>
        <div className="aspect-video animate-pulse rounded-2xl bg-surface-2" />
      </div>
    );
  if (query.isLoadingError) return <LoadFailed query={query} />;
  if (clips.length === 0) return children;
  return (
    <>
      <ul className={GRID}>
        {clips.map((clip) => (
          <li key={clip.id}>
            <ClipCard clip={clip} onOpen={() => onOpen(clip.shortId)} />
          </li>
        ))}
      </ul>
      <LoadMore query={query} />
    </>
  );
}

function ClipCard({ clip, onOpen }: { clip: live.Clip; onOpen(): void }) {
  const { t } = useTranslation("live");
  const picture = imageUrl(clip.thumbnail, 240);
  const Mark =
    clip.status === ClipStatus.FAILED
      ? TriangleAlert
      : clip.status === ClipStatus.PROCESSING
        ? Loader
        : Scissors;
  const badge =
    "absolute rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-black text-white tabular-nums";
  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full min-w-0 flex-col gap-1.5 rounded-2xl text-left hover:opacity-90"
      data-testid="clip-card"
      data-status={clip.status}
    >
      <span className="relative block aspect-video w-full overflow-hidden rounded-2xl bg-surface-3">
        {picture ? (
          <img src={picture} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <span className="grid size-full place-items-center text-ink-faint">
            <Mark className="size-6" />
          </span>
        )}
        <span className={`${badge} right-1.5 bottom-1.5`}>
          {t("clip.seconds", { seconds: clip.durationSeconds.toFixed(1) })}
        </span>
        {clip.status !== ClipStatus.READY && (
          <span className={`${badge} top-1.5 left-1.5`}>
            {t(clip.status === ClipStatus.FAILED ? "clip.failed" : "clip.processing")}
          </span>
        )}
      </span>
      <span className="line-clamp-2 text-sm leading-snug font-black">{clip.title}</span>
      {clip.creator && (
        <span className="truncate text-xs font-bold text-ink-faint">
          {t("clip.by", { name: clip.creator.displayName })}
        </span>
      )}
    </button>
  );
}
