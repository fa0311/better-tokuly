import { FlashList } from "@shopify/flash-list";
import type { moments } from "@tokuly/api";
import { momentDayLabel, type VlogHour, vlogHours } from "@tokuly/core/moments";
import { useEventListener } from "expo";
import { Image } from "expo-image";
import { router } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { Camera, ChevronLeft, ChevronRight, Play, X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { FullScreenModal, useScreenInsets } from "#/components/full-screen-modal";
import { IconButton } from "#/components/icon-button";
import { nameOf, UserFace } from "#/components/identity";
import { LoadMore, loadMore } from "#/components/load-more";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { usePullRefresh } from "#/lib/pull-refresh";
import { useTheme } from "#/lib/theme";
import {
  localDay,
  shiftDay,
  useFriendVlogs,
  useMyVlogs,
  useVlogCalendar,
  vlogPoster,
  vlogSource,
  vlogTime,
} from "./data";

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
          icon={<Camera size={18} color={colors["on-brand"]} />}
          onPress={() => router.push("/vlog/new")}
        >
          {t("vlog.capture")}
        </Button>
      </View>
    </View>
  );
}

function FriendVlogs() {
  const { t } = useTranslation("moments");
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
      ListEmptyComponent={
        <EmptyState emoji="🎬" title={t("vlog.friendsEmpty")} body={t("vlog.friendsEmptyBody")} />
      }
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
  const today = localDay(new Date());
  const [date, setDate] = useState(today);
  const [playing, setPlaying] = useState(false);
  const [year, month] = date.split("-").map(Number);
  const day = useMyVlogs(date);
  const calendar = useVlogCalendar({ year: year!, month: month! });
  const refresh = usePullRefresh(() => Promise.all([day.refetch(), calendar.refetch()]));
  const vlogs = day.data ?? [];
  const hours = vlogHours(vlogs);
  const days = (calendar.data ?? []).filter((entry) => entry.count > 0);

  const label =
    date === today
      ? t("vlog.today")
      : date === shiftDay(today, -1)
        ? t("vlog.yesterday")
        : momentDayLabel(date, i18n.language);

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
              <View className="min-w-0 flex-1 items-center">
                <Text testID="vlog-day" numberOfLines={1} className="text-base font-black text-ink">
                  {label}
                </Text>
                {vlogs.length > 0 && (
                  <Text className="text-xs text-ink-soft">
                    {t("vlog.dayCount", { count: vlogs.length })}
                  </Text>
                )}
              </View>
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
            {days.length > 0 && (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="gap-2"
              >
                {days.map((entry) => {
                  const chosen = entry.date === date;
                  return (
                    <Pressable
                      key={entry.date}
                      testID={`vlog-day-${entry.date}`}
                      accessibilityRole="button"
                      accessibilityState={{ selected: chosen }}
                      accessibilityLabel={momentDayLabel(entry.date, i18n.language)}
                      onPress={() => setDate(entry.date)}
                      className={`min-w-12 items-center rounded-control px-3 py-2 ${
                        chosen ? "bg-brand" : "bg-surface"
                      }`}
                    >
                      <Text
                        className={`text-base font-black ${chosen ? "text-on-brand" : "text-ink"}`}
                      >
                        {Number(entry.date.slice(8))}
                      </Text>
                      <Text className={`text-xs ${chosen ? "text-on-brand" : "text-ink-soft"}`}>
                        {t("vlog.dayCount", { count: entry.count })}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}
            {vlogs.length > 0 && (
              <Button
                testID="vlog-play-day"
                variant="secondary"
                block
                icon={<Play size={16} color={colors.ink} />}
                onPress={() => setPlaying(true)}
              >
                {t("vlog.playDay")}
              </Button>
            )}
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
      {playing && vlogs.length > 0 && <DayPlayer vlogs={vlogs} onClose={() => setPlaying(false)} />}
    </>
  );
}

/** One hour's clips under its heading; `dated` names the day too (friends' hours span two). */
function HourBlock({ hour, dated = false }: { hour: VlogHour; dated?: boolean }) {
  const { t } = useTranslation("moments");
  const today = localDay(new Date());
  const day = !dated
    ? ""
    : hour.date === today
      ? t("vlog.today")
      : hour.date === shiftDay(today, -1)
        ? t("vlog.yesterday")
        : hour.date;
  return (
    <View className="gap-2">
      <Text accessibilityRole="header" className="text-sm font-black text-ink-soft">
        {[day, t("vlog.hour", { hour: hour.hour })].filter(Boolean).join(" ")}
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
