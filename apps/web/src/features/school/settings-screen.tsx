import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type MessageInitShape, school } from "@tokuly/api";
import { STUDYING_FOR } from "@tokuly/core/audience/school";
import { refreshSchool, schoolKeys } from "@tokuly/core/school";
import { useState } from "react";
import { AudienceField } from "#/components/audience-field";
import { Block } from "#/components/ui/block";
import { Panel } from "#/components/ui/card";
import { TextField } from "#/components/ui/field";
import { NotRead, notRead } from "#/components/ui/not-read";
import { SwitchRow } from "#/components/ui/switch";
import { useTranslation } from "#/lib/use-translation";
import { settingsClient, toastError, useSchoolSettings } from "./api";
import { RowsSkeleton, SchoolPage } from "./parts";

type Patch = MessageInitShape<typeof school.UpdateSchoolSettingsRequestSchema>;

/** The school settings: reminders, who sees the studying, the ranking, the daily goal, the pomodoro lengths. */
export function SchoolSettingsScreen() {
  const { t } = useTranslation("school");
  const queryClient = useQueryClient();
  const settings = useSchoolSettings();
  const update = useMutation({
    mutationFn: (patch: Patch) => settingsClient().updateSchoolSettings(patch),
    onMutate: (patch) => {
      // Switches answer at once; the server's version replaces this when it arrives.
      const { pomodoro: _pomodoro, ...simple } = patch as Record<string, unknown>;
      queryClient.setQueryData<school.SchoolSettings>(schoolKeys.settings, (current) =>
        current ? ({ ...current, ...simple } as school.SchoolSettings) : current,
      );
    },
    onSuccess: (response) => {
      queryClient.setQueryData(schoolKeys.settings, response.settings);
      refreshSchool(queryClient, "study", "studying");
    },
    onError: (error) => {
      toastError(error);
      void queryClient.invalidateQueries({ queryKey: schoolKeys.settings });
    },
  });
  const data = settings.data;

  return (
    <SchoolPage back="/school" title={t("settings.title")}>
      {notRead(settings) || !data ? (
        <NotRead query={settings} namespace="school" loading={<RowsSkeleton rows={5} />} />
      ) : (
        <>
          <Block className="mt-6 first:mt-0" title={t("settings.study")}>
            <Panel className="flex flex-col gap-3">
              <NumberSetting
                label={t("settings.goal")}
                hint={t("settings.goalHint")}
                value={data.dailyGoalMinutes}
                min={0}
                max={1440}
                onCommit={(dailyGoalMinutes) => update.mutate({ dailyGoalMinutes })}
              />
              <AudienceField
                what={t("settings.studying")}
                offer={STUDYING_FOR}
                value={data.studyVisibility || school.StudyVisibility.FRIENDS}
                onChange={(studyVisibility) => update.mutate({ studyVisibility })}
                note={t("settings.visibilityHint")}
              />
              <div className="-mx-3 flex flex-col">
                <SwitchRow
                  label={t("settings.shareActivity")}
                  hint={t("settings.shareActivityHint")}
                  checked={data.shareStudyActivity}
                  onChange={(shareStudyActivity) => update.mutate({ shareStudyActivity })}
                />
                <SwitchRow
                  label={t("settings.ranking")}
                  hint={t("settings.rankingHint")}
                  checked={data.joinRanking}
                  onChange={(joinRanking) => update.mutate({ joinRanking })}
                />
                <SwitchRow
                  label={t("settings.cheers")}
                  hint={t("settings.cheersHint")}
                  checked={data.cheerNotifications}
                  onChange={(cheerNotifications) => update.mutate({ cheerNotifications })}
                />
              </div>
            </Panel>
          </Block>

          <Block className="mt-6 first:mt-0" title={t("settings.pomodoro")}>
            <Panel className="grid grid-cols-2 gap-3">
              {(
                [
                  ["workMinutes", 25, 180],
                  ["breakMinutes", 5, 60],
                  ["longBreakMinutes", 15, 120],
                  ["rounds", 4, 12],
                ] as const
              ).map(([field, fallback, max]) => (
                <NumberSetting
                  key={field}
                  label={t(`settings.pomodoroFields.${field}`)}
                  value={data.pomodoro?.[field] || fallback}
                  min={1}
                  max={max}
                  onCommit={(value) =>
                    update.mutate({
                      pomodoro: {
                        workMinutes: data.pomodoro?.workMinutes || 25,
                        breakMinutes: data.pomodoro?.breakMinutes || 5,
                        longBreakMinutes: data.pomodoro?.longBreakMinutes || 15,
                        rounds: data.pomodoro?.rounds || 4,
                        [field]: value,
                      },
                    })
                  }
                />
              ))}
            </Panel>
          </Block>

          <Block className="mt-6 first:mt-0" title={t("settings.reminders")}>
            <Panel className="flex flex-col gap-3">
              <NumberSetting
                label={t("settings.classSoon")}
                hint={t("settings.classSoonHint")}
                value={data.classSoonMinutes}
                min={0}
                max={120}
                onCommit={(classSoonMinutes) => update.mutate({ classSoonMinutes })}
              />
              <div className="-mx-3">
                <SwitchRow
                  label={t("settings.assignmentReminders")}
                  hint={t("settings.assignmentRemindersHint")}
                  checked={data.assignmentReminders}
                  onChange={(assignmentReminders) => update.mutate({ assignmentReminders })}
                />
              </div>
            </Panel>
          </Block>
        </>
      )}
    </SchoolPage>
  );
}

/** A number that is saved when the field is left (or Enter is pressed), not on every keystroke. */
function NumberSetting({
  label,
  hint,
  value,
  min,
  max,
  onCommit,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  onCommit(value: number): void;
}) {
  const [text, setText] = useState(String(value));
  const [shown, setShown] = useState(value);
  // The saved value changed underneath (the server's answer): show it.
  if (shown !== value) {
    setShown(value);
    setText(String(value));
  }
  const commit = () => {
    const next = Math.min(max, Math.max(min, Math.round(Number(text))));
    if (Number.isNaN(next)) setText(String(value));
    else if (next !== value) onCommit(next);
    else setText(String(value));
  };
  return (
    <TextField
      label={label}
      hint={hint}
      type="number"
      inputMode="numeric"
      min={min}
      max={max}
      value={text}
      onChange={(event) => setText(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") commit();
      }}
    />
  );
}
