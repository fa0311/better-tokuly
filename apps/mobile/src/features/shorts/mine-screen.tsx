import { useMutation, useQueryClient } from "@tanstack/react-query";
import { shorts } from "@tokuly/api";
import { audienceOf, PUBLISHED_FOR } from "@tokuly/core/audience";
import { compactCount } from "@tokuly/core/engagement";
import { AssetFailedError } from "@tokuly/core/errors";
import { beingChecked } from "@tokuly/core/media";
import { MAX_SECONDS, patchShortEverywhere, shortKeys } from "@tokuly/core/shorts";
import { SHORTS_ANSWERS } from "@tokuly/core/shorts/answers";
import { numbersHref } from "@tokuly/core/video/numbers";
import { router } from "expo-router";
import {
  BarChart3,
  ChartNoAxesColumn,
  EllipsisVertical,
  Eye,
  Heart,
  MessageCircle,
  Pencil,
  Pin,
  PinOff,
  Play,
  Trash2,
} from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Card, Chip } from "#/components/card";
import { ChoiceChips } from "#/components/choice-chips";
import { IconButton } from "#/components/icon-button";
import { LoadMore, loadMore } from "#/components/load-more";
import { NewButton } from "#/components/new-button";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { FlatList } from "#/components/scroll-view";
import { SteadyText } from "#/components/steady-text";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { PostsPill } from "#/features/media/posts-pill";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { ChannelPicker } from "#/features/video/studio/channel-picker";
import { useStudioChannel } from "#/features/video/studio/data";
import { errorMessage } from "#/lib/errors";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { useWatchedAsset } from "#/lib/withheld";
import { ShortCover } from "./cover";
import { useMyShorts } from "./data";
import { useDeleteShort } from "./delete-short";
import { watch } from "./grid";

const { ShortStatus } = shorts;

const sayWhy = (error: unknown) => toast.error(errorMessage(error, { namespace: "shorts" }));

const STATUS: Partial<Record<shorts.ShortStatus, { key: string; box: string; ink: string }>> = {
  [ShortStatus.PUBLISHED]: { key: "published", box: "bg-lime", ink: INK_ON_BRIGHT },
  [ShortStatus.FAILED]: { key: "failed", box: "bg-danger", ink: INK_ON_BRIGHT },
};
const PROCESSING = { key: "processing", box: "bg-sun", ink: INK_ON_BRIGHT };

/**
 * `/shorts/studio`: everything the creator posted, in every state, newest first: the ones on
 * their way up on top, then each with where it stands, its counts and what can be done with it.
 */
export function MyShortsScreen() {
  const { t } = useTranslation("shorts");
  const { colors } = useTheme();
  const myId = useMe()?.user?.id ?? "";
  // Unread is quiet: the list is then of all the channels, and says itself when it was not read.
  const { query: channelsQuery, channels, channel, select } = useStudioChannel();
  const [allChannels, setAllChannels] = useState(false);
  const [status, setStatus] = useState<shorts.ShortStatus>(ShortStatus.UNSPECIFIED);
  const channelId = allChannels ? "" : (channel?.summary?.id ?? "");
  const list = useMyShorts(channelId, status, !channelsQuery.isPending);
  const items = list.data?.pages.flatMap((page) => page.shorts) ?? [];
  const [menuFor, setMenuFor] = useState<shorts.Short | null>(null);
  const pin = usePin();
  const askDelete = useDeleteShort();
  const everything = status === ShortStatus.UNSPECIFIED;

  const edit = (short: shorts.Short) => router.push(`/shorts/studio/${short.shortId}`);
  const menu = (short: shorts.Short): SheetAction[] => [
    {
      key: "edit",
      label: t("studio.edit"),
      icon: <Pencil size={20} color={colors.ink} />,
      onPress: () => edit(short),
    },
    ...(short.status === ShortStatus.PUBLISHED
      ? [
          {
            key: "watch",
            label: t("studio.watch"),
            icon: <Play size={20} color={colors.ink} />,
            onPress: () => watch({ kind: "user", key: myId }, short),
          },
          {
            key: "numbers",
            label: t("studio.numbers"),
            icon: <BarChart3 size={20} color={colors.ink} />,
            onPress: () => router.push(numbersHref({ kind: "shorts", short: short.shortId })),
          },
          {
            key: "pin",
            label: t(short.pinned ? "studio.unpin" : "studio.pin"),
            icon: short.pinned ? (
              <PinOff size={20} color={colors.ink} />
            ) : (
              <Pin size={20} color={colors.ink} />
            ),
            onPress: () => pin.mutate(short),
          },
        ]
      : []),
    {
      key: "delete",
      label: t("studio.delete"),
      icon: <Trash2 size={20} color={colors["word-danger"]} />,
      destructive: true,
      onPress: () => askDelete(short),
    },
  ];

  return (
    <View className="flex-1 bg-bg" testID="my-shorts">
      <NewButton
        testID="shorts-post"
        beside={<Analytics />}
        onPress={() => router.push("/shorts/new")}
      >
        {t("studio.post")}
      </NewButton>
      <FlatList
        data={items}
        keyExtractor={(short) => short.id}
        contentContainerClassName="gap-3 pb-10"
        onEndReached={() => loadMore(list)}
        refreshControl={<PullRefreshControl refresh={() => list.refetch()} />}
        ListHeaderComponent={
          <View className="gap-3 pt-3">
            <ChannelPicker
              channels={channels}
              selectedId={channelId}
              allLabel={t("studio.allChannels")}
              onSelect={(id) => {
                setAllChannels(id === "");
                if (id) select(id);
              }}
            />
            <View className="px-4">
              <ChoiceChips<shorts.ShortStatus>
                testID="shorts-filter"
                label={t("studio.filterLabel")}
                value={status}
                onChange={setStatus}
                options={[
                  { value: ShortStatus.UNSPECIFIED, label: t("studio.filter.all") },
                  { value: ShortStatus.PUBLISHED, label: t("studio.filter.published") },
                  { value: ShortStatus.PROCESSING, label: t("studio.filter.processing") },
                  { value: ShortStatus.FAILED, label: t("studio.filter.failed") },
                ]}
              />
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <ShortRow short={item} onPress={() => edit(item)} onMenu={() => setMenuFor(item)} />
        )}
        ListEmptyComponent={
          notRead(list) ? (
            <NotRead query={list} namespace="shorts" testID="my-shorts-failed" compact />
          ) : everything ? (
            <Nothing of="ownShorts" />
          ) : (
            <EmptyState emoji="🎬" title={t("studio.emptyFilter")} />
          )
        }
        ListFooterComponent={<LoadMore query={list} />}
      />
      <PostsPill kind="short" />
      <ActionSheet
        visible={menuFor !== null}
        title={menuFor?.caption || t("studio.noCaption")}
        actions={menuFor ? menu(menuFor) : []}
        onClose={() => setMenuFor(null)}
      />
    </View>
  );
}

