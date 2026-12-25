import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { school } from "@tokuly/api";
import { combine, ymd } from "@tokuly/core/plans";
import { addDays, dayLabel, refreshSchool } from "@tokuly/core/school";
import {
  averageRule,
  DEFAULT_MAX_SCORE,
  EXAM_FIELD_OF_REASON,
  EXAM_SUBJECT_FIELD_OF_REASON,
  endDateRule,
  examDayRule,
  examNameRule,
  examPeriodRule,
  maxScoreRule,
  rankRule,
  SCHOOL_MEMO_MAX,
  SCHOOL_NAME_MAX,
  schoolDateRule,
  schoolMemoRule,
  scoreRule,
} from "@tokuly/core/school/rules";
import { router, useLocalSearchParams } from "expo-router";
import { X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { FormField, reasonOf, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { EmptyState, Page, Section, Spinner } from "#/components/page";
import { PickerSheet } from "#/components/picker-sheet";
import { FieldRow } from "#/components/text-field";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { asAccount, examClient, NS, useAccountNow, useAccountTimeZone, useExam } from "./data";
import { SubjectChoice } from "./subject-choice";

const complain = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

/** The day of the field in context, on the account's calendar and chosen on the platform's picker; one with `emptyLabel` can be left empty. */
function DayField({
  testID,
  label,
  min,
  max,
  emptyLabel,
}: {
  testID: string;
  label: string;
  min?: string;
  max?: string;
  /** Shown when no day is chosen; a chosen day can then be cleared again. */
  emptyLabel?: string;
}) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const zone = useAccountTimeZone();
  const { date: today } = useAccountNow(60_000);
  const [open, setOpen] = useState(false);
  const at = (day: string | undefined, time: string) =>
    (day && combine(day, time, zone)) || undefined;
  return (
    <FormField<string> label={label} namespace={NS} live>
      {(value, change, wrong) => (
        <>
          <View className="flex-row gap-2">
            <Pressable
              testID={testID}
              accessibilityRole="button"
              onPress={() => setOpen(true)}
              className={`min-h-12 flex-1 justify-center rounded-control border-2 bg-surface px-4 active:bg-surface-2 ${wrong ? "border-danger" : "border-line"}`}
            >
              <Text className={`text-base font-bold ${value ? "text-ink" : "text-ink-faint"}`}>
                {value ? dayLabel(value, i18n.language) : (emptyLabel ?? "")}
              </Text>
            </Pressable>
            {emptyLabel && value ? (
              <IconButton
                testID={`${testID}-clear`}
                icon={<X size={18} color={colors["ink-soft"]} />}
                label={t("common:actions.delete")}
                onPress={() => change("")}
              />
            ) : null}
          </View>
          <PickerSheet
            testID={testID}
            visible={open}
            title={label}
            value={at(value || min || today, "12:00") ?? new Date()}
            zone={zone}
            mode="date"
            minimumDate={at(min, "00:00")}
            maximumDate={at(max, "23:59")}
            confirmLabel={t("common:actions.done")}
            onSelect={(picked) => change(ymd(picked, zone))}
            onClose={() => setOpen(false)}
          />
        </>
      )}
    </FormField>
  );
}

function Loading({ testID, missing }: { testID: string; missing: boolean }) {
  const { t } = useTranslation(NS);
  return (
    <Page testID={testID}>
      {missing ? <EmptyState emoji="🫥" title={t("errors:EXAM_NOT_FOUND")} /> : <Spinner />}
    </Page>
  );
}

/** `/school/exam-form[?examId=…]`: a new exam period, or changes to one: name, days, memo, the profile's countdown. */
export function ExamFormScreen() {
  const { examId = "" } = useLocalSearchParams<{ examId?: string }>();
  const query = useExam(examId);
  if (examId && !query.data)
    return <Loading testID="exam-form" missing={!query.isPending && !query.isLoadingError} />;
  return <ExamForm key={query.data?.id ?? "new"} exam={query.data ?? undefined} />;
}

function ExamForm({ exam }: { exam?: school.Exam }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const { date: today } = useAccountNow(60_000);
  const form = useAppForm({
    defaultValues: {
      name: exam?.name ?? "",
      startDate: exam?.startDate ?? addDays(today, 14),
      endDate: exam && exam.endDate !== exam.startDate ? exam.endDate : "",
      memo: exam?.memo ?? "",
      showOnProfile: exam?.showOnProfile ?? false,
    },
    onSubmit: async ({ value, formApi }) => {
      const input = {
        ...value,
        name: value.name.trim(),
        endDate: value.endDate || value.startDate,
      };
      try {
        const saved = await asAccount(async () =>
          exam
            ? (await examClient().updateExam({ examId: exam.id, ...input })).exam
            : (await examClient().createExam(input)).exam,
        );
        if (!saved) return;
        refreshSchool(queryClient, "exams");
        router.back();
        if (!exam) router.push({ pathname: "/school/exam", params: { examId: saved.id } });
      } catch (error) {
        showRefusal(formApi, error, EXAM_FIELD_OF_REASON, NS);
      }
    },
  });
  const startDate = useStore(form.store, (state) => state.values.startDate);
  return (
    <Page testID="exam-form">
      <form.AppField name="name" validators={{ onChange: examNameRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="exam-name"
            label={t("exams.name")}
            placeholder={t("exams.namePlaceholder")}
            maxLength={SCHOOL_NAME_MAX}
            autoFocus={!exam}
          />
        )}
      </form.AppField>
      <form.AppField name="startDate" validators={{ onChange: schoolDateRule() }}>
        {() => <DayField testID="exam-start" label={t("exams.start")} />}
      </form.AppField>
      <form.AppField
        name="endDate"
        validators={{
          onChangeListenTo: ["startDate"],
          onChange: ({ value, fieldApi }) =>
            reasonOf(endDateRule(fieldApi.form.state.values.startDate, true), value),
        }}
      >
        {() => <DayField testID="exam-end" label={t("exams.end")} min={startDate} emptyLabel="—" />}
      </form.AppField>
      <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="exam-memo"
            label={t("exams.memo")}
            maxLength={SCHOOL_MEMO_MAX}
            multiline
          />
        )}
      </form.AppField>
      <Section>
        <form.AppField name="showOnProfile">
          {(field) => (
            <field.Control>
              {(value: boolean, change) => (
                <SwitchRow
                  testID="exam-form-profile"
                  label={t("exams.showOnProfile")}
                  hint={t("exams.showOnProfileHint")}
                  value={value}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
      </Section>
      <form.AppForm>
        <form.SubmitButton testID="exam-save" block size="lg">
          {exam ? t("common:actions.save") : t("exams.addAction")}
        </form.SubmitButton>
      </form.AppForm>
    </Page>
  );
}

/** The exam and one of its subjects (`examSubjectId`, none for a new one) from the screen's params. */
function useExamSubject() {
  const { examId = "", examSubjectId = "" } = useLocalSearchParams<{
    examId: string;
    examSubjectId?: string;
  }>();
  const query = useExam(examId);
  const item = query.data?.subjects.find((subject) => subject.id === examSubjectId);
  const missing = !query.isPending && (!query.data || (examSubjectId !== "" && !item));
  return { exam: query.data ?? undefined, examSubjectId, item, missing };
}

/** `/school/exam-subject?examId=…[&examSubjectId=…]`: a subject of an exam: its day, period and scope; taking it out. */
export function ExamSubjectScreen() {
  const { exam, examSubjectId, item, missing } = useExamSubject();
  if (!exam || (examSubjectId && !item)) return <Loading testID="exam-subject" missing={missing} />;
  return <ExamSubjectForm key={item?.id ?? "new"} exam={exam} item={item} />;
}

function ExamSubjectForm({ exam, item }: { exam: school.Exam; item?: school.ExamSubject }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const finish = (answer: unknown) => {
    if (!answer) return;
    refreshSchool(queryClient, "exams");
    router.back();
  };
  const form = useAppForm({
    defaultValues: {
      subjectId: item?.subject?.id ?? "",
      date: item?.date ?? "",
      period: item?.period ? String(item.period) : "",
      scope: item?.scope ?? "",
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        finish(
          await asAccount(() =>
            examClient().putExamSubject({
              examId: exam.id,
              examSubjectId: item?.id ?? "",
              ...value,
              period: Number(value.period),
            }),
          ),
        );
      } catch (error) {
        showRefusal(formApi, error, EXAM_SUBJECT_FIELD_OF_REASON, NS);
      }
    },
  });
  const chosen = useStore(form.store, (state) => state.values.subjectId !== "");
  const { submitting } = useSubmitting(form);
  const remove = useMutation({
    mutationFn: () =>
      asAccount(() => examClient().deleteExamSubject({ examSubjectId: item?.id ?? "" })),
    onSuccess: finish,
    onError: complain,
  });
  return (
    <Page testID="exam-subject">
      <form.AppField name="subjectId">
        {(field) => (
          <field.Control>
            {(value: string, change) => (
              <SubjectChoice testID="exam-subject-choice" value={value} onChange={change} />
            )}
          </field.Control>
        )}
      </form.AppField>
      <form.AppField name="date" validators={{ onChange: examDayRule(exam) }}>
        {() => (
          <DayField
            testID="exam-subject-date"
            label={t("exams.subjectDate")}
            min={exam.startDate}
            max={exam.endDate || exam.startDate}
            emptyLabel={t("exams.dateUnknown")}
          />
        )}
      </form.AppField>
      <form.AppField name="period" validators={{ onChange: examPeriodRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="exam-subject-period"
            label={t("exams.subjectPeriod")}
            keyboardType="number-pad"
            maxLength={2}
            input={(text) => text.replace(/\D/g, "")}
          />
        )}
      </form.AppField>
      <form.AppField name="scope" validators={{ onChange: schoolMemoRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="exam-subject-scope"
            label={t("exams.scope")}
            placeholder={t("exams.scopePlaceholder")}
            maxLength={SCHOOL_MEMO_MAX}
            multiline
          />
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton
          testID="exam-subject-save"
          block
          size="lg"
          disabled={!chosen || remove.isPending}
        >
          {t("common:actions.save")}
        </form.SubmitButton>
      </form.AppForm>
      {item && (
        <Button
          testID="exam-subject-remove"
          block
          variant="ghost"
          tint="danger"
          loading={remove.isPending}
          disabled={submitting}
          onPress={() => remove.mutate()}
        >
          {t("exams.removeSubject")}
        </Button>
      )}
    </Page>
  );
}

const numberOrUndefined = (value: string) => (value.trim() === "" ? undefined : Number(value));

/** `/school/exam-result?examId=…&examSubjectId=…`: the private note of how one test went. */
export function ExamResultScreen() {
  const { exam, item, missing } = useExamSubject();
  if (!exam || !item) return <Loading testID="exam-result" missing={missing} />;
  return <ExamResultForm key={item.id} item={item} />;
}

function ExamResultForm({ item }: { item: school.ExamSubject }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const done = (answer: unknown) => {
    if (!answer) return;
    refreshSchool(queryClient, "exams");
    router.back();
  };
  const form = useAppForm({
    defaultValues: {
      score: item.result?.score?.toString() ?? "",
      maxScore: String(item.result?.maxScore || DEFAULT_MAX_SCORE),
      average: item.result?.average?.toString() ?? "",
      rank: item.result?.rank?.toString() ?? "",
      memo: item.result?.memo ?? "",
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        done(
          await asAccount(() =>
            examClient().setExamResult({
              examSubjectId: item.id,
              result: {
                score: numberOrUndefined(value.score),
                maxScore: Number(value.maxScore) || DEFAULT_MAX_SCORE,
                average: numberOrUndefined(value.average),
                rank: numberOrUndefined(value.rank),
                memo: value.memo,
              },
            }),
          ),
        );
      } catch (error) {
        showRefusal(formApi, error, {}, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const clear = useMutation({
    mutationFn: () =>
      asAccount(() => examClient().setExamResult({ examSubjectId: item.id, result: undefined })),
    onSuccess: done,
    onError: complain,
  });
  return (
    <Page testID="exam-result">
      <Text className="px-1 text-sm font-bold text-ink-soft">
        {`${t("exams.result.title", { name: item.subject?.name ?? "" })} · ${t("exams.result.lead")}`}
      </Text>
      <FieldRow className="flex-row gap-3">
        <View className="flex-1">
          <form.AppField
            name="score"
            validators={{
              onChangeListenTo: ["maxScore"],
              onChange: ({ value, fieldApi }) =>
                reasonOf(scoreRule(fieldApi.form.state.values.maxScore), value),
            }}
          >
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="exam-result-score"
                label={t("exams.result.score")}
                keyboardType="number-pad"
              />
            )}
          </form.AppField>
        </View>
        <View className="flex-1">
          <form.AppField name="maxScore" validators={{ onChange: maxScoreRule }}>
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="exam-result-max"
                label={t("exams.result.maxScore")}
                keyboardType="number-pad"
              />
            )}
          </form.AppField>
        </View>
      </FieldRow>
      <FieldRow className="flex-row gap-3">
        <View className="flex-1">
          <form.AppField
            name="average"
            validators={{
              onChangeListenTo: ["maxScore"],
              onChange: ({ value, fieldApi }) =>
                reasonOf(averageRule(fieldApi.form.state.values.maxScore), value),
            }}
          >
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="exam-result-average"
                label={t("exams.result.average")}
                keyboardType="decimal-pad"
              />
            )}
          </form.AppField>
        </View>
        <View className="flex-1">
          <form.AppField name="rank" validators={{ onChange: rankRule }}>
            {(field) => (
              <field.TextField
                namespace={NS}
                testID="exam-result-rank"
                label={t("exams.result.rank")}
                keyboardType="number-pad"
              />
            )}
          </form.AppField>
        </View>
      </FieldRow>
      <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="exam-result-memo"
            label={t("exams.result.memo")}
            maxLength={SCHOOL_MEMO_MAX}
          />
        )}
      </form.AppField>
      <form.AppForm>
        <form.SubmitButton testID="exam-result-save" block size="lg" disabled={clear.isPending}>
          {t("common:actions.save")}
        </form.SubmitButton>
      </form.AppForm>
      {item.result && (
        <Button
          testID="exam-result-clear"
          block
          variant="ghost"
          tint="danger"
          loading={clear.isPending}
          disabled={submitting}
          onPress={() => clear.mutate()}
        >
          {t("exams.result.clear")}
        </Button>
      )}
    </Page>
  );
}
