import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fromDate, type school, toDate } from "@tokuly/api";
import { formatClock } from "@tokuly/core/format";
import { combine, timeOf, ymd } from "@tokuly/core/plans";
import { addDays, refreshSchool } from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import {
  ASSIGNMENT_FIELD_OF_REASON,
  ASSIGNMENT_TITLE_MAX,
  assignmentTitleRule,
  SCHOOL_MEMO_MAX,
  schoolMemoRule,
} from "@tokuly/core/school/rules";
import { router } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ChoiceChips } from "#/components/choice-chips";
import { confirm } from "#/components/confirm";
import { isUnsaved, savedWhole, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { useUnsavedGuard } from "#/components/leave-guard";
import { Page, Section } from "#/components/page";
import { PickerSheet } from "#/components/picker-sheet";
import { RemoveButton } from "#/components/remove-button";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { asAccount, assignmentClient, NS, useAccountNow } from "./data";
import { DayInput } from "./day-input";
import { SubjectChoice } from "./subject-choice";

const complain = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

/** The usual days, counted from the account's today, by the chip that says so. */
const DUE_DAYS = { today: 0, tomorrow: 1, dayAfter: 2, nextWeek: 7 } as const;
type DueDay = keyof typeof DUE_DAYS;

const END_OF_DAY = "23:59";

/**
 * An assignment, new or to change, as the web's dialog: what to do, its subject, when it is due (a
 * day and a time on the account's clock, with the usual days one tap away for a new one), a memo and
 * its reminders; and removing it. A new one is due at the end of tomorrow until something else is
 * chosen.
 */
export function AssignmentForm({ assignment }: { assignment?: school.Assignment }) {
  const testID = assignment ? "edit-assignment" : "new-assignment";
  const { t, i18n } = useTranslation(NS);
  const queryClient = useQueryClient();
  const { date: today, zone } = useAccountNow(60_000);
  const [opened] = useState(() => {
    const dueAt = toDate(assignment?.dueAt);
    return dueAt
      ? { day: ymd(dueAt, zone), time: timeOf(dueAt, zone) }
      : { day: addDays(today, 1), time: END_OF_DAY };
  });
  const [picking, setPicking] = useState(false);

  /** `whole`: nothing more was typed meanwhile. */
  const finish = (answer: unknown, whole = true) => {
    if (!answer) return;
    refreshSchool(queryClient, "assignments");
    if (whole) guard.leave(() => router.back());
  };
  const form = useAppForm({
    defaultValues: {
      title: assignment?.title ?? "",
      subjectId: assignment?.subject?.id ?? "",
      due: opened,
      memo: assignment?.memo ?? "",
      remind: assignment?.remind ?? true,
    },
    onSubmit: async ({ value, formApi }) => {
      const due = combine(value.due.day, value.due.time, zone);
      const input = {
        title: value.title.trim(),
        subjectId: value.subjectId,
        dueAt: due ? fromDate(due) : undefined,
        memo: value.memo,
        remind: value.remind,
      };
      try {
        const answer = await asAccount<unknown>(() =>
          assignment
            ? assignmentClient().updateAssignment({ assignmentId: assignment.id, ...input })
            : assignmentClient().createAssignment(input),
        );
        if (answer && !assignment)
          say(SCHOOL_ANSWERS, value.remind ? "assignments.addedWithReminder" : "assignments.added");
        finish(answer, !assignment || savedWhole(formApi, value));
      } catch (error) {
        showRefusal(formApi, error, ASSIGNMENT_FIELD_OF_REASON, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const guard = useUnsavedGuard(useStore(form.store, () => isUnsaved(form)));
  const remove = useMutation({
    mutationFn: () =>
      asAccount(() => assignmentClient().deleteAssignment({ assignmentId: assignment?.id ?? "" })),
    onSuccess: finish,
    onError: complain,
  });

  return (
    <Page testID={testID}>
      <form.AppField name="title" validators={{ onChange: assignmentTitleRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="assignment-title"
            label={t("assignments.titleField")}
            placeholder={t("assignments.titlePlaceholder")}
            maxLength={ASSIGNMENT_TITLE_MAX}
            autoFocus={!assignment}
          />
        )}
      </form.AppField>
      <form.AppField name="subjectId">
        {(field) => (
          <field.Control>
            {(value: string, change) => (
              <SubjectChoice testID="assignment-subject" value={value} onChange={change} />
            )}
          </field.Control>
        )}
      </form.AppField>
      <form.AppField
        name="due"
        validators={{
          onChange: ({ value }) =>
            combine(value.day, value.time, zone) ? undefined : "DUE_REQUIRED",
        }}
      >
        {(field) => (
          <field.Field label={t("assignments.due")} namespace={NS} live>
            {({ day, time }: typeof opened, change, wrong) => (
              <>
                {!assignment && (
                  <View className="pb-1">
                    <ChoiceChips
                      wrap
                      testID="assignment-due"
                      label={t("assignments.due")}
                      options={(Object.keys(DUE_DAYS) as DueDay[]).map((key) => ({
                        value: key,
                        label: t(`mobile:school.dueDays.${key}`),
                      }))}
                      value={(Object.keys(DUE_DAYS) as DueDay[]).find(
                        (key) => addDays(today, DUE_DAYS[key]) === day,
                      )}
                      onChange={(key) => change({ day: addDays(today, DUE_DAYS[key]), time })}
                    />
                  </View>
                )}
                <View className="flex-row gap-2">
                  <View className="flex-1">
                    <DayInput
                      testID="assignment-due-day"
                      label={t("assignments.due")}
                      value={day}
                      onChange={(next) => change({ day: next, time })}
                      wrong={wrong}
                    />
                  </View>
                  <Pressable
                    testID="assignment-due-time"
                    accessibilityRole="button"
                    accessibilityLabel={`${t("assignments.due")} ${formatClock(i18n.language, time)}`}
                    onPress={() => setPicking(true)}
                    className={`h-12 justify-center rounded-control border-2 bg-surface px-4 active:bg-surface-2 ${wrong ? "border-danger" : "border-line"}`}
                  >
                    <Text className="text-base text-ink">{formatClock(i18n.language, time)}</Text>
                  </Pressable>
                </View>
                <PickerSheet
                  testID="assignment-due-time"
                  visible={picking}
                  title={t("assignments.due")}
                  value={combine(day, time, zone) ?? new Date()}
                  zone={zone}
                  mode="time"
                  minuteInterval={1}
                  confirmLabel={t("common:actions.done")}
                  onSelect={(picked) => change({ day, time: timeOf(picked, zone) })}
                  onClose={() => setPicking(false)}
                />
              </>
            )}
          </field.Field>
        )}
      </form.AppField>
      <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="assignment-memo"
            label={t("assignments.memo")}
            maxLength={SCHOOL_MEMO_MAX}
            multiline
          />
        )}
      </form.AppField>
      <Section>
        <form.AppField name="remind">
          {(field) => (
            <field.Control>
              {(value: boolean, change) => (
                <SwitchRow
                  testID="assignment-remind"
                  label={t("assignments.remind")}
                  hint={t("assignments.remindHint")}
                  value={value}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
      </Section>
      <form.AppForm>
        <form.SubmitButton testID="assignment-save" block size="lg" disabled={remove.isPending}>
          {assignment ? t("common:actions.save") : t("assignments.addAction")}
        </form.SubmitButton>
      </form.AppForm>
      {assignment && (
        <RemoveButton
          testID="assignment-delete"
          loading={remove.isPending}
          disabled={submitting}
          onPress={() =>
            void confirm({
              title: t("assignments.deleteTitle"),
              description: assignment.title,
              confirmLabel: t("common:actions.delete"),
              danger: true,
              send: () => remove.mutateAsync(),
            })
          }
        >
          {t("common:actions.delete")}
        </RemoveButton>
      )}
    </Page>
  );
}
