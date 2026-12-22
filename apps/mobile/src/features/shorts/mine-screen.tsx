import { useMutation, useQueryClient } from "@tanstack/react-query";
import { shorts } from "@tokuly/api";
import { compactCount } from "@tokuly/core/engagement";
import { AssetFailedError } from "@tokuly/core/errors";
import {
  MAX_SECONDS,
  patchShortEverywhere,
  removeShortEverywhere,
  shortKeys,
  visibilityKey,
} from "@tokuly/core/shorts";
import { router } from "expo-router";
import {
  ChartNoAxesColumn,
  EllipsisVertical,
  Eye,
  Heart,
  MessageCircle,
  Pin,
} from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { FlatList, Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { Card } from "#/components/card";
import { ChoiceChips } from "#/components/choice-chips";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { PostsBanner } from "#/features/media/posts-banner";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { ChannelPicker } from "#/features/video/studio/channel-picker";
import { useStudioChannel } from "#/features/video/studio/data";
import { errorMessage } from "#/lib/errors";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { ShortCover } from "./cover";
import { useMyShorts } from "./data";
import { watch } from "./grid";

const { ShortStatus } = shorts;

const say = (error: unknown) => toast.error(errorMessage(error, { namespace: "shorts" }));

const STATUS: Partial<Record<shorts.ShortStatus, { key: string; box: string; ink: string }>> = {
  [ShortStatus.PUBLISHED]: { key: "published", box: "bg-lime", ink: INK_ON_BRIGHT },
  [ShortStatus.FAILED]: { key: "failed", box: "bg-danger", ink: "#ffffff" },
};
const PROCESSING = { key: "processing", box: "bg-sun", ink: INK_ON_BRIGHT };

/**
 * `/shorts/studio`: everything the creator posted, in every state, newest first: the ones on
 * their way up on top, then each with where it stands, its counts and what can be done with it.
 */
export function MyShortsScreen() {
  const { t } = useTranslation("shorts");
  const myId = useMe()?.user?.id ?? "";
  const { query: channelsQuery, channels, channel, select } = useStudioChannel();
  const [allChannels, setAllChannels] = useState(false);
  const [status, setStatus] = useState<shorts.ShortStatus>(ShortStatus.UNSPECIFIED);
  const channelId = allChannels ? "" : (channel?.summary?.id ?? "");
  const list = useMyShorts(channelId, status, !channelsQuery.isPending);
  const items = list.data?.pages.flatMap((page) => page.shorts) ?? [];
  const [menuFor, setMenuFor] = useState<shorts.Short | null>(null);
  const actions = useShortActions();
  const everything = status === ShortStatus.UNSPECIFIED;

  const menu = (short: shorts.Short): SheetAction[] => [
    ...(short.status === ShortStatus.PUBLISHED
      ? [
          {
            key: "watch",
            label: t("studio.watch"),
            onPress: () => watch({ kind: "user", key: myId }, short),
          },
          {
            key: "numbers",
            label: t("studio.numbers"),
            onPress: () => router.push(`/shorts/studio/analytics?short=${short.shortId}`),
          },
          {
            key: "pin",
            label: t(short.pinned ? "studio.unpin" : "studio.pin"),
            onPress: () => actions.pin.mutate(short),
          },
        ]
      : []),
    {
      key: "delete",
      label: t("studio.delete"),
      destructive: true,
      onPress: () => actions.askDelete(short),
    },
  ];

  return (
    <View className="flex-1 bg-bg" testID="my-shorts">
      <FlatList
        data={items}
        keyExtractor={(short) => short.id}
        contentContainerClassName="gap-3 pb-10"
        onEndReached={() => loadMore(list)}
        refreshing={list.isRefetching && !list.isFetchingNextPage}
        onRefresh={() => void list.refetch()}
        ListHeaderComponent={
          <View className="gap-3 pt-3">
            <View className="flex-row gap-2 px-4">
              <View className="flex-1">
                <Button testID="shorts-post" block onPress={() => router.push("/shorts/new")}>
                  {t("bar.post")}
                </Button>
              </View>
              <Analytics />
            </View>
            <PostsBanner kind="short" />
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
          <ShortRow
            short={item}
            onPress={() =>
              item.status === ShortStatus.PUBLISHED
                ? watch({ kind: "user", key: myId }, item)
                : setMenuFor(item)
            }
            onMenu={() => setMenuFor(item)}
          />
        )}
        ListEmptyComponent={
          list.isPending ? (
            <Spinner />
          ) : list.isLoadingError ? (
            <LoadFailed
              compact
              testID="my-shorts-failed"
              namespace="shorts"
              error={list.error}
              retry={() => void list.refetch()}
            />
          ) : (
            <EmptyState
              emoji="🎬"
              title={t(everything ? "studio.empty" : "studio.emptyFilter")}
              body={everything ? t("studio.emptyBody") : undefined}
            />
          )
        }
        ListFooterComponent={<LoadMore query={list} />}
      />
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
    <Button
      testID="shorts-analytics"
      variant="secondary"
      icon={<ChartNoAxesColumn size={18} color={colors.ink} />}
      onPress={() => router.push("/shorts/studio/analytics")}
    >
      {t("studio.analytics")}
    </Button>
  );
}

/** Pinning a short to its channel, and deleting it (asked first). */
function useShortActions() {
  const { t } = useTranslation("shorts");
  const queryClient = useQueryClient();
  const pin = useMutation({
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
      toast.success(t(updated.pinned ? "studio.pinned" : "studio.unpinned"));
    },
    onError: say,
  });
  const askDelete = (short: shorts.Short) =>
    void confirm({
      title: t("studio.deleteTitle"),
      description: t("studio.deleteBody"),
      confirmLabel: t("studio.delete"),
      danger: true,
      onConfirm: async () => {
        try {
          const answer = await asAccount(({ api }) =>
            api.service(shorts.ShortService).deleteShort({ shortId: short.id }),
          );
          if (!answer) return;
          removeShortEverywhere(queryClient, short.id);
          toast.success(t("studio.deleted"));
        } catch (error) {
          say(error);
        }
      },
    });
  return { pin, askDelete };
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
  const { t, i18n } = useTranslation("shorts");
  const { colors } = useTheme();
  const status = STATUS[short.status] ?? PROCESSING;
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
            <Text
              className={`overflow-hidden rounded-full px-2 py-0.5 text-xs font-black ${status.box}`}
              style={{ color: status.ink }}
            >
              {t(`status.${status.key}`)}
            </Text>
            <Text className="overflow-hidden rounded-full bg-surface-2 px-2 py-0.5 text-xs font-black text-ink-soft">
              {t(`visibility.${visibilityKey(short.visibility)}.label`)}
            </Text>
            {short.pinned && (
              <View className="flex-row items-center gap-1 rounded-full bg-surface-2 px-2 py-0.5">
                <Pin size={12} color={colors["ink-soft"]} />
                <Text className="text-xs font-black text-ink-soft">{t("tile.pinned")}</Text>
              </View>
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
