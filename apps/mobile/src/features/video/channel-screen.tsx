import { useInfiniteQuery } from "@tanstack/react-query";
import {
  common,
  type live,
  type shorts,
  shorts as shortsApi,
  toDate,
  toMillis,
  video,
} from "@tokuly/api";
import { formatDate } from "@tokuly/core/format";
import { shownAddress } from "@tokuly/core/hosts";
import { channelStreamOrder } from "@tokuly/core/live";
import { formatCount } from "@tokuly/core/video";
import { router } from "expo-router";
import { Clapperboard, Plus } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, Text, View } from "react-native";
import { BeingChecked, OwnFace } from "#/components/being-checked";
import { Button } from "#/components/button";
import { ChoiceChips } from "#/components/choice-chips";
import { UserName, UserRow, useHandleOf, useHeldChannel, useNameOf } from "#/components/identity";
import { FlashList } from "#/components/list";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, NotRead, notRead } from "#/components/page";
import {
  ProfileCount,
  ProfileCounts,
  ProfileHandle,
  ProfileHeader,
  ProfileMoreButton,
} from "#/components/profile";
import { Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { TextLinkCard } from "#/features/engagement/link-card";
import { useSubjectMenu } from "#/features/engagement/subject-menu";
import { ClipStrip } from "#/features/live/clips";
import { useChannelStreams } from "#/features/live/data";
import { StreamCard } from "#/features/live/parts";
import { listQuery } from "#/features/shorts/data";
import { ShortTile, useShortTiles, watch } from "#/features/shorts/grid";
import { useLayout } from "#/lib/layout";
import { pictureUrl } from "#/lib/picture";
import { useTheme } from "#/lib/theme";
import { useOwnPicture } from "#/lib/withheld";
import { ChannelHome } from "./channel-home";
import {
  useChannelPage,
  useChannelPlaylists,
  useChannelSubscribers,
  useChannelVideos,
} from "./data";
import { PlaylistRow } from "./playlist-row";
import { SubscribeButton } from "./subscribe-button";
import { VideoCard } from "./video-card";

const { ChannelVideoSort, TrafficSource, VideoOrigin } = video;
const { ChannelShortSort } = shortsApi;

const TABS = ["home", "videos", "shorts", "live", "playlists", "about", "subscribers"] as const;
type Tab = (typeof TABS)[number];

const SORTS = [
  { sort: ChannelVideoSort.NEWEST, key: "newest" },
  { sort: ChannelVideoSort.POPULAR, key: "popular" },
  { sort: ChannelVideoSort.OLDEST, key: "oldest" },
] as const;

const ORIGINS = [
  { origin: VideoOrigin.UNSPECIFIED, key: "all" },
  { origin: VideoOrigin.UPLOAD, key: "uploads" },
  { origin: VideoOrigin.LIVE_ARCHIVE, key: "liveArchives" },
] as const;

const SHORT_SORTS = [
  { sort: ChannelShortSort.LATEST, key: "latest" },
  { sort: ChannelShortSort.POPULAR, key: "popular" },
] as const;

type Row =
  | { kind: "video"; video: video.VideoSummary }
  | { kind: "shorts"; shorts: shorts.Short[] }
  | { kind: "stream"; stream: live.StreamSummary }
  | { kind: "playlist"; playlist: video.Playlist }
  | { kind: "subscriber"; subscriber: video.Subscriber }
  | { kind: "home" }
  | { kind: "about" };

/**
 * `/c/<handle>` (`?tab=` opens a tab other than the home): the channel's banner, face and numbers, subscribe, and its
 * home (featured video and shelves), videos (newest, popular, oldest; uploads, live archives), shorts (newest, most viewed), streams with the clips cut from it, public
 * playlists and about tab; its owner also who subscribes. The owner edits it in the studio.
 */
export function ChannelScreen({ handle, tab: initial }: { handle: string; tab?: string }) {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("video");
  const { t: tLive } = useTranslation("live");
  const { t: tShorts } = useTranslation("shorts");
  const { colors } = useTheme();
  const { width } = useLayout();
  const { columns } = useShortTiles();
  const page = useChannelPage(handle);
  const channel = page.data?.channel;
  const summary = useHeldChannel(channel?.summary);
  const isOwner = channel?.viewer?.isOwner ?? false;
  const ownBanner = useOwnPicture(channel?.banner, isOwner);
  const [tab, setTab] = useState<Tab>(TABS.find((key) => key === initial) ?? "home");
  const [sort, setSort] = useState<video.ChannelVideoSort>(ChannelVideoSort.NEWEST);
  const [origin, setOrigin] = useState<video.VideoOrigin>(VideoOrigin.UNSPECIFIED);
  const videos = useChannelVideos(handle, tab === "videos" ? summary?.id : undefined, sort, origin);
  const playlists = useChannelPlaylists(handle, tab === "playlists" ? summary?.id : undefined);
  const streams = useChannelStreams(tab === "live" ? (summary?.id ?? "") : "");
  const subscribers = useChannelSubscribers(
    tab === "subscribers" && isOwner ? summary?.id : undefined,
  );
  const [shortSort, setShortSort] = useState<shorts.ChannelShortSort>(ChannelShortSort.LATEST);
  const shortContext = { kind: "channel", key: handle } as const;
  const channelShorts = useInfiniteQuery({
    ...listQuery(shortContext, { sort: shortSort }),
    enabled: tab === "shorts",
  });

  const more = useSubjectMenu(
    { type: common.SubjectType.CHANNEL, id: summary?.id ?? "" },
    { title: nameOf({ channel: summary }), report: !isOwner },
  );

  if (notRead(page) || !channel || !summary)
    return (
      <View className="flex-1 bg-bg">
        <NotRead testID="channel-failed" query={page} namespace="video" />
      </View>
    );

  const rows: Row[] =
    tab === "videos"
      ? (videos.data?.pages.flatMap((p) => p.videos) ?? []).map((entry) => ({
          kind: "video",
          video: entry,
        }))
      : tab === "shorts"
        ? chunk(
            channelShorts.data?.pages.flatMap((p) => p.entries.map((entry) => entry.short)) ?? [],
            columns,
          ).map((row) => ({ kind: "shorts", shorts: row }))
        : tab === "live"
          ? channelStreamOrder(streams.data?.pages.flatMap((p) => p.streams) ?? []).map(
              (stream) => ({ kind: "stream", stream }),
            )
          : tab === "playlists"
            ? (playlists.data?.pages.flatMap((p) => p.playlists) ?? []).map((entry) => ({
                kind: "playlist",
                playlist: entry,
              }))
            : tab === "subscribers"
              ? (subscribers.data?.pages.flatMap((p) => p.subscribers) ?? []).map((subscriber) => ({
                  kind: "subscriber",
                  subscriber,
                }))
              : [{ kind: tab }];
  const active =
    tab === "about" || tab === "home"
      ? null
      : { videos, shorts: channelShorts, live: streams, playlists, subscribers }[tab];
  const banner = pictureUrl(channel.banner, width);

  return (
    <View className="flex-1 bg-bg" testID="channel-screen">
      <FlashList
        data={rows}
        keyExtractor={(row, index) =>
          row.kind === "video"
            ? row.video.id
            : row.kind === "stream"
              ? row.stream.id
              : row.kind === "playlist"
                ? row.playlist.id
                : row.kind === "subscriber"
                  ? (row.subscriber.user?.id ?? `${index}`)
                  : row.kind === "shorts"
                    ? (row.shorts[0]?.id ?? `${index}`)
                    : `${index}`
        }
        onEndReached={() => active && loadMore(active)}
        ListHeaderComponent={
          <View className="gap-3 pb-3">
            <ProfileHeader
              banner={{
                url: banner,
                onError: ownBanner.onError,
                over: ownBanner.withheld && <BeingChecked />,
                color: channel.banner?.dominantColor || summary.icon?.dominantColor,
              }}
              // The channel's own page: its face and name are not links to it.
              face={<OwnFace mine={isOwner} link={false} channel={summary} size="xl" outlined />}
              name={<UserName testID="channel-name" link={false} channel={summary} size="xl" />}
              handle={<ProfileHandle text={handleOf({ channel: summary })} />}
              bio={
                channel.description ? (
                  <Pressable
                    testID="channel-bio"
                    accessibilityRole="link"
                    onPress={() => setTab("about")}
                    hitSlop={{ top: 12, bottom: 12 }}
                  >
                    <Text numberOfLines={1} className="text-sm text-ink-soft">
                      {channel.description.split("\n")[0]}
                    </Text>
                  </Pressable>
                ) : undefined
              }
              counts={
                <ProfileCounts>
                  <ProfileCount
                    testID="subscriber-count"
                    value={formatCount(i18n.language, summary.subscriberCount)}
                    label={t("channel.subscribersLabel", {
                      count: Number(summary.subscriberCount),
                    })}
                  />
                  <ProfileCount
                    value={formatCount(i18n.language, channel.videoCount)}
                    label={t("channel.videosLabel", { count: Number(channel.videoCount) })}
                    onPress={() => setTab("videos")}
                  />
                </ProfileCounts>
              }
              primary={
                isOwner ? (
                  <Button
                    testID="channel-edit"
                    block
                    onPress={() => router.push(`/studio/channels/${summary.id}`)}
                  >
                    {t("channel.edit")}
                  </Button>
                ) : (
                  <SubscribeButton
                    channel={summary}
                    subscribed={channel.viewer?.subscribed ?? false}
                    notificationLevel={channel.viewer?.notificationLevel}
                    size="md"
                    block
                  />
                )
              }
              secondary={
                isOwner && (
                  <Button
                    testID="channel-studio"
                    block
                    variant="secondary"
                    icon={<Clapperboard size={18} color={colors.ink} />}
                    onPress={() => router.push("/studio")}
                  >
                    {t("studio.title")}
                  </Button>
                )
              }
              more={
                <>
                  <ProfileMoreButton actions={more.actions} title={nameOf({ channel: summary })} />
                  {more.sheets}
                </>
              }
              tabs={
                <Tabs
                  testID="channel-tab"
                  value={tab}
                  onChange={setTab}
                  items={TABS.filter((key) => key !== "subscribers" || isOwner).map((key) => ({
                    value: key,
                    label:
                      key === "shorts"
                        ? tShorts("channel.tab")
                        : key === "live"
                          ? tLive("channel.tab")
                          : t(`channel.tabs.${key}`),
                  }))}
                />
              }
            />
            {tab === "videos" ? (
              <>
                <SortChips
                  items={SORTS.map((entry) => ({
                    value: entry.sort,
                    label: t(`channel.sort.${entry.key}`),
                  }))}
                  value={sort}
                  onChange={setSort}
                />
                <View className="px-4">
                  <ChoiceChips<video.VideoOrigin>
                    wrap
                    testID="channel-origin"
                    label={t("common:choose.show")}
                    options={ORIGINS.map((entry) => ({
                      value: entry.origin,
                      label: t(`channel.origin.${entry.key}`),
                    }))}
                    value={origin}
                    onChange={setOrigin}
                  />
                </View>
              </>
            ) : tab === "shorts" ? (
              <SortChips
                items={SHORT_SORTS.map((entry) => ({
                  value: entry.sort,
                  label: tShorts(`channel.sort.${entry.key}`),
                }))}
                value={shortSort}
                onChange={setShortSort}
                end={isOwner ? <PostShort label={tShorts("channel.post")} /> : null}
              />
            ) : tab === "subscribers" && rows.length > 0 ? (
              <Text className="px-4 text-sm font-bold text-ink-soft">
                {t("channel.subscribersLead")}
              </Text>
            ) : null}
          </View>
        }
        ListFooterComponent={
          <View className="gap-4 pb-6">
            {active && rows.length > 0 ? <LoadMore query={active} /> : null}
            {tab === "live" ? (
              <View className="px-4">
                <ClipStrip of="channel" id={summary.id} />
              </View>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          active && notRead(active) ? (
            <NotRead
              testID="channel-tab-failed"
              query={active}
              namespace={tab === "shorts" || tab === "live" ? tab : "video"}
            />
          ) : tab === "videos" ? (
            isOwner && origin === VideoOrigin.UNSPECIFIED ? (
              <Nothing of="ownChannel" />
            ) : (
              <EmptyState emoji="🌱" title={t("channel.noVideos")} />
            )
          ) : tab === "shorts" ? (
            isOwner ? (
              <Nothing of="ownShorts" />
            ) : (
              <EmptyState emoji="⚡" title={tShorts("channel.empty")} />
            )
          ) : tab === "live" ? (
            <EmptyState
              emoji="📡"
              title={tLive("channel.emptyTitle")}
              body={tLive("channel.emptyBody")}
            />
          ) : tab === "subscribers" ? (
            <EmptyState
              emoji="🫶"
              title={t("channel.noSubscribers")}
              body={t("channel.noSubscribersBody")}
            />
          ) : (
            <EmptyState
              emoji="📼"
              title={t("channel.noPlaylists")}
              body={isOwner ? t("channel.noPlaylistsOwnerBody") : undefined}
            />
          )
        }
        renderItem={({ item }) =>
          item.kind === "video" ? (
            <VideoCard summary={item.video} source={TrafficSource.CHANNEL} hideChannel />
          ) : item.kind === "shorts" ? (
            <View className="flex-row px-0.5">
              {item.shorts.map((short) => (
                <ShortTile
                  key={short.id}
                  short={short}
                  onPress={() => watch(shortContext, short, shortSort)}
                />
              ))}
            </View>
          ) : item.kind === "stream" ? (
            <View className="px-4 pb-5">
              <StreamCard summary={item.stream} />
            </View>
          ) : item.kind === "playlist" ? (
            <PlaylistRow playlist={item.playlist} />
          ) : item.kind === "subscriber" ? (
            <UserRow user={item.subscriber.user} outlined>
              <Text className="text-xs font-bold text-ink-soft">
                {formatDate(i18n.language, toDate(item.subscriber.subscribedAt), "dateNumeric")}
              </Text>
            </UserRow>
          ) : item.kind === "home" ? (
            <ChannelHome page={page.data} onTab={setTab} />
          ) : (
            <About channel={channel} />
          )
        }
      />
    </View>
  );
}

/** The shorts in rows of tiles. */
function chunk(list: shorts.Short[], size: number): shorts.Short[][] {
  const rows: shorts.Short[][] = [];
  for (let at = 0; at < list.length; at += size) rows.push(list.slice(at, at + size));
  return rows;
}

/** A tab's order (新着, 人気…), as chips, and what goes at the row's end. */
function SortChips<T extends number>({
  items,
  value,
  onChange,
  end,
}: {
  items: { value: T; label: string }[];
  value: T;
  onChange(value: T): void;
  end?: ReactNode;
}) {
  const { t } = useTranslation();
  return (
    <View className="flex-row items-center gap-2 px-4">
      <ChoiceChips
        wrap
        label={t("common:choose.order")}
        options={items}
        value={value}
        onChange={onChange}
      />
      {end ? <View className="ml-auto">{end}</View> : null}
    </View>
  );
}

/** The owner's way to post a short from their channel's shorts. */
function PostShort({ label }: { label: string }) {
  const { colors } = useTheme();
  return (
    <Button
      testID="channel-post-short"
      size="sm"
      icon={<Plus size={16} color={colors["on-brand"]} />}
      onPress={() => router.push("/shorts/new")}
    >
      {label}
    </Button>
  );
}

function About({ channel }: { channel: video.Channel }) {
  const { t, i18n } = useTranslation("video");
  const summary = useHeldChannel(channel.summary);
  const created = channel.createdAt ? new Date(toMillis(channel.createdAt)) : undefined;
  const stat = (label: string, value: string) => (
    <View className="flex-row justify-between py-1">
      <Text className="text-ink-soft">{label}</Text>
      <Text className="font-black text-ink">{value}</Text>
    </View>
  );
  return (
    <View testID="channel-about" className="gap-4 px-4 pt-2 pb-10">
      <View className="gap-1">
        <Text className="font-black text-ink">{t("channel.about.description")}</Text>
        <Text className="leading-relaxed text-ink">
          {channel.description || t("channel.about.noDescription")}
        </Text>
        <TextLinkCard text={channel.description} preview={channel.linkPreview} />
      </View>
      {channel.links.length > 0 ? (
        <View className="gap-1">
          <Text className="font-black text-ink">{t("channel.about.links")}</Text>
          {channel.links.map((link) => (
            <Text
              key={link.url}
              accessibilityRole="link"
              onPress={() => void Linking.openURL(link.url)}
              className="font-bold text-brand"
            >
              {link.title || shownAddress(link.url)}
            </Text>
          ))}
        </View>
      ) : null}
      <View className="rounded-card bg-surface-2 px-4 py-3">
        <Text className="pb-1 font-black text-ink">{t("channel.about.stats")}</Text>
        {stat(
          t("channel.about.subscribers"),
          formatCount(i18n.language, summary?.subscriberCount ?? 0n),
        )}
        {stat(t("channel.about.videos"), formatCount(i18n.language, channel.videoCount))}
        {stat(t("channel.about.views"), formatCount(i18n.language, channel.viewCount))}
        {created
          ? stat(t("channel.about.joined"), formatDate(i18n.language, created, "dateLong"))
          : null}
      </View>
    </View>
  );
}
