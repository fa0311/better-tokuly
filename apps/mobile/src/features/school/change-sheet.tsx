import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { school } from "@tokuly/api";
import {
  changeKindKey,
  changeKinds,
  changeRequest,
  classStatusKey,
  dayLabel,
  newChangeDraft,
  periodHasClass,
  refreshSchool,
} from "@tokuly/core/school";
import {
  CHANGE_FIELD_OF_REASON,
  moveProblem,
  SCHOOL_MEMO_MAX,
  SCHOOL_NAME_MAX,
  schoolLineRule,
  schoolMemoRule,
} from "@tokuly/core/school/rules";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { showRefusal, useAppForm } from "#/components/form";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { Field, FieldRow } from "#/components/text-field";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { sticker, useTheme } from "#/lib/theme";
import { asAccount, NS, timetableClient, useSubjects } from "./data";

/**
 * One period of one date, opened from the day's classes: a one-off change
 * (休講, a move, another subject or room, 補講), or a change made before
 * taken back. The usual timetable stays as it is. The draft and its
 * request are `@tokuly/core/school`'s, as on the web.
 */
export function ChangeSheet({
  day,
  period,
  onClose,
}: {
  day: school.TimetableDay;
  /** Unset: closed. */
  period: number | undefined;
  onClose(): void;
}) {
  return (
    <Sheet visible={period !== undefined} onClose={onClose} testID="school-change">
      {period !== undefined && (
        // Another period is another form.
        <ChangeForm key={`${day.date}-${period}`} day={day} period={period} onDone={onClose} />
      )}
    </Sheet>
  );
}

