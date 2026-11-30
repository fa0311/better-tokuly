import { useQueryClient } from "@tanstack/react-query";
import { chatKeys } from "@tokuly/core/chat";
import { clock, currentClass, dayLabel, schoolKeys } from "@tokuly/core/school";
import { router } from "expo-router";
import { ChevronRight, MessageCircle } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Pressable, RefreshControl, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Avatar } from "#/components/avatar";
import { EmptyState, ErrorNote, Spinner } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { conversationClient } from "#/features/chat/data";
import { errorMessage } from "#/lib/errors";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { asAccount, NS, useAccountNow, useCommonFreePeriods, useFriendTimetables } from "./data";
import { Block, SubjectPill } from "./parts";

export type FriendsTab = "timetables" | "free";

/**
 * `/school/friends`: friends who share their timetable (with what they are in
 * right now), and the free periods shared with them over the coming week.
 */
export function SchoolFriendsScreen({ initialTab = "timetables" }: { initialTab?: FriendsTab }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<FriendsTab>(initialTab);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: schoolKeys.friendTimetables }),
      queryClient.invalidateQueries({ queryKey: ["school", "timetable", "free"] }),
    ]);
    setRefreshing(false);
  };

  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <ScrollView
        testID="school-friends"
        contentContainerClassName="gap-4 px-4 pt-4 pb-12"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
      >
        <Tabs
          testID="school-friends-tabs"
          value={tab}
          onChange={setTab}
          items={[
            { value: "timetables", label: t("friends.tabs.timetables") },
            { value: "free", label: t("friends.tabs.free") },
          ]}
        />
        {tab === "timetables" ? <FriendTimetables /> : <FreePeriods />}
      </ScrollView>
    </SafeAreaView>
  );
}

function FriendTimetables() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const timetables = useFriendTimetables();
  const { ms: now, date: today } = useAccountNow(30_000);

  if (timetables.isPending) return <Spinner />;
  if (timetables.error && !timetables.data) {
    return <ErrorNote>{errorMessage(timetables.error, { namespace: NS })}</ErrorNote>;
  }
  const list = timetables.data ?? [];
  if (list.length === 0) {
    return <EmptyState emoji="🤝" title={t("friends.empty")} body={t("friends.emptyBody")} />;
  }

  return (
    <View testID="school-friends-list" className="gap-2">
      {list.map((item) => {
        const userId = item.user?.id ?? "";
        const current = currentClass(item.now, now);
        const next = item.now?.next;
        return (
          <Pressable
            key={userId}
            testID={`friend-timetable-${userId}`}
            accessibilityRole="button"
            onPress={() =>
              userId && router.push({ pathname: "/school/friends/[userId]", params: { userId } })
            }
            className="flex-row items-center gap-3 rounded-card bg-surface p-3 active:bg-surface-2"
            style={sticker(colors)}
          >
            <Avatar user={item.user} outlined />
            <View className="flex-1 gap-1">
              <Text numberOfLines={1} className="font-black text-ink">
                {item.user?.displayName ?? ""}
              </Text>
              <View className="flex-row flex-wrap items-center gap-1.5">
                {current ? (
                  <>
                    <Text className="overflow-hidden rounded-full bg-live px-2 py-0.5 text-[11px] font-black text-white">
                      {t("now.current")}
                    </Text>
                    <SubjectPill subject={current.subject} />
                    <Text className="text-xs font-bold text-ink-soft">
                      〜{clock(current.endMinute)}
                    </Text>
                  </>
                ) : next && next.date === today ? (
                  <>
                    <Text className="text-xs font-bold text-ink-soft">{t("now.next")}</Text>
                    <SubjectPill subject={next.subject} />
                    <Text className="text-xs font-bold text-ink-soft">
                      {clock(next.startMinute)}〜
                    </Text>
                  </>
                ) : (
                  <Text className="text-xs font-bold text-ink-soft">{t("friends.noClassNow")}</Text>
                )}
              </View>
            </View>
            <ChevronRight size={20} color={colors["ink-faint"]} />
          </Pressable>
        );
      })}
    </View>
  );
}

