import { useQueryClient } from "@tanstack/react-query";
import { video } from "@tokuly/api";
import { refusedBy } from "@tokuly/core/actions";
import { offeredAudiences, PUBLISHED_FOR } from "@tokuly/core/audience";
import { beingChecked } from "@tokuly/core/media";
import { TINT_CLASS } from "@tokuly/core/tokens/tints";
import {
  formatCount,
  STUDIO_FILTERS,
  type StudioFilter,
  videoKeys,
  writtenViews,
} from "@tokuly/core/video";
import { router } from "expo-router";
import {
  ChartNoAxesColumn,
  Eye,
  EyeOff,
  type LucideIcon,
  MessageSquareText,
  Pencil,
  Play,
  Plus,
  Trash2,
} from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { ChoiceChips } from "#/components/choice-chips";
import { confirm } from "#/components/confirm";
import { FitText } from "#/components/fit-text";
import { UserFace, UserName, useHandleOf, useHeldChannel } from "#/components/identity";
import { FlashList } from "#/components/list";
import { NewButton } from "#/components/new-button";
import { CountBadge, EmptyState, NotRead, notRead } from "#/components/page";
import { useRowMenu } from "#/components/row";
import { useHeldCount } from "#/features/comments/moderation";
import { Nothing } from "#/features/create/nothing";
import { PostsPill } from "#/features/media/posts-pill";
import { useLayout } from "#/lib/layout";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { useWatchedAsset } from "#/lib/withheld";
import { alertError, useVideo } from "../data";
import { Thumbnail } from "../video-card";
import { ChannelPicker } from "./channel-picker";
import { studioVideos, useStudioActions, useStudioChannel, useStudioVideos } from "./data";
import { VideoStateChips } from "./state-chips";

const { ProcessingState, VideoStatus } = video;

/** Who a video can be published for in one tap. A list needs one chosen: that is the editor's. */
const { circle: _, ...ONE_TAP_FOR } = PUBLISHED_FOR;

/**
 * The creator's home: without a channel the three steps to a first video;
 * with one, the channel, the way to upload and every video with its state
 * (its ⋯ for editing, publishing, taking back, deleting).
 */
export function StudioScreen() {
  const { t } = useTranslation("video");
  const { query, channels, channel, maxChannels, select } = useStudioChannel();
  if (notRead(query)) return <NotRead query={query} />;
  const summary = channel?.summary;
  if (!channel || !summary) return <Welcome />;
  return (
    <View className="flex-1 bg-bg" testID="studio-screen">
      <NewButton testID="studio-upload" onPress={() => router.push("/studio/upload")}>
        {t("studio.upload.action")}
      </NewButton>
      <VideoList
        key={summary.id}
        header={
          <View className="gap-4 pb-2">
            <ChannelPicker channels={channels} selectedId={summary.id} onSelect={select} />
            <ChannelCard channel={channel} />
            <Shortcuts more={channels.length < maxChannels} />
          </View>
        }
        channelId={summary.id}
      />
      <PostsPill kind="video" />
    </View>
  );
}

/** The channel the studio works on: its face, handle and numbers. */
function ChannelCard({ channel }: { channel: video.Channel }) {
  const handleOf = useHandleOf();
  const { t, i18n } = useTranslation("video");
  const { colors } = useTheme();
  const { widthClass } = useLayout();
  const summary = useHeldChannel(channel.summary);
  if (!summary) return null;
  return (
    <View testID="studio-channel" className="mx-4 gap-3 rounded-card bg-surface p-4">
      {/* On a phone its name has the card's width, under its picture, as on the web. */}
      <View className={widthClass === "compact" ? "gap-3" : "flex-row items-center gap-3"}>
        <UserFace link={false} channel={summary} size="lg" outlined />
        <View className={widthClass === "compact" ? "gap-0.5" : "flex-1 gap-0.5"}>
          <View className="flex-row flex-wrap items-center gap-2">
            <UserName link={false} channel={summary} size="xl" numberOfLines={2} />
            {channel.viewer?.isDefault && <Chip tone="sun">{t("studio.defaultChannel")}</Chip>}
          </View>
          <Text className="text-sm font-bold text-ink-soft">{handleOf({ channel: summary })}</Text>
          <Text className="text-xs font-bold text-ink-soft">
            {t("channel.subscribers", {
              count: Number(summary.subscriberCount),
              formatted: formatCount(i18n.language, summary.subscriberCount),
            })}
            {" · "}
            {t("card.views", {
              count: Number(channel.viewCount),
              formatted: writtenViews(i18n.language, channel.viewCount, "line"),
            })}
          </Text>
        </View>
      </View>
      <View className="flex-row gap-2">
        <Button
          testID="studio-view-channel"
          size="sm"
          variant="secondary"
          icon={<Eye size={16} color={colors.ink} />}
          onPress={() =>
            router.push({ pathname: "/c/[handle]", params: { handle: summary.handle } })
          }
        >
          {t("studio.viewChannel")}
        </Button>
        <Button
          testID="studio-edit-channel"
          size="sm"
          variant="secondary"
          icon={<Pencil size={16} color={colors.ink} />}
          onPress={() => router.push(`/studio/channels/${summary.id}`)}
        >
          {t("actions.edit")}
        </Button>
      </View>
    </View>
  );
}

