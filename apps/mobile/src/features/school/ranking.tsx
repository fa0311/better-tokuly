import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { common } from "@tokuly/api";
import { rankingDates } from "@tokuly/core/ranking";
import { addDays, mondayOf, refreshSchool, schoolQueries, studyTime } from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { useNameOf } from "#/components/identity";
import { RankingList } from "#/components/ranking";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { asAccount, NS, settingsClient, studyClient, useAccountNow } from "./data";
import { Heatmap } from "./study-stats";

/**
 * The week's ranking among friends who joined it, week by week, and joining it. Only time the
 * server timed counts (the timer and study rooms); hand-logged time does not. A friend in it opens
 * their study calendar.
 */
export function Ranking() {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation(NS);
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

  const thisMonday = mondayOf(today);
  const monday = picked || thisMonday;
  const go = (weeks: number) => {
    const next = addDays(monday, 7 * weeks);
    setPicked(next >= thisMonday ? "" : next);
  };
  const dates = t("common:ranking.dates", rankingDates(monday, addDays(monday, 6), i18n.language));
  return (
    <>
      <RankingList
        label={t("ranking.title")}
        read={week}
        namespace={NS}
        entries={week.data?.entries.map(({ user, rank, me, seconds }) => ({
          user,
          rank,
          me,
          value: studyTime(seconds, i18n.language),
          ...(me
            ? {}
            : {
                onOpen: () => setViewing(user),
                opens: t("heatmap.of", { name: nameOf({ user }) }),
              }),
        }))}
        waiting={week.isPlaceholderData}
        dates={{
          text:
            monday === thisMonday
              ? t("common:ranking.datesOf", { period: t("common:ranking.periods.week"), dates })
              : dates,
          earlier: () => go(-1),
          later: monday === thisMonday ? undefined : () => go(1),
        }}
        empty={
          <Text className="px-4 py-4 text-center text-sm text-ink-soft">{t("ranking.empty")}</Text>
        }
        foot={t("ranking.rule")}
      />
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
    </>
  );
}
