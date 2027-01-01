import { useMutation, useQuery } from "@tanstack/react-query";
import type { video } from "@tokuly/api";
import { Play } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { UserName } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { Dialog } from "#/components/ui/dialog";
import { NotRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { SearchField } from "#/components/ui/search-field";
import { Tabs } from "#/components/ui/tabs";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { feedClient, partyClient, playbackClient, playlistClient, videoClient } from "../api";
import { videoIdFromInput } from "../format";
import { Thumbnail } from "../video-card";

type Source = "related" | "playlist" | "history" | "link";

/**
 * Lets the host (or a co-host) put another video on: one related to what is
 * playing, the next from the party's playlist, something from their own
 * history, or any video by its link.
 */
export function ChangeVideoDialog({
  open,
  onOpenChange,
  party,
  onChanged,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  party: video.Party;
  onChanged(): void;
}) {
  const { t } = useTranslation("video");
  const [source, setSource] = useState<Source>(party.playlistId ? "playlist" : "related");
  const [link, setLink] = useState("");
  const currentId = party.video?.id ?? "";
  const linkId = videoIdFromInput(link);

  // Unread is quiet: drawn as `active` below, which says when it failed.
  const related = useQuery({
    queryKey: ["video", "party", "pick", "related", currentId],
    queryFn: async () =>
      (await feedClient().listRelatedVideos({ videoId: currentId, limit: 20 })).videos,
    enabled: open && source === "related" && currentId !== "",
  });
  // Unread is quiet: drawn as `active` below, which says when it failed.
  const playlist = useQuery({
    queryKey: ["video", "party", "pick", "playlist", party.playlistId],
    queryFn: async () =>
      (
        await playlistClient().listPlaylistItems({
          playlistId: party.playlistId,
          page: { limit: 50 },
        })
      ).items.flatMap((item) => (item.video ? [item.video] : [])),
    enabled: open && source === "playlist" && party.playlistId !== "",
  });
  // Unread is quiet: drawn as `active` below, which says when it failed.
  const history = useQuery({
    queryKey: ["video", "party", "pick", "history"],
    queryFn: async () =>
      (await playbackClient().listWatchHistory({ page: { limit: 30 } })).items.flatMap((item) =>
        item.video ? [item.video] : [],
      ),
    enabled: open && source === "history",
  });
  // Unread is quiet: drawn as `active` below, which says when it failed.
  const linked = useQuery({
    queryKey: ["video", "party", "pick", "link", linkId],
    queryFn: async () => (await videoClient().batchGetVideos({ videoIds: [linkId ?? ""] })).videos,
    enabled: open && source === "link" && linkId !== null,
  });

  const change = useMutation({
    mutationFn: (summary: video.VideoSummary) =>
      partyClient().setPartyVideo({ partyId: party.id, videoId: summary.id }),
    onSuccess: () => {
      onOpenChange(false);
      onChanged();
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "video" })),
  });

  const active =
    source === "related"
      ? related
      : source === "playlist"
        ? playlist
        : source === "history"
          ? history
          : linked;
  const videos = (active.data ?? []).filter((summary) => summary.id !== currentId);
  const waiting = source === "link" ? linkId !== null && linked.isPending : active.isPending;

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("party.change.title")}
      description={t("party.change.lead")}
    >
      <Tabs<Source>
        value={source}
        onChange={setSource}
        items={[
          ...(party.playlistId
            ? [{ value: "playlist" as const, label: t("party.change.playlist") }]
            : []),
          { value: "related", label: t("party.change.related") },
          { value: "history", label: t("party.change.history") },
          { value: "link", label: t("party.change.link") },
        ]}
      />
      {/* One height whatever is in it: the tabs stay under the finger. */}
      <div className="mt-3 flex h-[45dvh] flex-col gap-3">
        {source === "link" && (
          <SearchField
            value={link}
            onChange={setLink}
            placeholder={t("party.change.linkPlaceholder")}
          />
        )}
        <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto">
          {waiting || active.isLoadingError ? (
            <NotRead
              compact
              query={active}
              namespace="video"
              loading={[0, 1, 2].map((row) => <Skeleton key={row} className="h-16" />)}
            />
          ) : videos.length === 0 ? (
            <p className="m-auto max-w-64 text-center text-sm leading-relaxed text-ink-faint">
              {source === "link"
                ? linkId
                  ? t("party.change.linkNotFound")
                  : t("party.change.linkHint")
                : t("party.change.empty")}
            </p>
          ) : (
            videos.map((summary) => (
              <Row
                key={summary.id}
                data-testid="party-pick"
                leading={
                  <Thumbnail video={summary} sizes={112} className="w-28 shrink-0 rounded-xl" />
                }
                title={summary.title}
                twoLines
                note={summary.channel && <UserName channel={summary.channel} link={false} />}
              >
                <Button
                  size="sm"
                  variant="secondary"
                  // On a phone the picture and the title need the room: its icon stands alone there.
                  className="max-sm:w-9 max-sm:gap-0 max-sm:px-0"
                  icon={<Play className="size-4" />}
                  loading={change.isPending && change.variables?.id === summary.id}
                  onClick={() => change.mutate(summary)}
                >
                  <span className="max-sm:sr-only">{t("party.change.play")}</span>
                </Button>
              </Row>
            ))
          )}
        </div>
      </div>
    </Dialog>
  );
}
