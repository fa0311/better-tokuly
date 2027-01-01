import { video } from "@tokuly/api";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Card } from "#/components/card";
import { EmptyState } from "#/components/page";
import { SeeAll } from "#/components/see-all";
import { Shelf } from "#/components/shelf";
import { Nothing } from "#/features/create/nothing";
import { PlaylistCard } from "./playlist-card";
import { VideoCard } from "./video-card";

const { ChannelSectionKind, TrafficSource } = video;

const SHELVES: Partial<Record<video.ChannelSectionKind, string>> = {
  [ChannelSectionKind.LATEST]: "latest",
  [ChannelSectionKind.POPULAR]: "popular",
  [ChannelSectionKind.LIVE_ARCHIVES]: "liveArchives",
  [ChannelSectionKind.PLAYLISTS]: "playlists",
};

/**
 * The channel's home, as on the web: its featured video, then shelves of the newest and the most
 * watched videos, of live archives and of playlists, each with the way to all of them.
 */
export function ChannelHome({
  page,
  onTab,
}: {
  page: Pick<video.GetChannelPageResponse, "channel" | "sections">;
  /** All of a shelf is on another tab of the same page. */
  onTab(tab: "videos" | "playlists"): void;
}) {
  const { t } = useTranslation("video");
  if (page.sections.length === 0)
    return page.channel?.viewer?.isOwner ? (
      <Nothing of="ownChannel" />
    ) : (
      <EmptyState emoji="🌱" title={t("channel.empty")} body={t("channel.emptyBody")} />
    );
  return (
    <View testID="channel-home" className="gap-6">
      {page.sections.map((section) => {
        if (section.kind === ChannelSectionKind.TRAILER) {
          const [trailer] = section.videos;
          return (
            trailer && (
              <Card key="trailer" testID="channel-trailer" className="mx-4 px-0 pt-3 pb-1">
                <Text className="px-4 text-xs font-black text-brand">
                  {t("channel.sections.trailer")}
                </Text>
                <VideoCard summary={trailer} source={TrafficSource.CHANNEL} hideChannel />
              </Card>
            )
          );
        }
        const shelf = SHELVES[section.kind];
        if (!shelf) return null;
        const title = t(`channel.sections.${shelf}`);
        if (section.kind === ChannelSectionKind.PLAYLISTS)
          return (
            <Shelf
              key={section.kind}
              testID={`channel-shelf-${shelf}`}
              title={title}
              action={<SeeAll onPress={() => onTab("playlists")} />}
              items={section.playlists}
              keyOf={(playlist) => playlist.id}
            >
              {(playlist) => <PlaylistCard playlist={playlist} />}
            </Shelf>
          );
        return (
          <Shelf
            key={section.kind}
            testID={`channel-shelf-${shelf}`}
            title={title}
            action={<SeeAll onPress={() => onTab("videos")} />}
            items={section.videos}
            keyOf={(summary) => summary.id}
          >
            {(summary) => (
              <View style={{ width: SHELF_WIDTH }}>
                <VideoCard
                  summary={summary}
                  source={TrafficSource.CHANNEL}
                  layout="large"
                  width={SHELF_WIDTH}
                  hideChannel
                />
              </View>
            )}
          </Shelf>
        );
      })}
    </View>
  );
}

const SHELF_WIDTH = 240;
