import { community } from "@tokuly/api";
import { isMember } from "@tokuly/core/community";
import { type BoardSort, THREAD_SORTS } from "@tokuly/core/community/boards";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ChoiceChips, FilterChip } from "#/components/choice-chips";
import { CORNER_ROOM } from "#/components/corner-count";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { Nothing } from "#/features/create/nothing";
import { useMakeHere } from "./community-actions";
import { NS, useChannels, useThreads } from "./data";
import { AnonymousMark, ThreadCard } from "./parts";
import { SlowModeLine } from "./slow-mode";

/** The board's state above its list: which channel (`channel` to begin with), which order. */
export function useBoard(communityId: string, channel = "") {
  const [channelId, setChannelId] = useState(channel);
  const [sort, setSort] = useState<BoardSort>("hot");
  const threads = useThreads(communityId, {
    channelId,
    sort: THREAD_SORTS[sort],
    window: community.TopWindow.ALL,
    tag: "",
  });
  return { channelId, setChannelId, sort, setSort, threads };
}

export type Board = ReturnType<typeof useBoard>;

/** Channel chips and the order of the board, over its threads. */
export function BoardControls({ communityId, board }: { communityId: string; board: Board }) {
  const { t } = useTranslation(NS);
  const channels = useChannels(communityId);
  const chip = (
    id: string,
    label: string,
    { hasUnread, anonymous }: { hasUnread?: boolean; anonymous?: boolean } = {},
  ) => {
    const chosen = board.channelId === id;
    return (
      <FilterChip
        key={id || "all"}
        testID={`channel-${id || "all"}`}
        active={chosen}
        label={label}
        mark={
          anonymous ? { icon: <AnonymousMark on={chosen} />, says: t("anonymous.chip") } : undefined
        }
        dot={hasUnread ? t("unread") : undefined}
        onPress={() => board.setChannelId(id)}
      />
    );
  };
  const current = channels.data?.find((channel) => channel.id === board.channelId);
  return (
    <View className="gap-3 pb-3">
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        className={CORNER_ROOM.rail}
        contentContainerClassName={CORNER_ROOM.content}
      >
        <View className="flex-row gap-2 px-4">
          {chip("", t("channel.all"))}
          {(channels.data ?? []).map((channel) =>
            chip(channel.id, `${channel.emoji ? `${channel.emoji} ` : ""}${channel.name}`, channel),
          )}
        </View>
      </ScrollView>
      {current?.anonymous && (
        <Text className="mx-4 rounded-control bg-surface-2 px-3 py-2 text-xs text-ink-soft">
          {`🎭 ${t("anonymous.title")}`}
        </Text>
      )}
      {current && current.slowModeSeconds > 0 && (
        <View className="px-4">
          <SlowModeLine channel={current} wait={0} />
        </View>
      )}
      <View className="px-4">
        <ChoiceChips
          label={t("common:choose.order")}
          testID="board-sort"
          options={(["hot", "new", "top"] as const).map((key) => ({
            value: key,
            label: t(`sort.${key}`),
          }))}
          value={board.sort}
          onChange={board.setSort}
        />
      </View>
    </View>
  );
}

/** The threads of the board as rows of a list: the pinned ones first, once. */
export function boardRows(board: Board): community.Thread[] {
  const pinned = board.channelId === "" && board.sort === "hot" ? (board.threads.pinned ?? []) : [];
  const pinnedIds = new Set(pinned.map((thread) => thread.id));
  return [...pinned, ...(board.threads.threads ?? []).filter((each) => !pinnedIds.has(each.id))];
}

export function BoardEmpty({
  board,
  community: c,
}: {
  board: Board;
  community: community.Community;
}) {
  const { t } = useTranslation(NS);
  const make = useMakeHere(c, "thread", board.channelId);
  const channels = useChannels(c.id).data;
  if (notRead(board.threads)) return <NotRead query={board.threads} />;
  const chosen = channels?.find((channel) => channel.id === board.channelId);
  if (make && (chosen?.canPost ?? true)) return <Nothing of="threads" {...make} />;
  return (
    <EmptyState
      emoji="🪧"
      title={t("thread.empty")}
      body={isMember(c) ? undefined : t("thread.emptyJoin")}
    />
  );
}

/** `channels`: those of a list that mixes them, where each thread says which one it is in. */
export function renderThread(handle: string, channels?: readonly community.Channel[]) {
  return ({ item }: { item: community.Thread }) => (
    <ThreadCard
      thread={item}
      handle={handle}
      channel={channels?.find((each) => each.id === item.channelId)}
    />
  );
}