/** Where the studio leads besides its videos, as on the web; `more`: another channel may be made. */
function Shortcuts({ more }: { more: boolean }) {
  const { t } = useTranslation("video");
  const held = useHeldCount();
  return (
    <View className="flex-row gap-3 px-4" accessibilityLabel={t("studio.shortcuts")}>
      <Shortcut
        testID="studio-analytics-link"
        tint="sky"
        Icon={ChartNoAxesColumn}
        label={t("studio.analytics.title")}
        onPress={() => router.push("/studio/analytics")}
      />
      <Shortcut
        testID="studio-comments"
        tint="pink"
        Icon={MessageSquareText}
        label={t("studio.comments")}
        badge={held.data}
        onPress={() => router.push("/settings/comments")}
      />
      {more && (
        <Shortcut
          testID="studio-add-channel"
          tint="lime"
          Icon={Plus}
          label={t("studio.addChannel")}
          onPress={() => router.push("/studio/channels/new")}
        />
      )}
    </View>
  );
}

function Shortcut({
  tint,
  Icon,
  label,
  badge = 0,
  onPress,
  testID,
}: {
  tint: "sky" | "pink" | "lime";
  Icon: LucideIcon;
  label: string;
  badge?: number;
  onPress(): void;
  testID: string;
}) {
  const { colors } = useTheme();
  return (
    // Drawn by hand: a tile of three abreast, the web's `Shortcut`.
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={badge > 0 ? `${label} ${badge}` : label}
      onPress={onPress}
      className="min-h-28 flex-1 justify-between rounded-card bg-surface px-2 py-3 active:bg-surface-2"
      style={sticker(colors, "sm")}
    >
      <View className="flex-row items-start justify-between">
        <View
          className={`size-10 items-center justify-center rounded-2xl border-2 border-ink ${TINT_CLASS[tint]}`}
        >
          <Icon size={22} color={tint === "pink" ? "#ffffff" : INK_ON_BRIGHT} />
        </View>
        {badge > 0 && <CountBadge count={badge} />}
      </View>
      <FitText wraps size={14} smallest={9} className="mt-1.5 font-black text-ink">
        {label}
      </FitText>
    </Pressable>
  );
}

/** What someone without a channel sees: the three steps to a first video. */
function Welcome() {
  const { t } = useTranslation("video");
  const steps = ["studio.welcome.step1", "studio.welcome.step2", "studio.welcome.step3"] as const;
  return (
    <View className="flex-1 items-center gap-4 bg-bg px-6 pt-10" testID="studio-welcome">
      <Text className="text-6xl">🎬</Text>
      <View className="w-full">
        <Heading level={1} centered lead={t("studio.welcome.lead")}>
          {t("studio.welcome.title")}
        </Heading>
      </View>
      <View className="w-full gap-3">
        {steps.map((key, index) => (
          <View key={key} className="flex-row items-center gap-3 rounded-2xl bg-surface-2 p-3">
            <View className="size-9 items-center justify-center rounded-full border-2 border-ink bg-lime">
              <Text className="font-black text-[#17122b]">{index + 1}</Text>
            </View>
            <Text className="flex-1 font-bold text-ink">{t(key)}</Text>
          </View>
        ))}
      </View>
      <Button
        center
        testID="studio-create-channel"
        size="lg"
        onPress={() => router.push("/studio/channels/new")}
      >
        {t("studio.welcome.action")}
      </Button>
    </View>
  );
}