/** 空きコマ: the caller's free periods of the coming week, each with the friends who are free then too. */
function FreePeriods() {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const sharing = useFriendTimetables();
  const [only, setOnly] = useState<string[]>([]);
  const [openingId, setOpeningId] = useState<string | undefined>(undefined);
  const { date: start } = useAccountNow(60_000);
  const free = useCommonFreePeriods(start, only);

  const people = (sharing.data ?? []).flatMap((item) => (item.user ? [item.user] : []));
  const periods = free.data?.periods ?? [];
  const dates = [...new Set(periods.map((period) => period.date))];

  const openChat = async (userId: string) => {
    if (openingId) return;
    setOpeningId(userId);
    try {
      const response = await asAccount(() => conversationClient().openDirect({ userId }));
      const conversation = response?.conversation;
      if (conversation) {
        queryClient.setQueryData(chatKeys.conversation(conversation.id), conversation, {
          updatedAt: 0,
        });
        router.push({ pathname: "/chat/[id]", params: { id: conversation.id } });
      }
    } catch (error) {
      Alert.alert(errorMessage(error, { namespace: "chat" }));
    } finally {
      setOpeningId(undefined);
    }
  };

  return (
    <View testID="school-free-periods" className="gap-4">
      <Text className="rounded-card bg-surface-2 px-4 py-3 text-sm text-ink-soft">
        {t("free.explain")}
      </Text>
      {people.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerClassName="gap-1.5"
        >
          <Pressable
            testID="free-filter-everyone"
            accessibilityRole="button"
            accessibilityState={{ selected: only.length === 0 }}
            onPress={() => setOnly([])}
            className={`h-9 items-center justify-center rounded-full px-4 ${only.length === 0 ? "bg-ink" : "bg-surface-2"}`}
            style={only.length === 0 ? sticker(colors, "sm") : undefined}
          >
            <Text
              className={`text-sm font-bold ${only.length === 0 ? "text-surface" : "text-ink-soft"}`}
            >
              {t("free.everyone")}
            </Text>
          </Pressable>
          {people.map((user) => {
            const on = only.includes(user.id);
            return (
              <Pressable
                key={user.id}
                testID={`free-filter-${user.id}`}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() =>
                  setOnly(on ? only.filter((id) => id !== user.id) : [...only, user.id])
                }
                className={`h-9 flex-row items-center gap-1.5 rounded-full pr-3 pl-1 ${on ? "bg-lime" : "bg-surface-2"}`}
                style={on ? sticker(colors, "sm") : undefined}
              >
                <Avatar user={user} size="xs" />
                <Text
                  className={`text-sm font-bold ${on ? "" : "text-ink-soft"}`}
                  style={on ? { color: INK_ON_BRIGHT } : undefined}
                >
                  {user.displayName}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
      {free.isPending ? (
        <Spinner />
      ) : free.error && !free.data ? (
        <ErrorNote>{errorMessage(free.error, { namespace: NS })}</ErrorNote>
      ) : periods.length === 0 ? (
        <EmptyState emoji="🗓️" title={t("free.empty")} body={t("free.emptyBody")} />
      ) : (
        dates.map((date) => (
          <Block
            key={date}
            title={
              date === start
                ? t("free.today", { date: dayLabel(date, i18n.language) })
                : dayLabel(date, i18n.language)
            }
          >
            <View className="gap-1.5">
              {periods
                .filter((period) => period.date === date)
                .map((period) => (
                  <View
                    key={period.period}
                    className={`flex-row items-center gap-3 rounded-2xl px-3 py-2.5 ${period.freeFriends.length > 0 ? "bg-surface" : "bg-surface-2"}`}
                    style={period.freeFriends.length > 0 ? sticker(colors, "sm") : undefined}
                  >
                    <View className="w-20 items-center">
                      <Text className="font-black text-ink">
                        {t("day.period", { period: period.period })}
                      </Text>
                      <Text className="text-[11px] font-bold text-ink-faint">
                        {clock(period.startMinute)}〜{clock(period.endMinute)}
                      </Text>
                    </View>
                    <View className="flex-1">
                      {period.freeFriends.length === 0 ? (
                        <Text className="text-sm font-bold text-ink-faint">{t("free.alone")}</Text>
                      ) : (
                        <View className="flex-row flex-wrap gap-1.5">
                          {period.freeFriends.map((user) => (
                            <Pressable
                              key={user.id}
                              testID={`free-message-${date}-${period.period}-${user.id}`}
                              accessibilityRole="button"
                              accessibilityLabel={t("free.message", { name: user.displayName })}
                              disabled={openingId !== undefined}
                              onPress={() => void openChat(user.id)}
                              className="h-8 flex-row items-center gap-1.5 rounded-full bg-brand-soft pr-2.5 pl-1 active:opacity-70"
                            >
                              <Avatar user={user} size="xs" />
                              <Text
                                numberOfLines={1}
                                className="max-w-24 text-sm font-bold text-ink"
                              >
                                {user.displayName}
                              </Text>
                              <MessageCircle size={14} color={colors["ink-soft"]} />
                            </Pressable>
                          ))}
                        </View>
                      )}
                    </View>
                    {period.betweenClasses && (
                      <Text
                        className="overflow-hidden rounded-full bg-sun px-2 py-0.5 text-[11px] font-black"
                        style={{ color: INK_ON_BRIGHT }}
                      >
                        {t("free.between")}
                      </Text>
                    )}
                  </View>
                ))}
            </View>
          </Block>
        ))
      )}
      {(free.data?.notSharedUserIds.length ?? 0) > 0 && (
        <Text className="px-1 text-xs text-ink-faint">
          {t("free.notShared", { count: free.data?.notSharedUserIds.length })}
        </Text>
      )}
    </View>
  );
}
