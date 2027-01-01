import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { type VideoChoice, videoKeys, videoPickQuery } from "@tokuly/core/video";
import { Image } from "expo-image";
import { router } from "expo-router";
import { PartyPopper } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useDebounce } from "use-debounce";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { LoadMore } from "#/components/load-more";
import { NotRead, notRead, Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { ScrollView } from "#/components/scroll-view";
import { SearchField } from "#/components/search-field";
import type { FromGroup } from "#/features/create/start-together";
import { searchClient } from "#/features/search/data";
import { asAccount } from "#/features/session/as-account";
import { OnTheMapSwitch, useOnTheMap } from "#/features/settings/on-the-map";
import { useTheme } from "#/lib/theme";
import { alertError, feedClient } from "../data";
import { partyClient } from "./data";

/** What a watch party starts with when it is started beside a video. */
export interface PartyOf {
  video: VideoChoice;
  /** The playlist being played, so the party can go on to its next video. */
  playlistId?: string;
  /** Where the host's player is right now, in seconds. */
  position(): number;
}

/**
 * "Watch together", as on the web: starts a party for a video, with the
 * caller as host, and goes to its room. Beside a video (`of`) the party picks up where the host's
 * player is; elsewhere the video is picked here first.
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
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [allowGuests, setGuests] = useState(true);
  const [starting, setStarting] = useState(false);
  const [picked, setPicked] = useState(of?.video);
  const map = useOnTheMap();
  // Another video than the one it was opened beside starts at its beginning.
  const beside = of && picked?.id === of.video.id ? of : undefined;

  const start = async (videoId: string) => {
    setStarting(true);
    try {
      const answer = await asAccount(() =>
        partyClient().createParty({
          videoId,
          playlistId: beside?.playlistId ?? "",
          allowGuests,
          positionSeconds: beside?.position() ?? 0,
          groupId: group?.id ?? "",
          onMap: map.onMap,
        }),
      );
      const session = answer?.session;
      const code = session?.party?.code;
      if (!session || !code) return;
      // The room opens straight away with the seat this call already gave us.
      queryClient.setQueryData(videoKeys.party(code), session);
      onDone();
      // In the video's place: its player does not go on playing under the party's. The party covers
      // the tabs, so replacing the video's page would take them along.
      if (of) router.back();
      router.push(`/party/${code}`);
    } catch (error) {
      alertError(error);
    } finally {
      setStarting(false);
    }
  };

  return (
    <FormScrollView
      contentContainerClassName="gap-4 px-3 pt-1 pb-2"
      footer={
        <Button
          testID="party-start"
          size="lg"
          block
          icon={<PartyPopper size={20} color={colors["on-brand"]} />}
          loading={starting}
          disabled={!picked}
          onPress={() => picked && void start(picked.id)}
        >
          {t("party.startAction")}
        </Button>
      }
    >
      <Text className="text-sm text-ink-soft">{t("party.startLead")}</Text>
      {picked ? (
        <View className="flex-row items-center gap-3 rounded-2xl bg-surface-2 p-2">
          <VideoRow video={picked} />
          <Button size="sm" variant="ghost" onPress={() => setPicked(undefined)}>
            {t("party.pickOther")}
          </Button>
        </View>
      ) : (
        <PickVideo onPick={setPicked} />
      )}
      <Section onSheet>
        <SwitchRow
          testID="party-start-guests"
          label={t("party.allowGuests")}
          hint={t("party.allowGuestsHint")}
          value={allowGuests}
          disabled={starting}
          onChange={setGuests}
        />
      </Section>
      <OnTheMapSwitch place={map} disabled={starting} />
    </FormScrollView>
  );
}

function VideoRow({ video }: { video: VideoChoice }) {
  return (
    <>
      <View className="aspect-video w-28 overflow-hidden rounded-xl bg-surface-3">
        {video.picture !== "" && (
          <Image source={video.picture} style={{ flex: 1 }} contentFit="cover" />
        )}
      </View>
      <Text numberOfLines={2} className="min-w-0 flex-1 text-sm font-black text-ink">
        {video.title}
      </Text>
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
    <View className="gap-2">
      <SearchField
        testID="party-pick-search"
        value={typed}
        onChange={setTyped}
        placeholder={t("party.pickSearch")}
      />
      <ScrollView
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        className="h-64 grow-0 rounded-2xl bg-surface-2"
        contentContainerClassName="p-2"
      >
        {notRead(found) ? (
          <NotRead query={found} namespace="video" compact />
        ) : videos.length === 0 ? (
          <Text className="py-24 text-center text-sm font-bold text-ink-soft">
            {t("party.pickNone")}
          </Text>
        ) : (
          videos.map((video) => (
            <Pressable
              key={video.id}
              testID="pick-video"
              accessibilityRole="button"
              onPress={() => onPick(video)}
              className="flex-row items-center gap-3 rounded-xl p-1.5 active:bg-surface-3"
            >
              <VideoRow video={video} />
            </Pressable>
          ))
        )}
        <LoadMore button query={found} />
      </ScrollView>
    </View>
  );
}
