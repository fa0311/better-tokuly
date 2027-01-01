import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { school } from "@tokuly/api";
import {
  isBreak,
  phaseKey,
  refreshSchool,
  studiedSeconds,
  studyTime,
  type TimerView,
  timerText,
} from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import { SCHOOL_MEMO_MAX, schoolMemoRule } from "@tokuly/core/school/rules";
import { flameStyle } from "@tokuly/core/streak";
import { router } from "expo-router";
import { Pause, Play, SkipForward, Square } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { showRefusal, useAppForm } from "#/components/form";
import { Held } from "#/components/held";
import { IconButton } from "#/components/icon-button";
import { Spinner } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { SteadyText } from "#/components/steady-text";
import { Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { TryAgain } from "#/components/try-again";
import { currentAccount } from "#/features/session/account";
import { useNow } from "#/lib/clock";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { Cheers } from "./cheers";
import { studiedSecondsAt, timerAt } from "./clock";
import { asAccount, NS, studyClient, useProgress, useSchoolSettings } from "./data";
import { SubjectPill } from "./parts";
import { askForReminders, useReminderPermission } from "./reminders";
import { loadSession, takeSession, timerAccount, useStudyTimer } from "./session";
import { SubjectChoice } from "./subject-choice";

type Mode = "stopwatch" | "pomodoro";
const MODES: Record<Mode, school.StudyMode> = {
  stopwatch: school.StudyMode.STOPWATCH,
  pomodoro: school.StudyMode.POMODORO,
};

const fail = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

/**
 * The study timer. Idle, it offers a stopwatch or a pomodoro for a subject;
 * running, it shows the time the server counts with pause, skip and stop.
 */
export function TimerCard() {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const session = useStudyTimer((state) => state.session);
  const loaded = useStudyTimer((state) => state.loaded);
  const failed = useStudyTimer((state) => state.failed);
  const asking = useStudyTimer((state) => state.asking);

  const body = (() => {
    if (!loaded && failed)
      return (
        <View className="items-center gap-3 py-4">
          <Text className="text-4xl">🫠</Text>
          <Text className="font-black text-ink">{t("timer.loadFailed")}</Text>
          <TryAgain
            center
            testID="timer-retry"
            reads={[
              {
                isFetching: asking,
                refetch: () => {
                  const account = timerAccount();
                  if (account) void loadSession(account);
                },
              },
            ]}
          />
        </View>
      );
    if (!loaded)
      return (
        <Held>
          <Spinner />
        </Held>
      );
    return session ? <Running session={session} /> : <Idle />;
  })();

  return (
    <View
      testID="school-timer"
      accessibilityLabel={t("timer.title")}
      className="gap-4 rounded-card bg-surface p-4"
      style={sticker(colors)}
    >
      {body}
    </View>
  );
}

function Idle() {
  const { t } = useTranslation(NS);
  const settings = useSchoolSettings();
  const form = useAppForm({
    defaultValues: { mode: "stopwatch" as Mode, subjectId: "", memo: "" },
    onSubmit: async ({ value, formApi }) => {
      const owner = currentAccount();
      try {
        await askForReminders(useStudyTimer.getState().idleSeconds);
        const response = await asAccount(
          () => studyClient().startStudySession({ ...value, mode: MODES[value.mode] }),
          owner,
        );
        if (!response) return;
        takeSession(response.session, {
          heartbeatSeconds: response.heartbeatIntervalSeconds,
          idleSeconds: response.idleTimeoutSeconds,
        });
        formApi.setFieldValue("memo", "");
      } catch (error) {
        showRefusal(formApi, error, {}, NS);
      }
    },
  });
  const mode = useStore(form.store, (state) => state.values.mode);
  const timed = mode === "pomodoro";
  const pomodoro = settings.data?.pomodoro;
  const pomodoroHint = t("timer.pomodoroHint", {
    count: pomodoro?.rounds || 4,
    work: pomodoro?.workMinutes || 25,
    rest: pomodoro?.breakMinutes || 5,
    rounds: pomodoro?.rounds || 4,
  });
  return (
    <>
      <Tabs
        testID="timer-mode"
        value={mode}
        onChange={(next) => form.setFieldValue("mode", next)}
        items={[
          { value: "stopwatch", label: t("timer.stopwatch") },
          { value: "pomodoro", label: t("timer.pomodoro") },
        ]}
      />
      <View className="gap-1 px-1">
        <SteadyText
          className="text-sm text-ink-soft"
          others={[t("timer.stopwatchHint"), pomodoroHint]}
        >
          {timed ? pomodoroHint : t("timer.stopwatchHint")}
        </SteadyText>
        {/* Its line stays in the stopwatch: what is below moves with no choice of the mode. */}
        <View
          className={`flex-row ${timed ? "" : "opacity-0"}`}
          pointerEvents={timed ? "auto" : "none"}
          accessibilityElementsHidden={!timed}
          importantForAccessibility={timed ? "auto" : "no-hide-descendants"}
        >
          <Text
            testID="timer-lengths"
            accessibilityRole="link"
            onPress={() => router.push("/school/settings")}
            className="text-sm font-bold text-brand"
          >
            {t("timer.changeLengths")}
          </Text>
        </View>
      </View>
      <form.AppField name="subjectId">
        {(field) => (
          <field.Control>
            {(value: string, change) => (
              <SubjectChoice testID="timer-subject" value={value} onChange={change} />
            )}
          </field.Control>
        )}
      </form.AppField>
      <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="timer-memo"
            label={t("timer.memo")}
            maxLength={SCHOOL_MEMO_MAX}
            placeholder={t("timer.memoPlaceholder")}
          />
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton testID="timer-start" block size="lg">
          {t("timer.start")}
        </form.SubmitButton>
      </form.AppForm>
    </>
  );
}

function Running({ session }: { session: school.StudySession }) {
  const { t } = useTranslation(NS);
  const { colors } = useTheme();
  const now = useNow(250);
  const view = timerAt(session.timer, now);
  const studied = studiedSecondsAt(session, now);
  const paused = session.state === school.SessionState.PAUSED;
  const pomodoro = session.timer?.mode === school.StudyMode.POMODORO;
  const idleSeconds = useStudyTimer((state) => state.idleSeconds);
  const reminders = useReminderPermission(idleSeconds);
  // Only a running timer is stopped by silence; a paused one waits.
  const running = session.state === school.SessionState.RUNNING;

  const control = useMutation({
    mutationFn: (action: "pause" | "resume" | "skip") =>
      asAccount(async () => {
        const client = studyClient();
        const response =
          action === "pause"
            ? await client.pauseStudySession({})
            : action === "resume"
              ? await client.resumeStudySession({})
              : await client.skipStudyPhase({});
        return response.session;
      }),
    onSuccess: (next) => next && takeSession(next),
    onError: fail,
  });
  const [sheet, setSheet] = useState<"stop" | "cheers">();

  return (
    <>
      <TimerFace view={view} studiedSeconds={studied} />
      <View className="min-h-7 flex-row flex-wrap items-center justify-center gap-2">
        <SubjectPill subject={session.subject} />
        {session.memo ? (
          <Text numberOfLines={1} className="max-w-full text-sm text-ink-soft">
            {session.memo}
          </Text>
        ) : null}
        {session.cheerCount > 0 && (
          <Pressable
            testID="timer-cheers"
            accessibilityRole="button"
            accessibilityLabel={t("study.cheersCount", { count: session.cheerCount })}
            hitSlop={8}
            onPress={() => setSheet("cheers")}
            className="h-7 justify-center rounded-full bg-sun px-2.5"
          >
            <Text className="text-sm font-black" style={{ color: INK_ON_BRIGHT }}>
              📣 {session.cheerCount}
            </Text>
          </Pressable>
        )}
      </View>
      {session.roomId ? (
        <View className="gap-2">
          <Text className="text-center text-sm text-ink-soft">{t("timer.inRoom")}</Text>
          <Button
            testID="timer-room"
            block
            onPress={() => router.push(`/school/room?roomId=${session.roomId}`)}
          >
            {t("timer.backToRoom")}
          </Button>
        </View>
      ) : (
        <View className="flex-row items-center justify-center gap-3">
          <Button
            testID={paused ? "timer-resume" : "timer-pause"}
            variant={paused ? "lime" : "secondary"}
            icon={
              paused ? (
                <Play size={16} color={INK_ON_BRIGHT} />
              ) : (
                <Pause size={16} color={colors.ink} />
              )
            }
            labels={[t("timer.pause"), t("timer.resume")]}
            loading={control.isPending}
            onPress={() => control.mutate(paused ? "resume" : "pause")}
          >
            {paused ? t("timer.resume") : t("timer.pause")}
          </Button>
          {pomodoro && (
            // Off in a pause: 「おわる」 stays where it is.
            <IconButton
              testID="timer-skip"
              label={t("timer.skip")}
              icon={<SkipForward size={20} color={colors.ink} />}
              disabled={control.isPending || paused}
              onPress={() => control.mutate("skip")}
            />
          )}
          <Button
            testID="timer-stop"
            variant="danger"
            icon={<Square size={16} color={INK_ON_BRIGHT} />}
            disabled={control.isPending}
            onPress={() => setSheet("stop")}
          >
            {t("timer.stop")}
          </Button>
        </View>
      )}
      {running && reminders.permission !== undefined && reminders.permission !== "granted" ? (
        <View testID="timer-reminder-off" className="gap-2 rounded-2xl bg-sun p-3">
          <Text className="text-sm font-bold" style={{ color: INK_ON_BRIGHT }}>
            {t("mobile:school.reminderOff", {
              count: Math.round(idleSeconds / 60),
              minutes: Math.round(idleSeconds / 60),
            })}
          </Text>
          <Button
            testID="timer-reminder-on"
            size="sm"
            variant="secondary"
            onPress={() => void reminders.turnOn()}
          >
            {t("mobile:school.reminderTurnOn")}
          </Button>
        </View>
      ) : (
        <Text className="text-center text-xs text-ink-faint">
          {t("mobile:school.timerNote", {
            count: Math.round(idleSeconds / 60),
            minutes: Math.round(idleSeconds / 60),
          })}
        </Text>
      )}
      <Sheet visible={sheet === "stop"} onClose={() => setSheet(undefined)} testID="timer-stopping">
        {sheet === "stop" && <StopForm session={session} onDone={() => setSheet(undefined)} />}
      </Sheet>
      <Sheet
        visible={sheet === "cheers"}
        onClose={() => setSheet(undefined)}
        testID="timer-cheers-sheet"
      >
        <View className="gap-3 pb-4">
          <Heading>{t("study.cheersTitle")}</Heading>
          <Cheers sessionId={session.id} />
        </View>
      </Sheet>
    </>
  );
}

/** Ends the session, with a last chance to note what was done. */
function StopForm({ session, onDone }: { session: school.StudySession; onDone(): void }) {
  const { t, i18n } = useTranslation(NS);
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: { memo: session.memo },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await asAccount(() => studyClient().stopStudySession(value));
        if (!response) return;
        takeSession(undefined);
        refreshSchool(queryClient, "study", "studying");
        const seconds = response.session ? studiedSeconds(response.session) : 0;
        const progress = response.progress;
        const reachedNow =
          progress?.goalReached && progress.todaySeconds - seconds < progress.goalMinutes * 60;
        say(SCHOOL_ANSWERS, reachedNow ? "timer.goalReached" : "timer.stopped", {
          time: studyTime(seconds, i18n.language),
        });
        onDone();
      } catch (error) {
        showRefusal(formApi, error, {}, NS);
      }
    },
  });
  return (
    <FormScrollView
      contentContainerClassName="gap-4 pb-4"
      footer={
        <>
          <form.AppForm>
            <form.SubmitButton testID="timer-finish" block>
              {t("timer.finish")}
            </form.SubmitButton>
          </form.AppForm>
          <Button testID="timer-keep-going" block variant="ghost" onPress={onDone}>
            {t("timer.keepGoing")}
          </Button>
        </>
      }
    >
      <Heading lead={t("timer.stopBody")}>{t("timer.stopTitle")}</Heading>
      <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="timer-stop-memo"
            label={t("timer.memo")}
            maxLength={SCHOOL_MEMO_MAX}
            placeholder={t("timer.memoPlaceholder")}
          />
        )}
      </form.AppField>
    </FormScrollView>
  );
}

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;
/** The face's side in points: the web's 16rem. */
const FACE_SIZE = 256;