function Analytics() {
  const { t } = useTranslation("shorts");
  const { colors } = useTheme();
  return (
    <IconButton
      testID="shorts-analytics"
      look="bar"
      label={t("studio.analytics")}
      icon={<ChartNoAxesColumn size={20} color={colors.ink} />}
      onPress={() => router.push(numbersHref({ kind: "shorts" }))}
    />
  );
}

/** Pinning a short to its channel, and taking it off. */
function usePin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (short: shorts.Short) =>
      asAccount(async ({ api }): Promise<{ short?: shorts.Short }> => {
        const service = api.service(shorts.ShortService);
        return short.pinned
          ? await service.unpinShort({ shortId: short.id })
          : await service.pinShort({ shortId: short.id });
      }),
    onSuccess: (answer, short) => {
      const updated = answer?.short;
      if (!updated) return;
      patchShortEverywhere(queryClient, short.id, () => updated);
      void queryClient.invalidateQueries({ queryKey: shortKeys.lists });
      say(SHORTS_ANSWERS, updated.pinned ? "studio.pinned" : "studio.unpinned");
    },
    onError: sayWhy,
  });
}

function ShortRow({
  short,
  onPress,
  onMenu,
}: {
  short: shorts.Short;
  onPress(): void;
  onMenu(): void;
}) {
  const { t, i18n } = useTranslation(["shorts", "media"]);
  const { colors } = useTheme();
  const status = STATUS[short.status] ?? PROCESSING;
  const processing = status === PROCESSING;
  const checking = beingChecked(
    useWatchedAsset(processing ? short.studio?.assetId || undefined : undefined),
  );
  const counts = [
    { key: "views", Icon: Eye, value: short.viewCount },
    { key: "likes", Icon: Heart, value: short.likeCount },
    { key: "comments", Icon: MessageCircle, value: short.commentCount },
  ] as const;
  return (
    <Card testID={`my-short-${short.shortId}`} className="mx-4 flex-row gap-3 p-3">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={short.caption || t("studio.noCaption")}
        onPress={onPress}
        className="min-w-0 flex-1 flex-row gap-3"
      >
        <ShortCover short={short} width={64} />
        <View className="min-w-0 flex-1 gap-1.5">
          <Text
            numberOfLines={2}
            className={`font-bold ${short.caption ? "text-ink" : "text-ink-faint"}`}
          >
            {short.caption || t("studio.noCaption")}
          </Text>
          <View className="flex-row flex-wrap items-center gap-1.5">
            <View
              testID={`my-short-state-${status.key}`}
              className={`rounded-full px-2 py-0.5 ${status.box}`}
            >
              <SteadyText
                single
                others={processing ? [t("status.processing"), t("media:check.short")] : []}
                className="text-xs font-black"
                style={{ color: status.ink }}
              >
                {t(processing && checking ? "media:check.short" : `status.${status.key}`)}
              </SteadyText>
            </View>
            <Chip>{t(`audience:who.${audienceOf(PUBLISHED_FOR, short.visibility)}.label`)}</Chip>
            {short.pinned && (
              <Chip icon={<Pin size={12} color={colors["ink-soft"]} />}>{t("tile.pinned")}</Chip>
            )}
          </View>
          {short.status === ShortStatus.FAILED && (
            <Text accessibilityRole="alert" className="text-sm text-danger">
              {errorMessage(
                new AssetFailedError(
                  short.studio?.processingError || "PROCESSING_FAILED",
                  MAX_SECONDS,
                ),
                { namespace: "shorts" },
              )}
            </Text>
          )}
          {short.status === ShortStatus.PUBLISHED && (
            <View className="flex-row flex-wrap gap-x-3">
              {counts.map(({ key, Icon, value }) => (
                <View
                  key={key}
                  accessible
                  accessibilityLabel={`${t(`analytics.metric.${key}`)} ${value}`}
                  className="flex-row items-center gap-1"
                >
                  <Icon size={16} color={colors["ink-soft"]} />
                  <Text className="text-sm font-bold text-ink-soft">
                    {compactCount(Number(value), i18n.language)}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
      </Pressable>
      <IconButton
        testID={`my-short-menu-${short.shortId}`}
        label={t("studio.rowMore")}
        icon={<EllipsisVertical size={20} color={colors["ink-soft"]} />}
        onPress={onMenu}
      />
    </Card>
  );
}
