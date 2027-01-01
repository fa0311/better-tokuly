import { useQuery, useQueryClient } from "@tanstack/react-query";
import { errorReason, isNotFound, type video } from "@tokuly/api";
import { partyRoomKey, videoKeys } from "@tokuly/core/video";
import { router } from "expo-router";
import { Play } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, NotRead, notRead, Spinner } from "#/components/page";
import { WayIn } from "#/features/invites/landing";
import { useSessionStore } from "#/features/session/store";
import { useJoinAsked } from "#/lib/join-asked";
import { useTheme } from "#/lib/theme";
import { alertError } from "../data";
import { MemberFace } from "./chat";
import { partyClient, usePartyPreview } from "./data";
import { InTabsPlace, PartyFrame, PartyWords } from "./party-frame";
import { PartyRoomView } from "./room";
import { rememberIn, wasIn } from "./was-in";

/**
 * `/party/<code>`, where a party's link and its invitations lead, as on the
 * web: the host who just started the party walks straight in, someone who
 * already has a seat gets it back, and everyone else sees what is playing
 * before they join (its landing page, `#/features/invites`). A party that is over, or was never there, says so.
 */
export function PartyScreen({ code }: { code: string }) {
  const { t } = useTranslation("video");
  const signedIn = useSessionStore((s) => s.state.status) === "signedIn";
  const queryClient = useQueryClient();
  const [session, setSession] = useState<video.PartySession | undefined>(() =>
    queryClient.getQueryData<video.PartySession>(videoKeys.party(code)),
  );
  const [seat, setSeat] = useState(0);
  const [joining, setJoining] = useState(false);
  const preview = usePartyPreview(code);
  const partyId = preview.data?.party?.id ?? "";
  const open = preview.data?.party !== undefined;

  // Already seated (the app was closed and opened again)? Then there is nothing to ask.
  // Unread is quiet: the person sees what is playing and joins, which gives them their seat again.
  const existing = useQuery({
    queryKey: [...videoKeys.party(code), "seat"],
    queryFn: async () => {
      try {
        return (await partyClient().getParty({ partyId, guestToken: "" })).session ?? null;
      } catch (error) {
        if (isNotFound(error) || errorReason(error) === "NOT_A_PARTY_MEMBER") return null;
        throw error;
      }
    },
    enabled: signedIn && !session && open && partyId !== "",
    retry: false,
    gcTime: 0,
  });
  const join = async () => {
    // The account's client, taken before the first await: the seat is its own.
    const client = partyClient();
    setJoining(true);
    try {
      const { session: joined } = await client.joinParty({ code, guestName: "", guestToken: "" });
      // A seat taken again starts from what the server says now, not from the room that was left.
      if (joined?.party) queryClient.removeQueries({ queryKey: partyRoomKey(joined.party.id) });
      setSession(joined);
      setSeat((count) => count + 1);
    } catch (error) {
      alertError(error);
    } finally {
      setJoining(false);
    }
  };

  const current = session ?? existing.data ?? undefined;
  const seated = current?.self !== undefined;
  useEffect(() => {
    if (seated) rememberIn(code);
  }, [seated, code]);
  const unread = preview.data === undefined || (!open && preview.isFetching);
  useJoinAsked(
    partyId,
    current ? false : unread || (open && existing.isPending) ? undefined : open,
    () => void join(),
  );
  if (current?.party && current.self)
    return (
      <PartyRoomView
        key={`${current.self.id}:${seat}`}
        session={current}
        onRejoin={() => void join()}
      />
    );

  const { party, host, ended } = preview.data ?? {};
  // Laid out as the room is, so that nothing has another place once somebody is in it.
  if (preview.isPending || (signedIn && open && existing.isPending))
    return (
      <PartyFrame testID="party-loading" item={party?.video}>
        <PartyWords>
          <Spinner />
        </PartyWords>
      </PartyFrame>
    );
  if (notRead(preview))
    return (
      <PartyFrame testID="party-not-read">
        <PartyWords>
          <NotRead query={preview} namespace="video" />
        </PartyWords>
      </PartyFrame>
    );
  if (ended)
    return (
      <PartyFrame testID="party-gone" item={ended.video}>
        <PartyWords>
          <PartyEnded videoId={ended.video?.shortId} wasIn={wasIn(code)} />
        </PartyWords>
      </PartyFrame>
    );
  return (
    <PartyFrame
      testID="party-door"
      item={party?.video}
      title={party?.video?.title ?? t("party.preview.hiddenVideo")}
      count={t("party.watching", { count: party?.memberCount ?? 0 })}
      head={
        <InTabsPlace>
          {host && (
            <View className="flex-row items-center gap-2">
              <MemberFace member={host} size="xs" />
              <Text numberOfLines={1} className="shrink text-sm font-bold text-ink-soft">
                {t("party.preview.host", { name: host.name })}
              </Text>
            </View>
          )}
        </InTabsPlace>
      }
    >
      <PartyWords>
        <WayIn standing={{ is: "welcome", join: () => void join(), joining }} />
      </PartyWords>
    </PartyFrame>
  );
}

/** A party that is over: to whoever was in it, and to whoever only holds its link. */
function PartyEnded({ videoId, wasIn }: { videoId?: string; wasIn: boolean }) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  return (
    <EmptyState
      emoji="👋"
      title={t("party.ended.title")}
      body={t(wasIn ? "party.ended.generic" : "party.ended.byLink")}
      action={
        videoId ? (
          <Button
            testID="party-keep-watching"
            icon={<Play size={16} color={colors["on-brand"]} />}
            onPress={() => router.replace(`/watch/${videoId}`)}
          >
            {t("party.keepWatching")}
          </Button>
        ) : undefined
      }
    />
  );
}
