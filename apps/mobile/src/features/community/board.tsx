import { community } from "@tokuly/api";
import { isMember } from "@tokuly/core/community";
import { type BoardSort, THREAD_SORTS, topWindow } from "@tokuly/core/community/boards";
import { BOARD_WINDOWS, type BoardWindow } from "@tokuly/core/community/windows";
import { Lock } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ChoiceChips, FilterChip } from "#/components/choice-chips";
import { CORNER_ROOM } from "#/components/corner-count";
import { Notice } from "#/components/notice";
import { EmptyState, NotRead, notRead } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { Nothing } from "#/features/create/nothing";
import { useTheme } from "#/lib/theme";
import { useMakeHere } from "./community-actions";
import { NS, useChannels, useThreads } from "./data";
import { AnonymousMark, AnonymousNotice, ThreadCard } from "./parts";
import { SlowModeLine } from "./slow-mode";

/**
 * The board's state above its list: which channel (`channel` to begin with), which order. `onChoose` as another is
 * chosen, before the list changes.
 */
export function useBoard(communityId: string, channel = "", onChoose?: () => void) {
  const [channelId, setChannelId] = useState(channel);
  const [sort, setSort] = useState<BoardSort>("hot");
  const [window, setWindow] = useState<BoardWindow>("all");
  const threads = useThreads(communityId, {
    channelId,
    sort: THREAD_SORTS[sort],
    window: topWindow(sort, window),
    tag: "",
  });
  const channels = useChannels(communityId);
  const choosing =
    <T,>(set: (next: T) => void) =>
    (next: T) => {
      onChoose?.();
      set(next);
    };
  return {
    channelId,
    setChannelId: choosing(setChannelId),
    sort,
    setSort: choosing(setSort),
    window,
    setWindow: choosing(setWindow),
    threads,
    channels,
  };
}

export type Board = ReturnType<typeof useBoard>;

/** Channel chips, what the chosen one is for, and the order of the board, over its threads. */
export function BoardControls({ board }: { board: Board }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const { channels } = board;
  const chip = (id: string, label: string, channel?: community.Channel) => {
    const chosen = board.channelId === id;
    const readOnly = channel?.posting === community.PostingPolicy.MODERATORS;
    const marks = [
      ...(channel?.anonymous ? [t("anonymous.chip")] : []),
      ...(readOnly ? [t("channel.readOnly")] : []),
    ];
    return (
      <FilterChip
        key={id || "all"}
        testID={`channel-${id || "all"}`}
        active={chosen}
        label={label}
        mark={
          marks.length > 0
            ? {
                icon: (
                  <>
                    {channel?.anonymous && <AnonymousMark on={chosen} />}
                    {readOnly && (
                      <Lock size={14} color={colors[chosen ? "on-brand" : "ink-soft"]} />
                    )}
                  </>
                ),
                says: marks.join(" "),
              }
            : undefined
        }
        dot={channel?.hasUnread ? t("unread") : undefined}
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
      {current && current.description !== "" && (
        <Text testID="channel-about" className="px-5 text-sm text-ink-soft">
          {current.description}
        </Text>
      )}
      {current?.anonymous && (
        <View className="px-4">
          <AnonymousNotice />
        </View>
      )}
      {current?.posting === community.PostingPolicy.MODERATORS && (
        <View className="px-4">
          <Notice testID="channel-read-only" icon={Lock}>
            {t("channel.moderatorsOnly")}
          </Notice>
        </View>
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
      {board.sort === "top" && (
        <View className="px-4">
          <ChoiceChips
            label={t("common:choose.period")}
            testID="board-window"
            options={BOARD_WINDOWS.map((value) => ({ value, label: t(`window.${value}`) }))}
            value={board.window}
            onChange={board.setWindow}
          />
        </View>
      )}
    </View>
  );
}

/** The threads of the board as rows of a list: the pinned ones first, in every order and channel (the server leaves them out of the list). They wait for the channels, which each row names. */
export function boardRows({ threads, channels }: Board): community.Thread[] {
  if (notRead(threads) || notRead(channels)) return [];
  const pinned = threads.pinned ?? [];
  const pinnedIds = new Set(pinned.map((thread) => thread.id));
  return [...pinned, ...(threads.threads ?? []).filter((each) => !pinnedIds.has(each.id))];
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
  if (notRead(board.threads) || notRead(board.channels))
    return <NotRead query={[board.threads, board.channels]} namespace={NS} />;
  const chosen = board.channels.data?.find((channel) => channel.id === board.channelId);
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
