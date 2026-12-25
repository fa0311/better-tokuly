import { FlashList } from "@shopify/flash-list";
import { useQueryClient } from "@tanstack/react-query";
import { common, video } from "@tokuly/api";
import { playlistTitle, videoKeys } from "@tokuly/core/video";
import { Stack } from "expo-router";
import { Play } from "lucide-react-native";
import { type ReactNode, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import type { SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { useNameOf } from "#/components/identity";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { Sortable, SortableGrip } from "#/components/sortable";
import { toast } from "#/components/toast";
import { CommentThread } from "#/features/comments";
import { errorMessage } from "#/lib/errors";
import { movePlaylistItem, usePlaylist, usePlaylistItems, useSaveTo } from "./data";
import { openVideo, VideoCard } from "./video-card";

const { PlaylistKind, TrafficSource } = video;

/**
 * A playlist: its name and who made it, "play all", and its videos, each
 * played in the list, and the comments of a custom one others can see. The owner takes videos out by holding them (liked
 * videos leave by taking the like back) and puts their own playlists in order
 * by a video's grip; editing the playlist stays on the web.
 */
export function PlaylistScreen({ playlistId }: { playlistId: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("video");
  const queryClient = useQueryClient();
  const playlist = usePlaylist(playlistId);
  const items = usePlaylistItems(playlistId);
  const saveTo = useSaveTo();
  if (notRead(playlist)) return <NotRead query={playlist} />;
  const found = playlist.data;
  if (!found)
    return (
      <View className="flex-1 bg-bg" testID="playlist-not-found">
        <EmptyState emoji="🫥" title={t("playlist.notFound")} body={t("playlist.notFoundBody")} />
      </View>
    );
  const name = playlistTitle(found, t);
  const list = found.shortId || found.id;
  const rows = items.data?.pages.flatMap((page) => page.items.filter((item) => item.video)) ?? [];
  const videos = rows.flatMap((item) => (item.video ? [item.video] : []));
  const removable = found.isOwner && found.kind !== PlaylistKind.LIKED;
  const sortable = found.isOwner && found.kind === PlaylistKind.CUSTOM;
  const remove = async (summary: video.VideoSummary) => {
    if (await saveTo(found.id, summary, false))
      void queryClient.invalidateQueries({ queryKey: videoKeys.playlistItems(playlistId) });
  };
  const menuOf = (summary: video.VideoSummary) =>
    removable
      ? [
          {
            key: "remove",
            label: t("playlist.removeItem"),
            destructive: true,
            onPress: () => void remove(summary),
          },
        ]
      : [];
  const header = (
    <View className="gap-2 px-4 pt-4 pb-3">
      <Text testID="playlist-title" className="text-2xl font-black text-ink">
        {name}
      </Text>
      <Text className="text-sm text-ink-soft">
        {[
          nameOf({ channel: found.channel, user: found.owner }),
          t("playlist.items", { count: found.itemCount }),
        ]
          .filter(Boolean)
          .join(" · ")}
      </Text>
      {found.description ? <Text className="text-ink">{found.description}</Text> : null}
      {found.kind === PlaylistKind.LIKED ? (
        <Text className="text-xs text-ink-soft">{t("playlist.likedHint")}</Text>
      ) : null}
      {videos[0] ? (
        <Button
          testID="playlist-play-all"
          icon={<Play color="white" size={18} />}
          onPress={() => videos[0] && openVideo(videos[0], TrafficSource.PLAYLIST, list)}
        >
          {t("playlist.playAll")}
        </Button>
      ) : null}
    </View>
  );
  // A custom playlist others can see is commented on, as on the web.
  const footer =
    found.kind === PlaylistKind.CUSTOM &&
    found.visibility !== common.Visibility.PRIVATE &&
    found.visibility !== common.Visibility.UNSPECIFIED ? (
      <View className="px-4 pt-6 pb-10">
        <CommentThread subject={{ type: common.SubjectType.PLAYLIST, id: found.id }} />
      </View>
    ) : null;
  const empty = notRead(items) ? (
    <NotRead query={items} />
  ) : (
    <EmptyState
      emoji="📂"
      title={t("playlist.empty")}
      body={found.isOwner ? t("playlist.emptyOwnerBody") : undefined}
    />
  );

  if (sortable)
    return (
      <View className="flex-1 bg-bg" testID="playlist-screen">
        <Stack.Screen options={{ title: name }} />
        <SortablePlaylist
          playlistKey={playlistId}
          playlistId={found.id}
          rows={rows}
          header={header}
          footer={footer}
          empty={empty}
          list={list}
          menuOf={menuOf}
          readAll={() => {
            if (items.hasNextPage && !items.isFetchingNextPage) void items.fetchNextPage();
          }}
        />
      </View>
    );
  return (
    <View className="flex-1 bg-bg" testID="playlist-screen">
      <Stack.Screen options={{ title: name }} />
      <FlashList
        data={videos}
        keyExtractor={(summary) => summary.id}
        onEndReached={() => items.hasNextPage && void items.fetchNextPage()}
        ListHeaderComponent={header}
        ListEmptyComponent={empty}
        ListFooterComponent={footer}
        renderItem={({ item }) => (
          <VideoCard
            summary={item}
            source={TrafficSource.PLAYLIST}
            list={list}
            menu={menuOf(item)}
          />
        )}
      />
    </View>
  );
}

/**
 * The owner's own playlist: every page read (a video moves among all of them), each video held by
 * its grip to move it; the new place is saved at once.
 */
function SortablePlaylist({
  playlistKey,
  playlistId,
  rows,
  header,
  footer,
  empty,
  list,
  menuOf,
  readAll,
}: {
  playlistKey: string;
  playlistId: string;
  rows: video.PlaylistItem[];
  header: ReactNode;
  footer: ReactNode;
  empty: ReactNode;
  list: string;
  menuOf(summary: video.VideoSummary): SheetAction[];
  readAll(): void;
}) {
  const { t } = useTranslation("video");
  const queryClient = useQueryClient();
  useEffect(() => readAll());
  return (
    <ScrollView>
      {header}
      {rows.length === 0 ? (
        empty
      ) : (
        <>
          <Text className="px-4 pb-1 text-xs font-bold text-ink-faint">
            {t("playlist.reorderHint")}
          </Text>
          <Sortable
            testID="playlist-items"
            items={rows}
            getKey={(row) => row.video?.id ?? ""}
            grab="handle"
            gap={0}
            onReorder={(next, { to }) =>
              void movePlaylistItem(queryClient, {
                key: playlistKey,
                playlistId,
                items: next,
                to,
              }).catch((error) => toast.error(errorMessage(error, { namespace: "video" })))
            }
          >
            {(row) =>
              row.video && (
                <View className="bg-bg">
                  <VideoCard
                    summary={row.video}
                    source={TrafficSource.PLAYLIST}
                    list={list}
                    menu={menuOf(row.video)}
                    leading={
                      <SortableGrip label={t("playlist.move", { title: row.video.title })} />
                    }
                  />
                </View>
              )
            }
          </Sortable>
        </>
      )}
      {footer}
    </ScrollView>
  );
}