/**
 * The face of a timer: the digits (counting up for a stopwatch, down for a
 * pomodoro phase) inside a ring that empties with the phase. `studiedSeconds` is the caller's own
 * study time (left out for a room the caller is not in: a stopwatch then
 * shows how long the room's timer has run).
 */
export function TimerFace({ view, studiedSeconds }: { view: TimerView; studiedSeconds?: number }) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const pomodoro = view.mode === school.StudyMode.POMODORO;
  const running = view.state === school.TimerState.RUNNING;
  const tint = !running
    ? colors["ink-faint"]
    : isBreak(view.phase)
      ? colors["word-sky"]
      : colors["word-brand"];
  const fraction =
    pomodoro && view.phaseMs > 0 ? Math.min(1, Math.max(0, view.remainingMs / view.phaseMs)) : 1;
  const digits = pomodoro
    ? timerText(Math.ceil(view.remainingMs / 1000))
    : timerText(studiedSeconds ?? view.elapsedMs / 1000);
  return (
    <View
      className="items-center justify-center self-center"
      style={{ width: FACE_SIZE, height: FACE_SIZE }}
    >
      <Svg
        viewBox="0 0 120 120"
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          transform: [{ rotate: "-90deg" }],
        }}
      >
        <Circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          strokeWidth={9}
          stroke={colors["surface-3"]}
        />
        <Circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          strokeWidth={9}
          strokeLinecap="round"
          stroke={tint}
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - fraction)}
        />
      </Svg>
      <Text className="text-sm font-black" style={{ color: tint }}>
        {t(`timer.phase.${phaseKey(view)}`)}
        {pomodoro && view.state !== school.TimerState.IDLE
          ? `  ${t("timer.round", { round: ((view.round - 1) % view.rounds) + 1, rounds: view.rounds })}`
          : ""}
      </Text>
      <Text
        testID="timer-clock"
        accessibilityLabel={t("timer.clock")}
        className="font-black text-ink"
        style={{ fontSize: 46, fontVariant: ["tabular-nums"] }}
      >
        {digits}
      </Text>
      {pomodoro && (
        // Its line is there before there is anything to count: going into a room moves no clock.
        <Text
          accessibilityElementsHidden={studiedSeconds === undefined}
          importantForAccessibility={studiedSeconds === undefined ? "no" : "auto"}
          className={`mt-1 text-xs font-bold text-ink-soft ${studiedSeconds === undefined ? "opacity-0" : ""}`}
        >
          {t("timer.studied", { time: studyTime(studiedSeconds ?? 0, i18n.language) })}
        </Text>
      )}
    </View>
  );
}

