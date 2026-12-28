import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { live } from "@tokuly/api";
import { liveQueries, raidTargetGone } from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { Swords } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserName, useNameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { LoadFailed } from "#/components/ui/load-failed";
import { EmptyState } from "#/components/ui/page";
import { PaneSpinner } from "#/components/ui/spinner";
import { EmojiText } from "#/features/emoji";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { liveKeys, storeStream, streamClient } from "../api";
import { formatCount, StreamPicture } from "../parts";

/** Ends the stream by sending its viewers to another one that is on air. */
export function RaidDialog({
  stream,
  open,
  onOpenChange,
}: {
  stream: live.Stream;
  open: boolean;
  onOpenChange(open: boolean): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("live");
  const queryClient = useQueryClient();
  const streamId = stream.summary?.id ?? "";
  const [target, setTarget] = useState<live.StreamSummary | null>(null);
  const candidates = useQuery({
    ...liveQueries.raidTargets(streamClient, streamId),
    enabled: open,
  });
  const raid = useMutation({
    mutationFn: () => streamClient().raidStream({ streamId, targetStreamId: target?.id ?? "" }),
    onSuccess: (response) => {
      storeStream(queryClient, response.stream);
      say(LIVE_ANSWERS, "raid.done", {
        count: Number(response.viewerCount),
        name: nameOf({ channel: response.target?.channel }),
        formatted: formatCount(response.viewerCount, i18n.language),
      });
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error(errorMessage(error, { namespace: "live" }));
      // It went off air since the list was read: not offered again.
      if (raidTargetGone(error)) {
        setTarget(null);
        void queryClient.invalidateQueries({ queryKey: liveKeys.raidTargets(streamId) });
      }
    },
  });
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setTarget(null);
        onOpenChange(next);
      }}
      title={t("raid.title")}
      description={t("raid.lead")}
      footer={
        <Button
          variant="danger"
          disabled={!target}
          loading={raid.isPending}
          icon={<Swords className="size-4" />}
          onClick={() => raid.mutate()}
        >
          {t("raid.confirm")}
        </Button>
      }
    >
      {candidates.isPending ? (
        <PaneSpinner />
      ) : candidates.isLoadingError ? (
        <LoadFailed
          error={candidates.error}
          retry={() => void candidates.refetch()}
          namespace="live"
        />
      ) : candidates.data?.length ? (
        <ul className="flex flex-col gap-2">
          {candidates.data.map((candidate) => (
            <li key={candidate.id}>
              <button
                type="button"
                aria-pressed={target?.id === candidate.id}
                onClick={() => setTarget(candidate)}
                className={cn(
                  "block w-full rounded-2xl border-2 p-2 text-left",
                  target?.id === candidate.id ? "border-ink bg-brand-soft" : "border-line",
                )}
              >
                <span className="flex items-center gap-3">
                  <StreamPicture stream={candidate} className="w-28 shrink-0" />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 text-sm leading-snug font-black">
                      <EmojiText text={candidate.title} />
                    </span>
                    <UserName
                      channel={candidate.channel}
                      link={false}
                      className="flex text-xs font-bold text-ink-soft"
                    />
                    <span className="block text-xs font-bold text-ink-faint">
                      {t("viewers", {
                        formatted: formatCount(candidate.viewerCount, i18n.language),
                      })}
                    </span>
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState emoji="🛰️" title={t("raid.emptyTitle")} body={t("raid.emptyBody")} />
      )}
    </Dialog>
  );
}
