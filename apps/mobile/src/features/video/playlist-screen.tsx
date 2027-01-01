import { useQueryClient } from "@tanstack/react-query";
import { common, toMillis, video } from "@tokuly/api";
import { audienceOf, PLAYLIST_FOR } from "@tokuly/core/audience";
import { dropPlaylist, formatAge, playlistTitle, videoKeys } from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { Image } from "expo-image";
import { router, Stack } from "expo-router";
import { ListVideo, ListX, Pencil, Play, Trash2 } from "lucide-react-native";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { type ScrollViewInstance, StyleSheet, Text, View } from "react-native";
import type { SheetAction } from "#/components/action-sheet";
import { AUDIENCE_ICONS } from "#/components/audience-field";
import { Button } from "#/components/button";
import { Held, HeldBack, HeldScope } from "#/components/held";
import { UserName } from "#/components/identity";
import { PagePlace } from "#/components/keep-place";
import { FlashList, useListScroller } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, Gone, NotRead, notRead, Spinner } from "#/components/page";
import { useRowMenu } from "#/components/row";
import { ScrollView } from "#/components/scroll-view";
import { Sortable, SortableGrip } from "#/components/sortable";
import { toast } from "#/components/toast";
import { CommentThread } from "#/features/comments";
import {
  ContentActions,
  MoreAction,
  SaveAction,
  ShareAction,
} from "#/features/engagement/content-actions";
import { useWrite } from "#/features/session/use-write";
import { errorMessage } from "#/lib/errors";
import { useLeavesOnceGone } from "#/lib/once-gone";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { movePlaylistItem, usePlaylist, usePlaylistItems, useSaveTo } from "./data";
import { PlaylistForm } from "./playlist-form";
import { openVideo, VideoCard } from "./video-card";

const { PlaylistKind, TrafficSource } = video;

/**
 * A playlist: its name and who made it, "play all", and its videos, each
 * played in the list; one others can see is shared, kept, reported and commented on. The owner
 * changes and deletes their own playlists, takes videos out by a video's menu (liked videos leave by
 * taking the like back) and puts them in order by a video's grip.
 */
