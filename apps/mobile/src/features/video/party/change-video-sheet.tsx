import { useQuery } from "@tanstack/react-query";
import type { video } from "@tokuly/api";
import { videoIdFromInput } from "@tokuly/core/video";
import { Play } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, useWindowDimensions, View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { useNameOf } from "#/components/identity";
import { NotRead, Skeleton } from "#/components/page";
import { Row } from "#/components/row";
import { FlatList } from "#/components/scroll-view";
import { SearchField } from "#/components/search-field";
import { Sheet } from "#/components/sheet";
import { Tabs } from "#/components/tabs";
import { useTheme } from "#/lib/theme";
import { alertError, feedClient, playbackClient, playlistClient, videoClient } from "../data";
import { Thumbnail } from "../video-card";
import type { PartyRoom } from "./data";

type Source = "related" | "playlist" | "history" | "link";

/**
 * Lets the host (or a co-host) put another video on, as on the web: one
 * related to what is playing, the next from the party's playlist, something
 * from their own history, or any video by its link.
 */
export function ChangeVideoSheet({
  visible,
  onClose,
  room,
  onChanged,
}: {
  visible: boolean;
  onClose(): void;
  room: PartyRoom;
  onChanged(): void;
}) {
  const nameOf = useNameOf();
  const { colors } = useTheme();
  const { t } = useTranslation("video");
  const { height } = useWindowDimensions();
  const { party } = room.state;
  const [source, setSource] = useState<Source>(party.playlistId ? "playlist" : "related");
  const [link, setLink] = useState("");
  const [changingTo, setChangingTo] = useState<string | null>(null);
  const currentId = party.video?.id ?? "";
  const linkId = videoIdFromInput(link);

  // Unread is quiet: drawn as `active` below, which says when it failed.
  const related = useQuery({
    queryKey: ["video", "party", "pick", "related", currentId],
    queryFn: async () =>
      (await feedClient().listRelatedVideos({ videoId: currentId, limit: 20 })).videos,
    enabled: visible && source === "related" && currentId !== "",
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
    enabled: visible && source === "playlist" && party.playlistId !== "",
  });
  // Unread is quiet: drawn as `active` below, which says when it failed.
  const history = useQuery({
    queryKey: ["video", "party", "pick", "history"],
    queryFn: async () =>
      (await playbackClient().listWatchHistory({ page: { limit: 30 } })).items.flatMap((item) =>
        item.video ? [item.video] : [],
      ),
    enabled: visible && source === "history",
  });
  // Unread is quiet: drawn as `active` below, which says when it failed.
  const linked = useQuery({
    queryKey: ["video", "party", "pick", "link", linkId],
    queryFn: async () => (await videoClient().batchGetVideos({ videoIds: [linkId ?? ""] })).videos,
    enabled: visible && source === "link" && linkId !== null,
  });

  const change = async (summary: video.VideoSummary) => {
    setChangingTo(summary.id);
    try {
      await room.client.setPartyVideo({ partyId: party.id, videoId: summary.id });
      onClose();
      onChanged();
    } catch (error) {
      alertError(error);
    } finally {
      setChangingTo(null);
    }
  };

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
    <Sheet visible={visible} onClose={onClose} testID="party-change-sheet">
      <View className="gap-3 px-2 pt-1">
        <Heading centered lead={t("party.change.lead")}>
          {t("party.change.title")}
        </Heading>
        <Tabs<Source>
          testID="party-change-source"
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
        <View className="gap-3" style={{ height: Math.round(height * 0.4) }}>
          {source === "link" && (
            <SearchField
              testID="party-change-link"
              // As on the web: the link is not a search but what was pasted.
              outlivesSheet
              value={link}
              onChange={setLink}
              placeholder={t("party.change.linkPlaceholder")}
            />
          )}
          <View className="min-h-0 flex-1">
            {waiting || active.isLoadingError ? (
              <NotRead
                compact
                query={active}
                namespace="video"
                loading={
                  <View className="gap-1">
                    {[0, 1, 2].map((row) => (
                      <Skeleton key={row} className="h-16 w-full" />
                    ))}
                  </View>
                }
              />
            ) : (
              <FlatList
                data={videos}
                keyExtractor={(summary) => summary.id}
                contentContainerClassName="grow gap-1"
                ListEmptyComponent={
                  <View className="flex-1 items-center justify-center">
                    <Text
                      testID="party-change-empty"
                      className="max-w-64 text-center text-sm leading-relaxed text-ink-faint"
                    >
                      {source === "link"
                        ? linkId
                          ? t("party.change.linkNotFound")
                          : t("party.change.linkHint")
                        : t("party.change.empty")}
                    </Text>
                  </View>
                }
                renderItem={({ item: summary }) => (
                  <Row
                    testID="party-pick"
                    leading={<Thumbnail summary={summary} width={112} />}
                    title={summary.title}
                    twoLines
                    note={summary.channel && nameOf({ channel: summary.channel })}
                  >
                    <Button
                      testID={`party-pick-${summary.id}`}
                      size="sm"
                      variant="secondary"
                      // The picture and the title need the room.
                      iconAlone
                      icon={<Play size={16} color={colors.ink} />}
                      loading={changingTo === summary.id}
                      disabled={changingTo !== null}
                      onPress={() => void change(summary)}
                    >
                      {t("party.change.play")}
                    </Button>
                  </Row>
                )}
              />
            )}
          </View>
        </View>
      </View>
    </Sheet>
  );
}
