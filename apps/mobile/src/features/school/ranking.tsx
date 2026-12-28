import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import {
  addDays,
  dayLabel,
  mondayOf,
  refreshSchool,
  schoolQueries,
  studyTime,
} from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { IconButton } from "#/components/icon-button";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { NotRead, notRead, Skeleton } from "#/components/page";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { asAccount, NS, settingsClient, studyClient, useAccountNow } from "./data";
import { Heatmap } from "./study-stats";

const MEDALS = ["🥇", "🥈", "🥉"];

/**
 * The week's ranking among friends who joined it, week by week, and joining it. Only time the
 * server timed counts (the timer and study rooms); hand-logged time does not. A friend in it opens
 * their study calendar.
 */
export function Ranking() {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const { date: today } = useAccountNow(60_000);
  // No week picked means this one, so the card moves on with the date.
  const [picked, setPicked] = useState("");
  const [viewing, setViewing] = useState<common.UserSummary>();
  const week = useQuery({
    ...schoolQueries.ranking(studyClient, picked),
    placeholderData: keepPreviousData,
  });
  const join = useMutation({
    mutationFn: () => asAccount(() => settingsClient().updateSchoolSettings({ joinRanking: true })),
    onSuccess: (answer) => {
      if (!answer) return;
      say(SCHOOL_ANSWERS, "ranking.joined");
      refreshSchool(queryClient, "settings", "study");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  const failed = { namespace: NS, compact: true, testID: "ranking-failed" } as const;
  // Another week is only picked by who joined: its header stays while that week is read.
  if (picked === "" && notRead(week))
    return <NotRead query={week} loading={<Skeleton className="h-52 w-full" />} {...failed} />;
  if (week.data && !week.data.joined)
    return (
      <View
        testID="ranking-join-card"
        className="items-center gap-3 rounded-card bg-surface-2 px-5 py-6"
      >
        <Text className="text-4xl leading-[52px]">🏆</Text>
        <Text className="text-center font-black text-ink">{t("ranking.joinTitle")}</Text>
        <Text className="text-center text-sm text-ink-soft">{t("ranking.joinBody")}</Text>
        <Button
          testID="ranking-join"
          center
          variant="lime"
          loading={join.isPending}
          onPress={() => join.mutate()}
        >
          {t("ranking.join")}
        </Button>
      </View>
    );

  // Until the week picked is read the people stay, without places and times: those are another week's.
  const waiting = week.isPlaceholderData;
  const thisMonday = mondayOf(today);
  const monday = picked || thisMonday;
  const go = (weeks: number) => {
    const next = addDays(monday, 7 * weeks);
    setPicked(next >= thisMonday ? "" : next);
  };
  return (
    <View testID="ranking" className="gap-2 rounded-card bg-surface p-4">
      <View className="flex-row items-center gap-1">
        <IconButton
          testID="ranking-previous"
          label={t("ranking.previousWeek")}
          icon={<ChevronLeft size={20} color={colors.ink} />}
          onPress={() => go(-1)}
        />
        <Text className="flex-1 text-center text-sm font-black text-ink">
          {monday === thisMonday
            ? t("ranking.thisWeek")
            : `${dayLabel(monday, i18n.language)} 〜 ${dayLabel(addDays(monday, 6), i18n.language)}`}
        </Text>
        <IconButton
          testID="ranking-next"
          label={t("ranking.nextWeek")}
          icon={<ChevronRight size={20} color={colors.ink} />}
          disabled={monday === thisMonday}
          onPress={() => go(1)}
        />
      </View>
      {!week.data ? (
        <NotRead query={week} loading={<Skeleton className="h-24 w-full" />} {...failed} />
      ) : week.data.entries.length === 0 ? (
        <Text className="py-4 text-center text-sm text-ink-soft">{t("ranking.empty")}</Text>
      ) : (
        <View
          accessibilityLabel={t("ranking.title")}
          className={`gap-1 ${waiting ? "opacity-50" : ""}`}
        >
          {week.data.entries.map((entry) => {
            const ink = entry.me ? { color: INK_ON_BRIGHT } : undefined;
            return (
              <Pressable
                key={entry.user?.id}
                testID={`ranking-${entry.user?.handle}`}
                disabled={entry.me}
                accessibilityRole={entry.me ? undefined : "button"}
                accessibilityHint={
                  entry.me ? undefined : t("heatmap.of", { name: nameOf({ user: entry.user }) })
                }
                onPress={() => setViewing(entry.user)}
                className={`flex-row items-center gap-3 rounded-2xl px-2 py-2 ${entry.me ? "bg-lime" : "active:bg-surface-2"}`}
                style={entry.me ? sticker(colors, "sm") : undefined}
              >
                <Text className="w-8 text-center text-lg font-black text-ink" style={ink}>
                  {waiting ? " " : (MEDALS[entry.rank - 1] ?? entry.rank)}
                </Text>
                <UserFace link={false} user={entry.user} size="sm" />
                <View className="min-w-0 flex-1">
                  {entry.me ? (
                    <Text numberOfLines={1} className="font-bold" style={ink}>
                      {t("ranking.me")}
                    </Text>
                  ) : (
                    <UserName link={false} user={entry.user} />
                  )}
                </View>
                <Text className="text-sm font-black text-ink" style={ink}>
                  {waiting ? " " : studyTime(entry.seconds, i18n.language)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      )}
      <Text className="text-xs text-ink-faint">{t("ranking.rule")}</Text>
      <Sheet
        visible={viewing !== undefined}
        onClose={() => setViewing(undefined)}
        testID="ranking-calendar"
      >
        {viewing && (
          <View className="gap-3 pb-4">
            <Text className="text-xl font-black text-ink">
              {t("heatmap.of", { name: nameOf({ user: viewing }) })}
            </Text>
            <Heatmap userId={viewing.id} />
          </View>
        )}
      </Sheet>
    </View>
  );
}