function ChangeForm({
  day,
  period,
  onDone,
}: {
  day: school.TimetableDay;
  period: number;
  onDone(): void;
}) {
  const { t, i18n } = useTranslation(NS);
  const queryClient = useQueryClient();
  const subjects = useSubjects();
  const [opened] = useState(() => newChangeDraft(day, period));
  const changes = day.classes.filter((item) => item.period === period && item.changeId);
  const failed = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));
  const done = (answer: unknown) => {
    if (!answer) return;
    refreshSchool(queryClient, "timetable");
    onDone();
  };
  const form = useAppForm({
    defaultValues: opened,
    onSubmit: async ({ value, formApi }) => {
      try {
        done(
          await asAccount(() =>
            timetableClient().createTimetableChange(changeRequest(day, period, value)),
          ),
        );
      } catch (error) {
        showRefusal(formApi, error, CHANGE_FIELD_OF_REASON, NS);
      }
    },
  });
  const { kind, subjectId, toPeriod } = useStore(form.store, (state) => state.values);
  const undo = useMutation({
    mutationFn: (changeId: string) =>
      asAccount(() => timetableClient().deleteTimetableChange({ changeId })),
    onSuccess: done,
    onError: failed,
  });
  const kinds = changeKinds(periodHasClass(day, period));
  const withClass = kind === school.ChangeKind.REPLACED || kind === school.ChangeKind.EXTRA;

  return (
    <FormScrollView contentContainerClassName="gap-4 pb-4">
      <View className="gap-0.5">
        <Text className="text-xl font-black text-ink">
          {t("change.title", { date: dayLabel(day.date, i18n.language), period })}
        </Text>
        <Text className="text-sm text-ink-soft">{t("change.lead")}</Text>
      </View>
      {changes.map((item) => (
        <View
          key={item.changeId}
          className="flex-row items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2"
        >
          <Text className="flex-1 text-sm font-bold text-ink" numberOfLines={1}>
            {t(`day.status.${classStatusKey(item.status) ?? "replaced"}`)} · {item.subject?.name}
          </Text>
          <Button
            testID={`change-undo-${item.changeId}`}
            size="sm"
            variant="secondary"
            loading={undo.isPending}
            onPress={() => undo.mutate(item.changeId)}
          >
            {t("change.undo")}
          </Button>
        </View>
      ))}
      {kinds.length > 1 && (
        <Chips
          label={t("change.kind")}
          testID="change-kind"
          value={kind}
          options={kinds.map((value) => ({
            value,
            label: t(`change.${changeKindKey(value)}`),
          }))}
          onChange={(next) => form.setFieldValue("kind", next)}
        />
      )}
      {kind === school.ChangeKind.CANCELLED && (
        <Text className="px-1 text-sm text-ink-soft">{t("change.cancelledHint")}</Text>
      )}
      {kind === school.ChangeKind.MOVED && (
        <>
          <form.AppField
            name="toDate"
            validators={{
              onChange: ({ value, fieldApi }) =>
                moveProblem({ ...fieldApi.form.state.values, toDate: value }, day.date, period),
            }}
          >
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="change-to-date"
                label={t("change.toDate")}
                placeholder="2026-12-01"
                keyboardType="numbers-and-punctuation"
                maxLength={10}
              />
            )}
          </form.AppField>
          <Chips
            label={t("change.toPeriod")}
            testID="change-to-period"
            value={toPeriod}
            options={day.periods.map((item) => ({
              value: item.number,
              label: t("day.period", { period: item.number }),
            }))}
            onChange={(next) => {
              form.setFieldValue("toPeriod", next);
              // The date is wrong or right with the period.
              void form.validateField("toDate", "change");
            }}
          />
        </>
      )}
      {withClass && (
        <>
          <Chips
            label={
              kind === school.ChangeKind.REPLACED ? t("change.replacedSubject") : t("subjects.one")
            }
            testID="change-subject"
            value={subjectId}
            options={[
              ...(kind === school.ChangeKind.REPLACED
                ? [{ value: "", label: t("subjects.none") }]
                : []),
              ...(subjects.data ?? []).map((subject) => ({
                value: subject.id,
                label: subject.name,
              })),
            ]}
            onChange={(next) => form.setFieldValue("subjectId", next)}
          />
          <FieldRow className="flex-row gap-3">
            <View className="flex-1">
              <form.AppField name="teacher" validators={{ onChange: schoolLineRule }}>
                {(field) => (
                  <field.TextField
                    namespace={NS}
                    testID="change-teacher"
                    label={t("subjects.teacher")}
                    maxLength={SCHOOL_NAME_MAX}
                  />
                )}
              </form.AppField>
            </View>
            <View className="flex-1">
              <form.AppField name="room" validators={{ onChange: schoolLineRule }}>
                {(field) => (
                  <field.TextField
                    namespace={NS}
                    testID="change-room"
                    label={t("subjects.room")}
                    maxLength={SCHOOL_NAME_MAX}
                  />
                )}
              </form.AppField>
            </View>
          </FieldRow>
        </>
      )}
      <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="change-memo"
            label={t("timetable.memo")}
            maxLength={SCHOOL_MEMO_MAX}
          />
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton
          testID="change-save"
          block
          disabled={(kind === school.ChangeKind.EXTRA && !subjectId) || undo.isPending}
        >
          {t("change.save")}
        </form.SubmitButton>
      </form.AppForm>
    </FormScrollView>
  );
}

/** One of a few choices, as a row of chips. */
function Chips<T extends string | number>({
  label,
  testID,
  value,
  options,
  onChange,
}: {
  label: string;
  testID: string;
  value: T;
  options: { value: T; label: string }[];
  onChange(value: T): void;
}) {
  const { colors } = useTheme();
  return (
    <Field label={label}>
      <View
        className="flex-row flex-wrap gap-2"
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
      >
        {options.map((option) => {
          const on = option.value === value;
          return (
            <Pressable
              key={String(option.value)}
              testID={`${testID}-${option.value}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => onChange(option.value)}
              className={`h-10 justify-center rounded-full px-4 ${on ? "bg-ink" : "bg-surface-2"}`}
              style={on ? sticker(colors, "sm") : undefined}
            >
              <Text className={`font-black ${on ? "text-surface" : "text-ink"}`}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Field>
  );
}
