import { errorReason } from "@tokuly/api";
import { currentClass, dayLabel } from "@tokuly/core/school";
import { useLocalSearchParams } from "expo-router";
import { Copy } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { UserFace, useNameOf } from "#/components/identity";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { CopyTermSheet } from "./copy-sheet";
import {
  NS,
  useAccountNow,
  useDay,
  useFriendNow,
  useFriendTimetable,
  useFriendTimetables,
} from "./data";
import { Block, DayClasses, SubjectPill } from "./parts";
import { WeekGrid } from "./week-grid";

/**
 * `/school/friend?userId=`: a friend's timetable as they share it (no
 * memos): the class they are in, their week, their day today, and copying
 * it into a term of the caller's.
 */
export function FriendScreen() {
  const nameOf = useNameOf();
  const { userId = "" } = useLocalSearchParams<{ userId: string }>();
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const [termId, setTermId] = useState("");
  const timetable = useFriendTimetable(userId, termId);
  const friend = useFriendTimetables().data?.find((item) => item.user?.id === userId)?.user;
  const { ms: now, date: today } = useAccountNow(30_000);
  const day = useDay(today, userId);
  const name = nameOf({ user: friend }) || t("friends.someone");

  const classNow = currentClass(useFriendNow(userId).data, now);
  const [copying, setCopying] = useState(false);

  if (timetable.isPending) return <Spinner />;
  const refresh = () => Promise.all([timetable.refetch(), day.refetch()]);
  const term = timetable.data?.term;
  const hidden =
    !term && (!timetable.error || errorReason(timetable.error) === "TIMETABLE_NOT_SHARED");
  const terms = term
    ? [term, ...(timetable.data?.otherTerms ?? []).filter((other) => other.id !== term.id)]
    : [];
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <ScrollView
        testID="school-friend"
        contentContainerClassName="gap-4 px-4 pt-4 pb-12"
        refreshControl={<PullRefreshControl refresh={refresh} />}
      >
        {!term ? (
          hidden ? (
            <EmptyState
              emoji="🙈"
              title={t("errors:TIMETABLE_NOT_SHARED")}
              body={t("friends.notSharedBody")}
            />
          ) : (
            <LoadFailed
              compact
              namespace={NS}
              testID="school-friend-failed"
              error={timetable.error}
              retry={() => void timetable.refetch()}
            />
          )
        ) : (
          <>
            <View className="flex-row items-center gap-3">
              <UserFace user={friend} size="sm" />
              <View className="flex-1 gap-1">
                <Text className="text-lg font-black text-ink" numberOfLines={1}>
                  {t("friends.timetableOf", { name })}
                </Text>
                {/* Its line is there from the start: the class comes with a read of its own. */}
                <View testID="school-friend-now" className="h-6 flex-row items-center gap-1.5">
                  {classNow && (
                    <>
                      <Text className="overflow-hidden rounded-full bg-live px-2 py-0.5 text-[11px] font-black text-white">
                        {t("now.current")}
                      </Text>
                      <View className="shrink">
                        <SubjectPill subject={classNow.subject} />
                      </View>
                    </>
                  )}
                </View>
              </View>
            </View>
            {terms.length > 1 ? (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="gap-2"
              >
                {terms.map((item) => {
                  const on = item.id === term.id;
                  return (
                    <Pressable
                      key={item.id}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: on }}
                      onPress={() => setTermId(item.id)}
                      className={`h-9 justify-center rounded-full px-4 ${on ? "bg-ink" : "bg-surface"}`}
                      style={on ? sticker(colors, "sm") : undefined}
                    >
                      <Text className={`font-bold ${on ? "text-surface" : "text-ink"}`}>
                        {item.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            ) : (
              <Text className="px-1 font-black text-ink-soft">{term.name}</Text>
            )}
            <WeekGrid term={term} entries={timetable.data?.entries ?? []} />
            <Button
              testID="school-friend-copy"
              variant="lime"
              icon={<Copy size={18} color={INK_ON_BRIGHT} />}
              onPress={() => setCopying(true)}
            >
              {t("copy.title")}
            </Button>
            <CopyTermSheet
              visible={copying}
              onClose={() => setCopying(false)}
              friendId={userId}
              name={name}
              term={term}
            />
            <Block title={t("friends.todayOf", { date: dayLabel(today, i18n.language) })}>
              {day.isPending ? (
                <Spinner />
              ) : day.data ? (
                <DayClasses day={day.data} nowMs={now} />
              ) : (
                <LoadFailed
                  compact
                  namespace={NS}
                  testID="school-friend-day-failed"
                  error={day.error}
                  retry={() => void day.refetch()}
                />
              )}
            </Block>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