/** Every video of a channel, whatever its state, newest first. */
function VideoList({ channelId, header }: { channelId: string; header: React.ReactElement }) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const [filter, setFilter] = useState<StudioFilter>("all");
  /** The video being published: for whom is asked first. */
  const [publishing, setPublishing] = useState<video.VideoSummary | null>(null);
  const list = useStudioVideos(channelId, filter);
  const actions = useStudioActions();
  const videos = studioVideos(list.data);
  const nameOf = (summary: video.VideoSummary) => summary.title || t("studio.overview.untitled");

  const confirmDelete = (summary: video.VideoSummary) =>
    void confirm({
      title: t("studio.confirmDelete", { title: nameOf(summary) }),
      description: t("studio.confirmDeleteBody"),
      confirmLabel: t("actions.delete"),
      danger: true,
      send: () => actions.remove(summary.id).catch(refusedBy(alertError)),
    });
  const menu = (summary: video.VideoSummary): SheetAction[] => [
    {
      key: "edit",
      label: t("actions.edit"),
      icon: <Pencil size={20} color={colors.ink} />,
      onPress: () =>
        router.push({ pathname: "/studio/videos/[videoId]", params: { videoId: summary.shortId } }),
    },
    {
      key: "watch",
      label: t("studio.videos.watch"),
      icon: <Play size={20} color={colors.ink} />,
      onPress: () =>
        router.push({ pathname: "/watch/[videoId]", params: { videoId: summary.shortId } }),
    },
    {
      key: "analytics",
      label: t("studio.editor.tabs.analytics"),
      icon: <ChartNoAxesColumn size={20} color={colors.ink} />,
      onPress: () =>
        router.push({
          pathname: "/studio/videos/[videoId]",
          params: { videoId: summary.shortId, tab: "analytics" },
        }),
    },
    ...(summary.status !== VideoStatus.DRAFT
      ? [
          {
            key: "unpublish",
            label: t("studio.publish.unpublish"),
            icon: <EyeOff size={20} color={colors.ink} />,
            onPress: () => void actions.unpublish(summary.id).catch(alertError),
          },
        ]
      : // A video that failed processing cannot be published.
        summary.processing === ProcessingState.FAILED
        ? []
        : [
            {
              key: "publish",
              label: t("studio.publish.now"),
              icon: <Eye size={20} color={colors.ink} />,
              // One without a title gets it first, in the editor.
              onPress: () =>
                summary.title
                  ? setPublishing(summary)
                  : router.push({
                      pathname: "/studio/videos/[videoId]",
                      params: { videoId: summary.shortId },
                    }),
            },
          ]),
    {
      key: "delete",
      label: t("actions.delete"),
      icon: <Trash2 size={20} color={colors.danger} />,
      destructive: true,
      onPress: () => confirmDelete(summary),
    },
  ];

  return (
    <>
      <FlashList
        data={videos}
        keyExtractor={(summary) => summary.id}
        onEndReached={() => list.hasNextPage && void list.fetchNextPage()}
        ListHeaderComponent={
          <View className="gap-4 pt-4">
            {header}
            <View className="px-4">
              <Heading>{t("studio.videos.title")}</Heading>
            </View>
            <View className="px-4">
              <ChoiceChips<StudioFilter>
                label={t("common:choose.show")}
                testID="studio-filter"
                value={filter}
                onChange={setFilter}
                options={STUDIO_FILTERS.map((value) => ({
                  value,
                  label: t(value === "all" ? "studio.videos.all" : `studio.state.${value}`),
                }))}
              />
            </View>
          </View>
        }
        ListEmptyComponent={
          notRead(list) ? (
            <NotRead query={list} />
          ) : filter === "all" ? (
            <Nothing of="ownVideos" />
          ) : (
            <EmptyState emoji="🔍" title={t("studio.videos.emptyFiltered")} />
          )
        }
        renderItem={({ item }) => (
          <ListedVideo summary={item} name={nameOf(item)} menu={menu(item)} />
        )}
      />
      <ActionSheet
        visible={publishing !== null}
        title={t("audience:title")}
        actions={offeredAudiences(ONE_TAP_FOR).map((key) => ({
          key,
          label: t(`audience:who.${key}.label`),
          onPress: () =>
            publishing && void actions.publish(publishing.id, ONE_TAP_FOR[key]).catch(alertError),
        }))}
        onClose={() => setPublishing(null)}
      />
    </>
  );
}

/** One of them: pressed it opens, and its ⋯ or a long press is the menu. */
function ListedVideo({
  summary,
  name,
  menu,
}: {
  summary: video.VideoSummary;
  name: string;
  menu: SheetAction[];
}) {
  const { t, i18n } = useTranslation("video");
  const { open, more } = useRowMenu({ menu, name, testID: `studio-menu-${summary.shortId}` });
  return (
    <View testID="studio-video" className="flex-row gap-3 px-4 py-2">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={name}
        onPress={() =>
          router.push({
            pathname: "/studio/videos/[videoId]",
            params: { videoId: summary.shortId },
          })
        }
        onLongPress={open}
        className="flex-1 flex-row gap-3"
      >
        <Thumbnail summary={summary} width={128} mine />
        <View className="flex-1 gap-1.5">
          <Text numberOfLines={2} className="text-sm leading-snug font-black text-ink">
            {name}
          </Text>
          <ListedVideoState summary={summary} />
          <Text className="text-xs font-bold text-ink-soft">
            {t("card.views", {
              count: Number(summary.viewCount),
              formatted: writtenViews(i18n.language, summary.viewCount, "line"),
            })}
            {" · "}
            {t("studio.videos.likes", {
              count: Number(summary.likeCount),
              formatted: formatCount(i18n.language, summary.likeCount),
            })}
            {" · "}
            {t("studio.videos.comments", {
              count: Number(summary.commentCount),
              formatted: formatCount(i18n.language, summary.commentCount),
            })}
          </Text>
        </View>
      </Pressable>
      <View className="-my-2 -mr-3 -ml-2 self-start">{more}</View>
    </View>
  );
}

/** The chips of a video in the list. Only the video itself names its upload, so one on its way is read. */
function ListedVideoState({ summary }: { summary: video.VideoSummary }) {
  const queryClient = useQueryClient();
  const processing = summary.processing === ProcessingState.PROCESSING;
  const { data } = useVideo(processing ? summary.shortId : "");
  const asset = useWatchedAsset(
    processing ? data?.studio?.assetId || undefined : undefined,
    () => void queryClient.invalidateQueries({ queryKey: videoKeys.studio }),
  );
  return <VideoStateChips summary={summary} checking={beingChecked(asset)} />;
}
