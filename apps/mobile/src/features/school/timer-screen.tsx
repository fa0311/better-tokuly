import { studyTime } from "@tokuly/core/school";
import { router } from "expo-router";
import { Flame, Target } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { NotRead, notRead, Page, Skeleton } from "#/components/page";
import { useTheme } from "#/lib/theme";
import { NS, useProgress } from "./data";
import { Block } from "./parts";
import { Ranking } from "./ranking";
import { StudyLog } from "./study-log";
import { Heatmap, Summary } from "./study-stats";
import { StudyingFriends } from "./studying-friends";
import { TimerCard } from "./timer-card";

/** `/school/study`: the timer, today against the goal, the friends who are studying, their ranking, the totals, the year and the log. */
export function TimerScreen() {
  const { t } = useTranslation(NS);
  return (
    <Page testID="school-study">
      <TimerCard />
      <ProgressCard />
      <Block title={t("study.friendsTitle")}>
        <StudyingFriends />
      </Block>
      <Block title={t("ranking.title")}>
        <Ranking />
      </Block>
      <Block title={t("study.totals")}>
        <Summary />
      </Block>
      <Block title={t("heatmap.title")}>
        <Heatmap />
      </Block>
      <StudyLog />
    </Page>
  );
}

/** Today against the daily goal, the streak, the week and everything so far; the way to set a goal. */
function ProgressCard() {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const progress = useProgress();
  if (notRead(progress))
    return (
      <NotRead
        query={progress}
        compact
        namespace={NS}
        testID="school-progress-failed"
        loading={<Skeleton className="h-44 w-full" />}
      />
    );
  const { data } = progress;
  if (!data) return null;
  const goalSeconds = data.goalMinutes * 60;
  const fraction = goalSeconds > 0 ? Math.min(1, data.todaySeconds / goalSeconds) : 0;
  return (
    <View
      testID="school-progress"
      accessibilityLabel={t("study.progress")}
      className="gap-3 rounded-card bg-surface p-4"
    >
      <View className="flex-row items-end gap-4">
        <Figure value={studyTime(data.todaySeconds, i18n.language)} label={t("study.today")} />
        <View className="items-end">
          <View className="flex-row items-center gap-1">
            <Flame size={18} color={data.streakDays > 0 ? colors.coral : colors["ink-faint"]} />
            <Text className="text-xl font-black text-ink">
              {t("study.streakDays", { count: data.streakDays })}
            </Text>
          </View>
          <Text className="text-xs font-bold text-ink-soft">
            {t("study.streak", { count: data.longestStreakDays })}
          </Text>
        </View>
      </View>
      {goalSeconds > 0 ? (
        <View className="gap-1.5">
          <View
            accessibilityRole="progressbar"
            accessibilityLabel={t("study.goal")}
            accessibilityValue={{ min: 0, max: 100, now: Math.round(fraction * 100) }}
            className="h-4 overflow-hidden rounded-full border-2 border-ink bg-surface-3"
          >
            <View
              className={`h-full ${data.goalReached ? "bg-lime" : "bg-brand"}`}
              style={{ width: `${fraction * 100}%` }}
            />
          </View>
          <View className="flex-row items-center gap-1">
            <Target size={14} color={colors["ink-soft"]} />
            <Text className="text-xs font-bold text-ink-soft">
              {data.goalReached
                ? t("study.goalReached", { goal: studyTime(goalSeconds, i18n.language) })
                : t("study.goalLeft", {
                    goal: studyTime(goalSeconds, i18n.language),
                    left: studyTime(goalSeconds - data.todaySeconds, i18n.language),
                  })}
            </Text>
          </View>
        </View>
      ) : (
        <Pressable
          testID="school-set-goal"
          accessibilityRole="link"
          onPress={() => router.push("/school/settings")}
          className="min-h-11 flex-row items-center gap-1"
        >
          <Target size={16} color={colors.brand} />
          <Text className="text-sm font-bold text-brand">{t("study.setGoal")}</Text>
        </Pressable>
      )}
      <View className="flex-row gap-3 border-t-2 border-line pt-3">
        <Figure value={studyTime(data.weekSeconds, i18n.language)} label={t("study.thisWeek")} />
        <Figure
          value={studyTime(Number(data.totalSeconds), i18n.language)}
          label={t("study.allTime")}
        />
      </View>
    </View>
  );
}

function Figure({ value, label }: { value: string; label: string }) {
  return (
    <View className="flex-1">
      <Text className="text-xl font-black text-ink">{value}</Text>
      <Text className="text-xs font-bold text-ink-soft">{label}</Text>
    </View>
  );
}
