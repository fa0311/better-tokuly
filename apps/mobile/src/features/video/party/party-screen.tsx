import { useQuery, useQueryClient } from "@tanstack/react-query";
import { errorReason, isNotFound, type video } from "@tokuly/api";
import { partyRoomKey, videoKeys } from "@tokuly/core/video";
import { router, Stack } from "expo-router";
import { PartyPopper, Play, Users } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { notThere } from "#/lib/errors";
import { useLayout } from "#/lib/layout";
import { sticker, useTheme } from "#/lib/theme";
import { alertError } from "../data";
import { Thumbnail } from "../video-card";
import { MemberFace } from "./chat";
import { partyClient, usePartyPreview } from "./data";
import { PartyRoomView } from "./room";

/**
 * `/party/<code>`, where a party's link and its invitations lead, as on the
 * web: the host who just started the party walks straight in, someone who
 * already has a seat gets it back, and everyone else sees what is playing
 * before they join. A party that is over, or was never there, says so.
 */
export function PartyScreen({ code }: { code: string }) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [session, setSession] = useState<video.PartySession | undefined>(() =>
    queryClient.getQueryData<video.PartySession>(videoKeys.party(code)),
  );
  const [seat, setSeat] = useState(0);
  const [joining, setJoining] = useState(false);
  const preview = usePartyPreview(code);
  const partyId = preview.data?.party?.id ?? "";
  const open = Boolean(preview.data?.party) && !preview.data?.party?.endedAt;

  // Already seated (the app was closed and opened again)? Then there is nothing to ask.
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
    enabled: !session && open && partyId !== "",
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
  if (current?.party && current.self)
    return (
      <PartyRoomView
        key={`${current.self.id}:${seat}`}
        session={current}
        onRejoin={() => void join()}
      />
    );

  const title = <Stack.Screen options={{ title: t("party.title") }} />;
  if (preview.isPending || (open && existing.isPending))
    return (
      <View className="flex-1 justify-center bg-bg" testID="party-loading">
        {title}
        <Spinner />
      </View>
    );
  if (notThere(preview.error) || !preview.data?.party)
    return (
      <View className="flex-1 justify-center bg-bg" testID="party-gone">
        {title}
        {preview.isError && !isNotFound(preview.error) ? (
          <LoadFailed
            error={preview.error}
            retry={() => void preview.refetch()}
            namespace="video"
          />
        ) : (
          <PartyGone ended={false} />
        )}
      </View>
    );
  if (!open)
    return (
      <View className="flex-1 justify-center bg-bg" testID="party-gone">
        {title}
        <PartyGone ended videoId={preview.data.party.video?.shortId} />
      </View>
    );
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      {title}
      <ScrollView contentContainerClassName="grow items-center justify-center p-4">
        <PartyPreviewCard preview={preview.data}>
          <Button
            testID="party-join"
            size="lg"
            block
            icon={<PartyPopper size={20} color={colors["on-brand"]} />}
            loading={joining}
            onPress={() => void join()}
          >
            {t("party.preview.join")}
          </Button>
        </PartyPreviewCard>
      </ScrollView>
    </SafeAreaView>
  );
}

/** The card of a party one is about to join; `children` is the way in. */
function PartyPreviewCard({
  preview,
  children,
}: {
  preview: video.PreviewPartyResponse;
  children: React.ReactNode;
}) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const { width } = useLayout();
  const party = preview.party;
  const inner = Math.min(width - 32, 448) - 40;
  return (
    <View
      testID="party-preview"
      className="w-full max-w-md items-center gap-3 rounded-card bg-surface p-5"
      style={sticker(colors)}
    >
      <View className="flex-row items-center gap-1.5 rounded-full bg-pink px-3 py-1">
        <PartyPopper size={16} color="#ffffff" />
        <Text className="text-sm font-black text-white">{t("party.title")}</Text>
      </View>
      {party?.video ? (
        <>
          <Thumbnail summary={party.video} width={inner} />
          <Text numberOfLines={2} className="text-center text-xl leading-snug font-black text-ink">
            {party.video.title}
          </Text>
        </>
      ) : (
        <Text className="text-center text-xl font-black text-ink">
          {t("party.preview.hiddenVideo")}
        </Text>
      )}
      <View className="flex-row flex-wrap items-center justify-center gap-x-3 gap-y-1">
        {preview.host && (
          <View className="flex-row items-center gap-1.5">
            <MemberFace member={preview.host} size="xs" />
            <Text className="text-sm font-bold text-ink-soft">
              {t("party.preview.host", { name: preview.host.name })}
            </Text>
          </View>
        )}
        <View className="flex-row items-center gap-1">
          <Users size={16} color={colors["ink-soft"]} />
          <Text testID="party-preview-count" className="text-sm font-bold text-ink-soft">
            {t("party.watching", { count: party?.memberCount ?? 0 })}
          </Text>
        </View>
      </View>
      <View className="mt-2 w-full">{children}</View>
    </View>
  );
}

/** A party that is over, or was never there. */
function PartyGone({ ended, videoId }: { ended: boolean; videoId?: string }) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  return (
    <EmptyState
      emoji={ended ? "👋" : "🫥"}
      title={ended ? t("party.ended.title") : t("party.notFound")}
      body={ended ? t("party.ended.generic") : t("party.notFoundBody")}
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