/** The way to the timer on the school screen: what it shows now, or today's study time and the streak. */
export function TimerEntry() {
  const { t, i18n } = useTranslation(NS);
  const { data: progress } = useProgress();
  const { colors } = useTheme();
  const session = useStudyTimer((state) => state.session);
  return (
    // Drawn by hand: the way to the timer, a card in the brand's colour with its running clock
    <Pressable
      testID="school-timer-entry"
      accessibilityRole="button"
      onPress={() => router.push("/school/study")}
      className="flex-row items-center gap-3 rounded-card bg-brand px-4 py-3"
      style={sticker(colors)}
    >
      <Text className="text-2xl">{session ? "🔥" : "⏱️"}</Text>
      <View className="flex-1">
        <Text className="font-black text-on-brand">{t("timer.title")}</Text>
        {session ? (
          <EntryClock session={session} />
        ) : (
          <View testID="school-timer-today" className="flex-row flex-wrap">
            <Text className="text-sm font-bold text-on-brand">
              {progress
                ? `${t("study.today")} ${studyTime(progress.todaySeconds, i18n.language)} · `
                : " "}
            </Text>
            {progress && (
              <>
                {/* A text of its own: a part of one takes no filter. */}
                <Text className="text-sm" style={flameStyle(progress.streakDays)}>
                  🔥
                </Text>
                <Text className="text-sm font-bold text-on-brand">
                  {` ${t("common:streak.days", { count: progress.streakDays })}`}
                </Text>
              </>
            )}
          </View>
        )}
      </View>
      <Play size={20} color={colors["on-brand"]} />
    </Pressable>
  );
}

function EntryClock({ session }: { session: school.StudySession }) {
  const { t } = useTranslation(NS);
  const now = useNow(1000);
  const view = timerAt(session.timer, now);
  return (
    <Text className="text-sm font-bold text-on-brand" style={{ fontVariant: ["tabular-nums"] }}>
      {t(`timer.phase.${phaseKey(view)}`)} · {timerText(studiedSecondsAt(session, now))}
    </Text>
  );
}
