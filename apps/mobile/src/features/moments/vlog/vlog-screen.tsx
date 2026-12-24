import { FlashList } from "@shopify/flash-list";
import type { moments } from "@tokuly/api";
import { shiftDay } from "@tokuly/core/history";
import {
  type VlogHour,
  vlogDayLabel,
  vlogHourLabel,
  vlogHours,
  vlogTime,
} from "@tokuly/core/moments";
import { useEventListener } from "expo";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { CalendarDays, ChevronLeft, ChevronRight, Film, Play, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { FullScreenModal, useScreenInsets } from "#/components/full-screen-modal";
import { IconButton } from "#/components/icon-button";
import { nameOf, UserFace } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { Nothing } from "#/features/create/nothing";
import { useAccountToday } from "#/features/history/data";
import { usePullRefresh } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import { VlogCalendarSheet } from "./calendar-sheet";
import { useFriendVlogs, useMyVlogs, vlogPoster, vlogSource } from "./data";

type Tab = "friends" | "mine";

/**
 * The 2-second vlog: friends' clips of the last 24 hours by the hour, the
 * caller's own days as a log that plays through, and the way to film one.
 */
export function VlogScreen() {
  const { t } = useTranslation("moments");
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>("friends");
  return (
    <View className="flex-1 bg-bg" testID="vlog-screen">
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="vlog-tab"
          value={tab}
          onChange={setTab}
          items={[
            { value: "friends", label: t("vlog.tabs.friends") },
            { value: "mine", label: t("vlog.tabs.mine") },
          ]}
        />
      </View>
      <View className="flex-1">{tab === "friends" ? <FriendVlogs /> : <MyVlogs />}</View>
      <View
        className="border-t border-line bg-bg px-4 pt-3"
        style={{ paddingBottom: Math.max(insets.bottom, 12) }}
      >
        <Button
          testID="vlog-capture"
          block
          icon={<Film size={18} color={colors["on-brand"]} />}
          onPress={() => router.push("/vlog/new")}
        >
          {t("vlog.capture")}
        </Button>
      </View>
    </View>
  );
}

function FriendVlogs() {
  const friends = useFriendVlogs();
  const refresh = usePullRefresh(() => friends.refetch());
  const hours = vlogHours(friends.data?.pages.flatMap((page) => page.vlogs) ?? []);

  if (friends.isError && !friends.data)
    return (
      <View className="p-4">
        <LoadFailed
          testID="vlog-friends-failed"
          error={friends.error}
          retry={() => void friends.refetch()}
        />
      </View>
    );
  if (friends.isPending) return <Spinner />;
  return (
    <FlashList
      testID="vlog-friends"
      data={hours}
      keyExtractor={(hour) => `${hour.date}-${hour.hour}`}
      renderItem={({ item }) => <HourBlock hour={item} dated />}
      ListEmptyComponent={<Nothing of="friendsVlogs" />}
      ListFooterComponent={<LoadMore query={friends} />}
      onEndReached={() => loadMore(friends)}
      onRefresh={refresh.onRefresh}
      refreshing={refresh.refreshing}
      contentContainerClassName="gap-4 px-4 pt-2 pb-6"
    />
  );
}

function MyVlogs() {
  const { t, i18n } = useTranslation("moments");
  const { colors } = useTheme();
  const today = useAccountToday();
  // Today until another day is chosen; it goes on to the next with the account's midnight.
  const [chosen, setChosen] = useState<string>();
  const date = chosen ?? today;
  const setDate = (day: string) => setChosen(day === today ? undefined : day);
  const [playing, setPlaying] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const day = useMyVlogs(date);
  const refresh = usePullRefresh(() => day.refetch());
  const vlogs = day.data ?? [];
  const hours = vlogHours(vlogs);

  return (
    <>
      <FlashList
        testID="vlog-mine"
        data={day.isError && !day.data ? [] : hours}
        keyExtractor={(hour) => `${hour.date}-${hour.hour}`}
        renderItem={({ item }) => <HourBlock hour={item} />}
        ListHeaderComponent={
          <View className="gap-3">
            <View className="flex-row items-center gap-2">
              <IconButton
                testID="vlog-day-previous"
                label={t("vlog.previousDay")}
                icon={<ChevronLeft size={22} color={colors.ink} />}
                onPress={() => setDate(shiftDay(date, -1))}
              />
              <Pressable
                testID="vlog-day-choose"
                accessibilityRole="button"
                onPress={() => setChoosing(true)}
                className="min-w-0 flex-1 items-center rounded-control py-1 active:bg-surface-2"
              >
                <View className="flex-row items-center gap-1.5">
                  <CalendarDays size={16} color={colors.ink} />
                  <Text
                    testID="vlog-day"
                    numberOfLines={1}
                    className="shrink text-base font-black text-ink"
                  >
                    {vlogDayLabel(i18n, date, today)}
                  </Text>
                </View>
                {/* Its line is there while the day is still being read. */}
                <Text className={`text-xs text-ink-soft ${day.data ? "" : "opacity-0"}`}>
                  {t("vlog.dayCount", { count: vlogs.length })}
                </Text>
              </Pressable>
              <IconButton
                testID="vlog-day-next"
                label={t("vlog.nextDay")}
                disabled={date >= today}
                icon={
                  <ChevronRight
                    size={22}
                    color={date >= today ? colors["ink-faint"] : colors.ink}
                  />
                }
                onPress={() => setDate(shiftDay(date, 1))}
              />
            </View>
            <Button
              testID="vlog-play-day"
              variant="secondary"
              block
              disabled={vlogs.length === 0}
              icon={<Play size={16} color={colors.ink} />}
              onPress={() => setPlaying(true)}
            >
              {t("vlog.playDay")}
            </Button>
          </View>
        }
        ListEmptyComponent={
          day.isError && !day.data ? (
            <LoadFailed
              testID="vlog-mine-failed"
              error={day.error}
              retry={() => void day.refetch()}
            />
          ) : day.isPending ? (
            <Spinner />
          ) : (
            <EmptyState emoji="🎞️" title={t("vlog.mineEmpty")} body={t("vlog.mineEmptyBody")} />
          )
        }
        onRefresh={refresh.onRefresh}
        refreshing={refresh.refreshing}
        contentContainerClassName="gap-4 px-4 pt-2 pb-6"
      />
      <VlogCalendarSheet
        visible={choosing}
        onClose={() => setChoosing(false)}
        date={date}
        today={today}
        onChoose={(next) => {
          setChoosing(false);
          setDate(next);
        }}
      />
      {playing && vlogs.length > 0 && <DayPlayer vlogs={vlogs} onClose={() => setPlaying(false)} />}
    </>
  );
}

/** One hour's clips under its heading; `dated` names the day too (friends' hours span two). */
function HourBlock({ hour, dated = false }: { hour: VlogHour; dated?: boolean }) {
  const { i18n } = useTranslation("moments");
  const today = useAccountToday();
  return (
    <View className="gap-2">
      <Text accessibilityRole="header" className="text-sm font-black text-ink-soft">
        {vlogHourLabel(i18n, hour, dated ? today : undefined)}
      </Text>
      <View className="flex-row flex-wrap gap-2">
        {hour.vlogs.map((vlog) => (
          <VlogTile key={vlog.id} vlog={vlog} />
        ))}
      </View>
    </View>
  );
}

function VlogTile({ vlog }: { vlog: moments.Vlog }) {
  const { t, i18n } = useTranslation("moments");
  const { colors } = useTheme();
  const poster = vlogPoster(vlog);
  const time = vlogTime(vlog, i18n.language);
  const name = nameOf({ user: vlog.author }) || t("vlog.someone");
  return (
    <Pressable
      testID={`vlog-${vlog.id}`}
      accessibilityRole="button"
      accessibilityLabel={vlog.mine ? t("vlog.ownCard", { time }) : t("vlog.openCard", { name })}
      onPress={() => router.push({ pathname: "/vlog/[id]", params: { id: vlog.id } })}
      className="aspect-[3/4] w-[31.5%] overflow-hidden rounded-control active:opacity-80"
      style={{ backgroundColor: vlog.video?.poster?.dominantColor || colors["surface-2"] }}
    >
      {poster && (
        <Image
          source={{ uri: poster }}
          placeholder={
            vlog.video?.poster?.thumbhash ? { thumbhash: vlog.video.poster.thumbhash } : undefined
          }
          contentFit="cover"
          style={{ width: "100%", height: "100%" }}
        />
      )}
      <View className="absolute inset-x-0 bottom-0 gap-0.5 bg-black/45 px-1.5 py-1">
        <View className="flex-row items-center gap-1">
          {!vlog.mine && <UserFace link={false} user={vlog.author} size="xs" />}
          <Text numberOfLines={1} className="min-w-0 flex-1 text-xs font-bold text-white">
            {vlog.mine ? time : name}
          </Text>
        </View>
        {vlog.caption ? (
          <Text numberOfLines={1} className="text-[11px] text-white">
            {vlog.caption}
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

/** A day's clips one after the other, full screen: a tap skips to the next, the last one closes. */
function DayPlayer({ vlogs, onClose }: { vlogs: moments.Vlog[]; onClose(): void }) {
  const { t, i18n } = useTranslation("moments");
  const insets = useScreenInsets();
  const playable = vlogs.filter((vlog) => vlogSource(vlog));
  const [index, setIndex] = useState(0);
  const current = playable[index];
  const source = current ? vlogSource(current) : undefined;
  const player = useVideoPlayer(null, (created) => {
    created.loop = false;
  });

  useEffect(() => {
    if (!source) return;
    void player.replaceAsync({ uri: source }).then(() => player.play());
  }, [player, source]);

  const next = () => (index + 1 < playable.length ? setIndex(index + 1) : onClose());
  useEventListener(player, "playToEnd", next);

  useEffect(() => {
    if (playable.length === 0) onClose();
  }, [playable.length, onClose]);

  return (
    <FullScreenModal visible animation="fade" onClose={onClose}>
      <Pressable
        testID="vlog-day-player"
        accessibilityRole="button"
        accessibilityLabel={t("vlog.playDay")}
        onPress={next}
        className="flex-1 bg-black"
      >
        <VideoView
          player={player}
          style={{ flex: 1 }}
          nativeControls={false}
          contentFit="contain"
          pointerEvents="none"
        />
        <View
          className="absolute inset-x-0 flex-row items-center gap-3 px-4"
          style={{ top: insets.top + 8 }}
        >
          <View className="min-w-0 flex-1">
            <Text className="text-sm font-black text-white">
              {current ? vlogTime(current, i18n.language) : ""}
              {"  "}
              {t("vlog.playing", { current: index + 1, total: playable.length })}
            </Text>
            {current?.caption ? (
              <Text numberOfLines={2} className="text-sm text-white">
                {current.caption}
              </Text>
            ) : null}
          </View>
          <Pressable
            testID="vlog-day-player-close"
            accessibilityRole="button"
            accessibilityLabel={t("vlog.close")}
            onPress={onClose}
            hitSlop={8}
            className="rounded-full bg-black/60 p-2"
          >
            <X color="#ffffff" size={22} />
          </Pressable>
        </View>
      </Pressable>
    </FullScreenModal>
  );
}
