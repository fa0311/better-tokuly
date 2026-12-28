import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type MessageInitShape, school } from "@tokuly/api";
import { refreshSchool, schoolKeys } from "@tokuly/core/school";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { Panel } from "#/components/card";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { NotRead, notRead, Page, Section, Skeleton } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { asAccount, NS, settingsClient, useSchoolSettings } from "./data";

type Change = Partial<
  Pick<
    school.SchoolSettings,
    | "dailyGoalMinutes"
    | "studyVisibility"
    | "shareStudyActivity"
    | "joinRanking"
    | "cheerNotifications"
    | "classSoonMinutes"
    | "assignmentReminders"
  >
> & { pomodoro?: MessageInitShape<typeof school.PomodoroConfigSchema> };

/** The lengths of a pomodoro: what stands while none is set, and the most the server takes. */
const POMODORO = [
  { field: "workMinutes", fallback: 25, max: 180 },
  { field: "breakMinutes", fallback: 5, max: 60 },
  { field: "longBreakMinutes", fallback: 15, max: 120 },
  { field: "rounds", fallback: 4, max: 12 },
] as const;

/**
 * `/school/settings`: the daily goal, who sees the studying, the ranking, the pomodoro's lengths and
 * the reminders, as on the web. A switch saves as it moves, a number when its field is left; a
 * refusal puts it back.
 */
export function SchoolSettingsScreen() {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const settings = useSchoolSettings();
  /** Lays only what changed over what is known: another change may be on its way beside it. */
  const show = (part: Partial<school.SchoolSettings>) =>
    queryClient.setQueryData<school.SchoolSettings | null>(schoolKeys.settings, (now) =>
      now ? { ...now, ...part } : now,
    );
  const partOf = (from: school.SchoolSettings, change: Change): Partial<school.SchoolSettings> =>
    Object.fromEntries((Object.keys(change) as (keyof Change)[]).map((key) => [key, from[key]]));
  const update = useMutation({
    mutationFn: (change: Change) => asAccount(() => settingsClient().updateSchoolSettings(change)),
    onMutate: (change) => {
      // A read that began before the change would put the old value back.
      void queryClient.cancelQueries({ queryKey: schoolKeys.settings });
      const before = queryClient.getQueryData<school.SchoolSettings | null>(schoolKeys.settings);
      show(change as Partial<school.SchoolSettings>);
      return before ? partOf(before, change) : {};
    },
    onSuccess: (answer, change) => {
      if (!answer?.settings) return;
      show(partOf(answer.settings, change));
      refreshSchool(queryClient, "study", "studying");
    },
    onError: (error, _change, before) => {
      if (before) show(before);
      toast.error(errorMessage(error, { namespace: NS }));
    },
  });

  if (notRead(settings))
    return (
      <Page>
        <NotRead
          query={settings}
          namespace={NS}
          testID="school-settings-failed"
          loading={
            <>
              <Skeleton className="h-96 w-full" />
              <Skeleton className="h-48 w-full" />
            </>
          }
        />
      </Page>
    );
  const data = settings.data;
  if (!data) return <Page>{null}</Page>;
  const pomodoro = Object.fromEntries(
    POMODORO.map(({ field, fallback }) => [field, data.pomodoro?.[field] || fallback]),
  );
  return (
    <Page testID="school-settings-screen">
      <Section title={t("settings.study")}>
        <View className="px-4 pt-4 pb-1">
          <NumberSetting
            testID="school-settings-goal"
            label={t("settings.goal")}
            hint={t("settings.goalHint")}
            value={data.dailyGoalMinutes}
            min={0}
            max={1440}
            onCommit={(dailyGoalMinutes) => update.mutate({ dailyGoalMinutes })}
          />
        </View>
        <SelectField
          testID="school-settings-visibility"
          label={t("settings.visibility")}
          hint={t("settings.visibilityHint")}
          value={String(data.studyVisibility || school.StudyVisibility.FRIENDS)}
          onChange={(value) =>
            update.mutate({ studyVisibility: Number(value) as school.StudyVisibility })
          }
          options={[
            {
              value: String(school.StudyVisibility.FRIENDS),
              label: t("settings.visibilityFriends"),
            },
            { value: String(school.StudyVisibility.NOBODY), label: t("settings.visibilityNobody") },
          ]}
        />
        <SwitchRow
          testID="school-settings-activity"
          label={t("settings.shareActivity")}
          hint={t("settings.shareActivityHint")}
          value={data.shareStudyActivity}
          onChange={(shareStudyActivity) => update.mutate({ shareStudyActivity })}
        />
        <SwitchRow
          testID="school-settings-ranking"
          label={t("settings.ranking")}
          hint={t("settings.rankingHint")}
          value={data.joinRanking}
          onChange={(joinRanking) => update.mutate({ joinRanking })}
        />
        <SwitchRow
          testID="school-settings-cheers"
          label={t("settings.cheers")}
          hint={t("settings.cheersHint")}
          value={data.cheerNotifications}
          onChange={(cheerNotifications) => update.mutate({ cheerNotifications })}
        />
      </Section>
      <Section title={t("settings.pomodoro")}>
        <Panel className="flex-row flex-wrap justify-between gap-y-3">
          {POMODORO.map(({ field, max }) => (
            <View key={field} className="w-[48%]">
              <NumberSetting
                testID={`school-settings-${field}`}
                label={t(`settings.pomodoroFields.${field}`)}
                value={pomodoro[field] ?? 0}
                min={1}
                max={max}
                onCommit={(value) => update.mutate({ pomodoro: { ...pomodoro, [field]: value } })}
              />
            </View>
          ))}
        </Panel>
      </Section>
      <Section title={t("settings.reminders")}>
        <View className="px-4 pt-4 pb-1">
          <NumberSetting
            testID="school-settings-class-soon"
            label={t("settings.classSoon")}
            hint={t("settings.classSoonHint")}
            value={data.classSoonMinutes}
            min={0}
            max={120}
            onCommit={(classSoonMinutes) => update.mutate({ classSoonMinutes })}
          />
        </View>
        <SwitchRow
          testID="school-settings-assignments"
          label={t("settings.assignmentReminders")}
          hint={t("settings.assignmentRemindersHint")}
          value={data.assignmentReminders}
          onChange={(assignmentReminders) => update.mutate({ assignmentReminders })}
        />
      </Section>
    </Page>
  );
}

/** A number saved when its field is left, by the keyboard's own key or by leaving the screen: not on every digit. */
function NumberSetting({
  label,
  hint,
  value,
  min,
  max,
  onCommit,
  testID,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onCommit(value: number): void;
  testID: string;
}) {
  const [text, setText] = useState(String(value));
  const [shown, setShown] = useState(value);
  // The saved value changed underneath (the server's answer, a refusal): show it.
  if (shown !== value) {
    setShown(value);
    setText(String(value));
  }
  const commit = () => {
    const typed = text.trim() === "" ? Number.NaN : Number(text);
    const next = Number.isFinite(typed) ? Math.min(max, Math.max(min, Math.round(typed))) : value;
    setText(String(next));
    if (next !== value) onCommit(next);
  };
  // A screen left with the field still in focus tells it nothing: what was typed is saved then.
  const latest = useRef(commit);
  useEffect(() => {
    latest.current = commit;
  });
  useEffect(() => () => latest.current(), []);
  return (
    <TextField
      testID={testID}
      label={label}
      hint={hint}
      value={text}
      onChangeText={setText}
      onEndEditing={commit}
      keyboardType="number-pad"
      maxLength={String(max).length}
      selectTextOnFocus
    />
  );
}
