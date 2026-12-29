import { dayLines, todayYmd } from "@tokuly/core/plans";
import { router } from "expo-router";
import { Plus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { useNameOf } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { useExams } from "#/features/school/data";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { BirthdaysSection } from "../anniversaries/birthdays";
import { StartCounterSheet } from "../anniversaries/start-counter-sheet";
import { CountdownSheet } from "../countdowns/countdown-sheet";
import { useAnniversaries, useCountdowns, usePlanZone } from "../data";
import { DayLines } from "./day-lines";

/**
 * The "あと◯日" tab, as on the web: what is counted down to (countdowns, exams, anniversaries) in
 * one list, the way to a new counter with a friend, and friends' birthdays.
 */
export function DaysList({
  making,
  onMaking: setMaking,
}: {
  /** The form of a new countdown is open: its button is in the screen's header. */
  making: boolean;
  onMaking(making: boolean): void;
}) {
  const { t } = useTranslation("plans");
  const { colors } = useTheme();
  const [starting, setStarting] = useState(false);
  return (
    <View testID="countdown-list" className="gap-3">
      <View className="flex-row items-center justify-between px-1">
        <Heading level={3}>{t("days.title")}</Heading>
        <Button
          testID="counters-new"
          variant="secondary"
          size="sm"
          icon={<Plus size={16} color={colors.ink} />}
          onPress={() => setStarting(true)}
        >
          {t("anniv.newTitle")}
        </Button>
      </View>
      <Days onCreate={() => setMaking(true)} />
      <BirthdaysSection />
      {starting && <StartCounterSheet onClose={() => setStarting(false)} />}
      {making && (
        <CountdownSheet
          onClose={() => setMaking(false)}
          onSaved={(countdown) => router.push(`/plans/countdowns/${countdown.id}`)}
        />
      )}
    </View>
  );
}

/** The one list. Each part is read by itself: one that failed says so under what the others gave. */
function Days({ onCreate }: { onCreate(): void }) {
  const { i18n } = useTranslation("plans");
  const nameOf = useNameOf();
  const zone = usePlanZone();
  const myId = useMe()?.user?.id;
  const countdowns = useCountdowns();
  const exams = useExams();
  const anniversaries = useAnniversaries();
  const reads = [countdowns, exams, anniversaries];
  const waiting = reads.filter((read) => read.isLoading);
  if (waiting.length > 0) return <NotRead query={waiting} compact />;
  const failed = reads.filter((read) => notRead(read));
  const lines = dayLines(
    { countdowns: countdowns.data, exams: exams.data, anniversaries: anniversaries.data },
    { i18n, today: todayYmd(zone), myId, nameOf: (user) => nameOf({ user }) },
  );
  return (
    <>
      {lines.length > 0 && <DayLines lines={lines} testID="days" />}
      {failed.length > 0 ? (
        <NotRead query={failed} compact />
      ) : lines.length === 0 ? (
        <Nothing of="countdowns" runs={{ countdown: onCreate }} />
      ) : null}
    </>
  );
}
