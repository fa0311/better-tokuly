import { useInfiniteQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { search } from "@tokuly/api";
import { type VideoChoice, videoPickQuery } from "@tokuly/core/video";
import { PartyPopper } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useDebounce } from "use-debounce";
import { Button } from "#/components/ui/button";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { SearchField } from "#/components/ui/search-field";
import { SwitchRow } from "#/components/ui/switch";
import type { FromGroup } from "#/features/create/start";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { api } from "#/lib/api";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { feedClient, partyClient, videoKeys } from "../api";

const searchClient = () => api().service(search.SearchService);

/** What a watch party starts with when it is started beside a video. */
export interface PartyOf {
  video: VideoChoice;
  /** The playlist being played, so the party can go on to its next video. */
  playlistId?: string;
  /** Where the host's player is right now, in seconds. */
  position(): number;
}

/**
 * "Watch together": starts a party for a video, with the caller as host, and
 * goes to its room. Beside a video (`of`) the party picks up where the host's player is; elsewhere
 * the video is picked here first.
 */
export function NewPartyFields({
  of,
  group,
  onDone,
}: {
  of?: PartyOf;
  /** Started from it: everyone in it is asked in. */
  group?: FromGroup;
  onDone(): void;
}) {
  const { t } = useTranslation("video");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [allowGuests, setGuests] = useState(true);
  const [picked, setPicked] = useState(of?.video);
  const map = useOnTheMap();
  // Another video than the one it was opened beside starts at its beginning.
  const beside = of && picked?.id === of.video.id ? of : undefined;

  const start = useMutation({
    mutationFn: (videoId: string) =>
      partyClient().createParty({
        videoId,
        playlistId: beside?.playlistId ?? "",
        allowGuests,
        positionSeconds: beside?.position() ?? 0,
        groupId: group?.id ?? "",
        onMap: map.onMap,
      }),
    onSuccess: ({ session }) => {
      const code = session?.party?.code;
      if (!session || !code) return;
      // The room opens straight away with the seat this call already gave us.
      queryClient.setQueryData(videoKeys.party(code), session);
      onDone();
      void navigate({ to: "/party/$partyId", params: { partyId: code } });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "video" })),
  });

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-ink-soft">{t("party.startLead")}</p>
      {picked ? (
        // Drawn by hand: on a phone the button stands under the video, whose title would have no room beside both.
        <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-1 rounded-2xl bg-surface-2 p-2">
          <div className="flex min-w-60 flex-1 items-center gap-3">
            <VideoRow video={picked} />
          </div>
          <Button size="sm" variant="ghost" onClick={() => setPicked(undefined)}>
            {t("party.pickOther")}
          </Button>
        </div>
      ) : (
        <PickVideo onPick={setPicked} />
      )}
      <SwitchRow
        label={t("party.allowGuests")}
        hint={t("party.allowGuestsHint")}
        checked={allowGuests}
        onChange={setGuests}
      />
      <OnTheMapSwitch place={map} />
      <Button
        size="lg"
        block
        icon={<PartyPopper className="size-5" />}
        loading={start.isPending}
        disabled={!picked}
        onClick={() => picked && start.mutate(picked.id)}
        data-testid="party-start"
      >
        {t("party.startAction")}
      </Button>
    </div>
  );
}

function VideoRow({ video }: { video: VideoChoice }) {
  return (
    <>
      <img
        src={video.picture || undefined}
        alt=""
        className="aspect-video w-28 shrink-0 rounded-xl bg-surface-3 object-cover"
      />
      <span className="line-clamp-2 min-w-0 flex-1 text-left text-sm font-black">
        {video.title}
      </span>
    </>
  );
}

/** The videos of the person's home, or what a search finds, in a list of one height. */
function PickVideo({ onPick }: { onPick(video: VideoChoice): void }) {
  const { t } = useTranslation("video");
  const [typed, setTyped] = useState("");
  const [query] = useDebounce(typed.trim(), 250);
  const found = useInfiniteQuery(videoPickQuery(feedClient, searchClient, query));
  const videos = found.data?.pages.flatMap((page) => page.videos) ?? [];
  return (
    <section aria-label={t("party.pickVideo")} className="flex flex-col gap-2">
      <SearchField value={typed} onChange={setTyped} placeholder={t("party.pickSearch")} />
      <div className="h-64 overflow-y-auto rounded-2xl bg-surface-2 p-2">
        {notRead(found) ? (
          <NotRead
            query={found}
            namespace="video"
            compact
            loading={<Skeleton className="h-60" />}
          />
        ) : videos.length === 0 ? (
          <p className="grid h-full place-items-center text-center text-sm font-bold text-ink-soft">
            {t("party.pickNone")}
          </p>
        ) : (
          <>
            <ul>
              {videos.map((video) => (
                <li key={video.id}>
                  <button
                    type="button"
                    onClick={() => onPick(video)}
                    className="flex w-full items-center gap-3 rounded-xl p-1.5 hover:bg-surface-3"
                    data-testid="pick-video"
                  >
                    <VideoRow video={video} />
                  </button>
                </li>
              ))}
            </ul>
            <LoadMore query={found} />
          </>
        )}
      </div>
    </section>
  );
}
