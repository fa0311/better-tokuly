import { useQuery } from "@tanstack/react-query";
import type { video } from "@tokuly/api";
import { videoIdFromInput } from "@tokuly/core/video";
import { Search } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Text, TextInput, useWindowDimensions, View } from "react-native";
import { Button } from "#/components/button";
import { useNameOf } from "#/components/identity";
import { Skeleton } from "#/components/page";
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
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const { height } = useWindowDimensions();
  const { party } = room.state;
  const [source, setSource] = useState<Source>(party.playlistId ? "playlist" : "related");
  const [link, setLink] = useState("");
  const [changingTo, setChangingTo] = useState<string | null>(null);
  const currentId = party.video?.id ?? "";
  const linkId = videoIdFromInput(link);

  const related = useQuery({
    queryKey: ["video", "party", "pick", "related", currentId],
    queryFn: async () =>
      (await feedClient().listRelatedVideos({ videoId: currentId, limit: 20 })).videos,
    enabled: visible && source === "related" && currentId !== "",
  });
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
  const history = useQuery({
    queryKey: ["video", "party", "pick", "history"],
    queryFn: async () =>
      (await playbackClient().listWatchHistory({ page: { limit: 30 } })).items.flatMap((item) =>
        item.video ? [item.video] : [],
      ),
    enabled: visible && source === "history",
  });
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
        <View className="gap-1">
          <Text className="text-center text-lg font-black text-ink">{t("party.change.title")}</Text>
          <Text className="text-center text-sm text-ink-soft">{t("party.change.lead")}</Text>
        </View>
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
        {source === "link" && (
          <View className="h-12 flex-row items-center gap-2 rounded-2xl border-2 border-line bg-surface px-4">
            <Search size={20} color={colors["ink-faint"]} />
            <TextInput
              testID="party-change-link"
              value={link}
              onChangeText={setLink}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder={t("party.change.linkPlaceholder")}
              placeholderTextColor={colors["ink-faint"]}
              accessibilityLabel={t("party.change.linkPlaceholder")}
              className="min-w-0 flex-1 text-base text-ink"
            />
          </View>
        )}
        <View style={{ height: Math.round(height * 0.4) }}>
          {waiting ? (
            <View className="gap-1">
              {[0, 1, 2].map((row) => (
                <Skeleton key={row} className="h-16 w-full" />
              ))}
            </View>
          ) : (
            <FlatList
              data={videos}
              keyExtractor={(summary) => summary.id}
              keyboardShouldPersistTaps="handled"
              contentContainerClassName="grow gap-1"
              ListEmptyComponent={
                <View className="flex-1 items-center justify-center">
                  <Text
                    testID="party-change-empty"
                    className="max-w-64 text-center text-sm leading-relaxed text-ink-faint"
                  >
                    {active.isError
                      ? t("party.change.empty")
                      : source === "link"
                        ? linkId
                          ? t("party.change.linkNotFound")
                          : t("party.change.linkHint")
                        : t("party.change.empty")}
                  </Text>
                </View>
              }
              renderItem={({ item: summary }) => (
                <View testID="party-pick" className="flex-row items-center gap-3 p-1.5">
                  <Thumbnail summary={summary} width={112} />
                  <View className="min-w-0 flex-1">
                    <Text numberOfLines={2} className="text-sm leading-snug font-bold text-ink">
                      {summary.title}
                    </Text>
                    {summary.channel && (
                      <Text numberOfLines={1} className="text-xs text-ink-soft">
                        {nameOf({ channel: summary.channel })}
                      </Text>
                    )}
                  </View>
                  <Button
                    testID={`party-pick-${summary.id}`}
                    size="sm"
                    variant="secondary"
                    loading={changingTo === summary.id}
                    disabled={changingTo !== null}
                    onPress={() => void change(summary)}
                  >
                    {t("party.change.play")}
                  </Button>
                </View>
              )}
            />
          )}
        </View>
      </View>
    </Sheet>
  );
}
