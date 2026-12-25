import { useMutation, useQueryClient } from "@tanstack/react-query";
import { errorReason, school } from "@tokuly/api";
import { dayLabel, refreshSchool } from "@tokuly/core/school";
import { router, useLocalSearchParams } from "expo-router";
import { Copy } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { UserFace, useNameOf } from "#/components/identity";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import {
  asAccount,
  NS,
  timetableClient,
  useAccountNow,
  useDay,
  useFriendTimetable,
  useFriendTimetables,
} from "./data";
import { Block, DayClasses } from "./parts";
import { WeekGrid } from "./week-grid";

/**
 * `/school/friend?userId=`: a friend's timetable as they share it (no
 * memos): their week, their day today, and copying it into a new term of
 * the caller's (subjects matched by name). Copying into a term there is
 * already, and its options, stay on the web.
 */
export function FriendScreen() {
  const nameOf = useNameOf();
  const { userId = "" } = useLocalSearchParams<{ userId: string }>();
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [termId, setTermId] = useState("");
  const timetable = useFriendTimetable(userId, termId);
  const friend = useFriendTimetables().data?.find((item) => item.user?.id === userId)?.user;
  const { ms: now, date: today } = useAccountNow(30_000);
  const day = useDay(today, userId);
  const name = nameOf({ user: friend }) || t("friends.someone");

  const copy = useMutation({
    mutationFn: (fromTerm: string) =>
      asAccount(() => timetableClient().copyFriendTimetable({ userId, termId: fromTerm })),
    onSuccess: (answer) => {
      if (!answer) return;
      refreshSchool(queryClient, "timetable", "subjects");
      toast.success(t("copy.done", { count: answer.copiedEntryCount }), {
        description:
          answer.skippedEntryCount > 0
            ? t("copy.skipped", { count: answer.skippedEntryCount })
            : undefined,
      });
      router.push("/school/timetable");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  const confirmCopy = (fromTerm: string) =>
    void confirm({
      title: t("copy.lead", { name }),
      description: t("copy.note"),
      confirmLabel: t("copy.action"),
      onConfirm: () => copy.mutate(fromTerm),
    });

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
              <Text className="flex-1 text-lg font-black text-ink" numberOfLines={1}>
                {t("friends.timetableOf", { name })}
              </Text>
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
            <WeekGrid
              term={term}
              entries={timetable.data?.entries ?? []}
              pattern={school.WeekPattern.EVERY}
            />
            <Button
              testID="school-friend-copy"
              variant="lime"
              icon={<Copy size={18} color={INK_ON_BRIGHT} />}
              loading={copy.isPending}
              onPress={() => confirmCopy(term.id)}
            >
              {t("copy.title")}
            </Button>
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
