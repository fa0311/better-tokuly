import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { errorReason, isNotFound, type video } from "@tokuly/api";
import { partyHref, partyRoomKey, videoQueries } from "@tokuly/core/video";
import { Play, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { buttonLook } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState } from "#/components/ui/page";
import { PaneSpinner } from "#/components/ui/spinner";
import { type Invitation, WayIn } from "#/features/invites";
import { errorMessage } from "#/lib/errors";
import { useJoinAsked } from "#/lib/join-asked";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { partyClient, videoKeys } from "../api";
import { Thumbnail } from "../video-card";
import { MemberAvatar } from "./chat";
import { InTabsPlace, PartyFrame, PartyWords } from "./party-frame";
import { PartyRoomView } from "./party-room";
import { rememberIn, wasIn } from "./was-in";

/** What an invite link shows before joining: the video, who hosts, how many are in. */
export function usePartyPreview(code: string) {
  return useQuery(videoQueries.partyPreview(partyClient, code));
}

/** A party one is about to join, as its landing page shows it (`#/features/invites`). */
export function usePartyInvitation() {
  const { t } = useTranslation("video");
  return (
    { party, host }: video.PreviewPartyResponse,
    way: { join(): void; joining: boolean },
  ): Invitation => ({
    cover: party?.video && <Thumbnail video={party.video} sizes={400} className="rounded-none" />,
    name: party?.video?.title ?? t("party.preview.hiddenVideo"),
    inviter: host && {
      face: <MemberAvatar member={host} size="xs" />,
      says: t("party.preview.host", { name: host.name }),
    },
    facts: (
      <>
        <Chip>{`🎉 ${t("party.title")}`}</Chip>
        <span className="inline-flex items-center gap-1">
          <Users className="size-4" />
          {t("party.watching", { count: party?.memberCount ?? 0 })}
        </span>
      </>
    ),
    standing: { is: "welcome", ...way },
  });
}

/** A party that is over: to whoever was in it, and to whoever only holds its link. */
export function PartyEnded({ videoId, wasIn }: { videoId?: string; wasIn: boolean }) {
  const { t } = useTranslation("video");
  return (
    <EmptyState
      emoji="👋"
      title={t("party.ended.title")}
      body={t(wasIn ? "party.ended.generic" : "party.ended.byLink")}
      action={
        videoId && (
          <Link to="/watch/$videoId" params={{ videoId }} search={{}} className={buttonLook()}>
            <Play className="size-4" />
            {t("party.keepWatching")}
          </Link>
        )
      }
    />
  );
}

/**
 * `/party/<code>` for people with an account: the host who just started the
 * party walks straight in, someone who already has a seat (a reload) gets
 * it back, and everyone else sees what is playing before they join.
 */
export function PartyScreen({ code }: { code: string }) {
  const { t } = useTranslation("video");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const myId = useMe()?.user?.id;
  const [session, setSession] = useState<video.PartySession | undefined>(() =>
    queryClient.getQueryData<video.PartySession>(videoKeys.party(code)),
  );
  const [seat, setSeat] = useState(0);
  const preview = usePartyPreview(code);
  const partyId = preview.data?.party?.id ?? "";
  const open = preview.data?.party !== undefined;

  // Already seated (a reload, a second tab)? Then there is nothing to ask.
  // Unread is quiet: the person sees what is playing and joins, which gives them their seat again.
  const existing = useQuery({
    queryKey: [...videoKeys.party(code), "seat"],
    queryFn: async () => {
      try {
        return (await partyClient().getParty({ partyId })).session ?? null;
      } catch (error) {
        if (isNotFound(error) || errorReason(error) === "NOT_A_PARTY_MEMBER") return null;
        throw error;
      }
    },
    enabled: !session && open && partyId !== "",
    retry: false,
    gcTime: 0,
  });
  const join = useMutation({
    mutationFn: () => partyClient().joinParty({ code }),
    onSuccess: ({ session: joined }) => {
      // A seat taken again starts from what the server says now, not from the room that was left.
      if (joined?.party) queryClient.removeQueries({ queryKey: partyRoomKey(joined.party.id) });
      setSession(joined);
      setSeat((count) => count + 1);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "video" })),
  });

  const current = session ?? existing.data ?? undefined;
  const seated = current?.self !== undefined;
  useEffect(() => {
    if (seated) rememberIn(code, myId);
  }, [seated, code, myId]);
  const unread = preview.data === undefined || (!open && preview.isFetching);
  useJoinAsked(
    partyId,
    current ? false : unread || (open && existing.isPending) ? undefined : open,
    () => join.mutate(),
  );
  if (current?.party && current.self) {
    return (
      <PartyRoomView
        key={`${current.self.id}:${seat}`}
        session={current}
        onRejoin={() => join.mutate()}
        onLeft={() => {
          queryClient.removeQueries({ queryKey: videoKeys.party(code) });
          const videoId = current.party?.video?.shortId;
          void (videoId
            ? navigate({ to: "/watch/$videoId", params: { videoId }, search: {} })
            : navigate({ to: "/watch" }));
        }}
      />
    );
  }
  const { party, host, ended } = preview.data ?? {};
  // Laid out as the room is, so that nothing has another place once somebody is in it.
  if (preview.isPending || (open && existing.isPending))
    return (
      <PartyFrame testId="party-loading" item={party?.video}>
        <PartyWords>
          <PaneSpinner />
        </PartyWords>
      </PartyFrame>
    );
  if (notRead(preview))
    return (
      <PartyFrame testId="party-not-read">
        <PartyWords>
          <NotRead query={preview} namespace="video" />
        </PartyWords>
      </PartyFrame>
    );
  if (ended)
    return (
      <PartyFrame testId="party-gone" item={ended.video}>
        <PartyWords>
          <PartyEnded videoId={ended.video?.shortId} wasIn={wasIn(code, myId)} />
        </PartyWords>
      </PartyFrame>
    );
  return (
    <PartyFrame
      testId="party-door"
      item={party?.video}
      title={party?.video?.title ?? t("party.preview.hiddenVideo")}
      count={t("party.watching", { count: party?.memberCount ?? 0 })}
      head={
        <InTabsPlace>
          {host && (
            <p className="flex items-center gap-2 text-sm font-bold text-ink-soft">
              <MemberAvatar member={host} size="xs" />
              <span className="min-w-0 truncate">
                {t("party.preview.host", { name: host.name })}
              </span>
            </p>
          )}
        </InTabsPlace>
      }
    >
      <PartyWords>
        <WayIn
          standing={{ is: "welcome", join: () => join.mutate(), joining: join.isPending }}
          outside={{ here: partyHref(code) }}
        />
      </PartyWords>
    </PartyFrame>
  );
}