export function PlaylistScreen({ playlistId }: { playlistId: string }) {
  const { t, i18n } = useTranslation(["video", "audience"]);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const playlist = usePlaylist(playlistId);
  const { shown: found, leaving, leave } = useLeavesOnceGone(playlist.data ?? undefined);
  const items = usePlaylistItems(playlistId);
  const saveTo = useSaveTo();
  const place = useListScroller<video.VideoSummary>();
  const [editing, setEditing] = useState(false);
  const removePlaylist = useWrite({
    scope: `playlist-${playlistId}`,
    namespace: "video",
    once: true,
    send: (account, id: string) =>
      account.api.service(video.PlaylistService).deletePlaylist({ playlistId: id }),
    done: () => {
      if (found) dropPlaylist(queryClient, found.id);
      say(VIDEO_ANSWERS, "playlist.toast.deleted");
      leave(() => router.dismissTo("/watch/library"));
    },
  });
  const onward = (
    <Button onPress={() => router.replace("/watch/library")}>{t("playlist.toList")}</Button>
  );
  if (!found || (!leaving && notRead(playlist)))
    return (
      <>
        <Stack.Screen options={{ title: t("playlist.title") }} />
        {notRead(playlist) ? <NotRead query={playlist} gone={onward} /> : <Gone action={onward} />}
      </>
    );
  const name = playlistTitle(found, t);
  const list = found.shortId || found.id;
  const rows = items.data?.pages.flatMap((page) => page.items.filter((item) => item.video)) ?? [];
  const videos = rows.flatMap((item) => (item.video ? [item.video] : []));
  const removable = found.isOwner && found.kind !== PlaylistKind.LIKED;
  const custom = found.kind === PlaylistKind.CUSTOM;
  const sortable = found.isOwner && custom;
  const audience = audienceOf(PLAYLIST_FOR, found.visibility);
  // Only a custom playlist others can see is shared, kept and commented on, as on the web.
  const shown = custom && audience !== undefined && audience !== "private";
  const cover = pictureUrl(found.thumbnail ?? videos[0]?.thumbnail, 400);
  const AudienceIcon = audience && AUDIENCE_ICONS[audience];
  const subject = { type: common.SubjectType.PLAYLIST, id: found.id };
  const remove = async (summary: video.VideoSummary) => {
    if (
      await saveTo(found.id, summary, false, () => say(VIDEO_ANSWERS, "playlist.toast.itemRemoved"))
    )
      void queryClient.invalidateQueries({ queryKey: videoKeys.playlistItems(playlistId) });
  };
  const menuOf = (summary: video.VideoSummary) =>
    removable
      ? [
          {
            key: "remove",
            label: t("playlist.removeItem"),
            icon: <ListX size={20} color={colors.ink} />,
            onPress: () => void remove(summary),
          },
        ]
      : [];
  // Changing and deleting are in the page's own menu, as on the web.
  const own = sortable ? (
    <PageMenu
      name={name}
      actions={[
        {
          key: "edit",
          label: t("actions.edit"),
          icon: <Pencil size={20} color={colors.ink} />,
          onPress: () => setEditing(true),
        },
        {
          key: "delete",
          label: t("actions.delete"),
          icon: <Trash2 size={20} color={colors["word-danger"]} />,
          destructive: true,
          onPress: () =>
            removePlaylist.ask(
              {
                title: t("playlist.confirmDelete", { name }),
                description: t("playlist.confirmDeleteBody"),
                confirmLabel: t("actions.delete"),
                danger: true,
              },
              found.id,
            ),
        },
      ]}
    />
  ) : null;
  const header = (
    <View className="gap-2 px-4 pt-4 pb-3">
      {/* Its picture, or its first video's: the room is there before it. */}
      <View
        testID="playlist-cover"
        className="mb-1 aspect-video items-center justify-center overflow-hidden rounded-2xl bg-surface-3"
        style={
          found.thumbnail?.dominantColor
            ? { backgroundColor: found.thumbnail.dominantColor }
            : undefined
        }
      >
        {cover ? (
          <Image source={cover} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <ListVideo size={40} color={colors["ink-faint"]} />
        )}
      </View>
      <Text testID="playlist-title" className="text-2xl font-black text-ink">
        {name}
      </Text>
      {found.channel || found.owner ? (
        <View testID="playlist-owner" className="flex-row">
          <UserName
            {...(found.channel ? { channel: found.channel } : { user: found.owner })}
            className="text-sm font-bold text-ink-soft"
          />
        </View>
      ) : null}
      <Text className="text-sm text-ink-soft">
        {[
          t("playlist.items", { count: found.itemCount }),
          custom &&
            found.updatedAt &&
            t("playlist.updated", { age: formatAge(i18n, toMillis(found.updatedAt)) }),
        ]
          .filter(Boolean)
          .join(" · ")}
      </Text>
      {custom && AudienceIcon ? (
        <View testID="playlist-audience" className="flex-row items-center gap-1.5">
          <AudienceIcon size={14} color={colors["ink-soft"]} />
          <Text className="text-sm text-ink-soft">{t(`audience:who.${audience}.label`)}</Text>
        </View>
      ) : null}
      {found.description ? <Text className="text-ink">{found.description}</Text> : null}
      {found.kind === PlaylistKind.LIKED ? (
        <Text className="text-sm text-ink-soft">{t("playlist.likedHint")}</Text>
      ) : null}
      {videos[0] || (items.isLoading && found.itemCount > 0) ? (
        // The way to the first of them, once they are there.
        <Button
          disabled={!videos[0]}
          testID="playlist-play-all"
          icon={<Play color={colors["on-brand"]} size={18} />}
          onPress={() => videos[0] && openVideo(videos[0], TrafficSource.PLAYLIST, list)}
        >
          {t("playlist.playAll")}
        </Button>
      ) : null}
      {shown ? (
        <ContentActions>
          <ShareAction subject={subject} title={name} testID="playlist-share" />
          <SaveAction subject={subject} testID="playlist-save" />
          <MoreAction
            subject={subject}
            label={name}
            report={!found.isOwner}
            testID="playlist-more"
          />
        </ContentActions>
      ) : null}
      {editing ? (
        <PlaylistForm
          playlist={found}
          onClose={() => setEditing(false)}
          onSaved={(saved) => queryClient.setQueryData(videoKeys.playlist(playlistId), saved)}
        />
      ) : null}
    </View>
  );
  const footer = shown ? (
    <HeldBack className="px-4 pt-6 pb-10">
      <CommentThread subject={subject} />
    </HeldBack>
  ) : null;
  const empty = notRead(items) ? (
    <NotRead
      query={items}
      loading={
        <Held>
          <Spinner />
        </Held>
      }
    />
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
        <HeldScope>
          <Stack.Screen options={{ title: name, headerRight: () => own }} />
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
        </HeldScope>
      </View>
    );
  return (
    <View className="flex-1 bg-bg" testID="playlist-screen">
      <HeldScope>
        <Stack.Screen options={{ title: name }} />
        <PagePlace scroller={place.scroller}>
          <FlashList
            testID="playlist-list"
            ref={place.list}
            data={videos}
            keyExtractor={(summary) => summary.id}
            onEndReached={() => loadMore(items)}
            ListHeaderComponent={header}
            ListEmptyComponent={empty}
            ListFooterComponent={
              <>
                <LoadMore query={items} />
                {footer}
              </>
            }
            renderItem={({ item, index }) => (
              <VideoCard
                summary={item}
                source={TrafficSource.PLAYLIST}
                list={list}
                menu={menuOf(item)}
                leading={
                  <Text className="w-6 text-center text-xs font-bold text-ink-faint">
                    {index + 1}
                  </Text>
                }
              />
            )}
          />
        </PagePlace>
      </HeldScope>
    </View>
  );
}

/** The ⋯ at the page's title, and what it opens. */
function PageMenu({ name, actions }: { name: string; actions: SheetAction[] }) {
  return useRowMenu({ name, menu: actions, testID: "playlist" }).more;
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
  const scroller = useRef<ScrollViewInstance>(null);
  return (
    <PagePlace scroller={scroller}>
      <ScrollView ref={scroller}>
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
    </PagePlace>
  );
}
