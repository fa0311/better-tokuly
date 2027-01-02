import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { school } from "@tokuly/api";
import { typedDigits } from "@tokuly/core/format";
import { addDays, refreshSchool } from "@tokuly/core/school";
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
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import {
  FormField,
  isUnsaved,
  reasonOf,
  savedWhole,
  showRefusal,
  useAppForm,
  useSubmitting,
} from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { useUnsavedGuard } from "#/components/leave-guard";
import { NotRead, notRead, Page, Section } from "#/components/page";
import { RemoveButton } from "#/components/remove-button";
import { FieldRow } from "#/components/text-field";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { asAccount, examClient, NS, useAccountNow, useExam } from "./data";
import { DayInput } from "./day-input";
import { SubjectChoice } from "./subject-choice";

const complain = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

/** The day of the field in context; one with `emptyLabel` can be left out. */
function DayField({
  label,
  hint,
  emptyLabel,
  ...day
}: {
  testID: string;
  label: string;
  hint?: string;
  min?: string;
  max?: string;
  emptyLabel?: string;
}) {
  return (
    <FormField<string> label={label} hint={hint} namespace={NS} live>
      {(value, change, wrong) => (
        <DayInput
          {...day}
          label={label}
          value={value}
          onChange={change}
          wrong={wrong}
          optional={emptyLabel !== undefined}
          emptyLabel={emptyLabel}
        />
      )}
    </FormField>
  );
}

/** An exam, or one of its subjects, that is not on screen (yet): on its way, not read, or gone. */
function Missing({
  testID,
  query,
}: { testID: string } & Pick<Parameters<typeof NotRead>[0], "query">) {
  return (
    <Page testID={testID}>
      <NotRead query={query} namespace={NS} />
    </Page>
  );
}

/** `/school/exam-form[?examId=…]`: a new exam period, or changes to one: name, days, memo, the profile's countdown. */
export function ExamFormScreen() {
  const { examId = "" } = useLocalSearchParams<{ examId?: string }>();
  const query = useExam(examId);
  if (examId && (notRead(query) || !query.data))
    return <Missing testID="exam-form" query={query} />;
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
        if (exam && !savedWhole(formApi, value)) return;
        guard.leave(() => {
          router.back();
          if (!exam) router.push({ pathname: "/school/exam", params: { examId: saved.id } });
        });
      } catch (error) {
        showRefusal(formApi, error, EXAM_FIELD_OF_REASON, NS);
      }
    },
  });
  const guard = useUnsavedGuard(useStore(form.store, () => isUnsaved(form)));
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
        {() => (
          <DayField
            testID="exam-end"
            label={t("exams.end")}
            hint={t("exams.endHint")}
            min={startDate}
            emptyLabel="—"
          />
        )}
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
  return { exam: query.data ?? undefined, examSubjectId, item, query };
}

/** `/school/exam-subject?examId=…[&examSubjectId=…]`: a subject of an exam: its day, period and scope; taking it out. */
export function ExamSubjectScreen() {
  const { exam, examSubjectId, item, query } = useExamSubject();
  if (!exam || (examSubjectId && !item)) return <Missing testID="exam-subject" query={query} />;
  return <ExamSubjectForm key={item?.id ?? "new"} exam={exam} item={item} />;
}

function ExamSubjectForm({ exam, item }: { exam: school.Exam; item?: school.ExamSubject }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  /** `whole`: nothing more was typed meanwhile. */
  const finish = (answer: unknown, whole = true) => {
    if (!answer) return;
    refreshSchool(queryClient, "exams");
    if (whole) guard.leave(() => router.back());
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
        const answer = await asAccount(() =>
          examClient().putExamSubject({
            examId: exam.id,
            examSubjectId: item?.id ?? "",
            ...value,
            period: Number(value.period),
          }),
        );
        finish(answer, !item || savedWhole(formApi, value));
      } catch (error) {
        showRefusal(formApi, error, EXAM_SUBJECT_FIELD_OF_REASON, NS);
      }
    },
  });
  const chosen = useStore(form.store, (state) => state.values.subjectId !== "");
  const { submitting } = useSubmitting(form);
  const guard = useUnsavedGuard(useStore(form.store, () => isUnsaved(form)));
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
            kind="whole"
            namespace={NS}
            testID="exam-subject-period"
            label={t("exams.subjectPeriod")}
            maxLength={2}
            input={typedDigits}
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
        <RemoveButton
          testID="exam-subject-remove"
          loading={remove.isPending}
          disabled={submitting}
          onPress={() => remove.mutate()}
        >
          {t("exams.removeSubject")}
        </RemoveButton>
      )}
    </Page>
  );
}

const numberOrUndefined = (value: string) => (value.trim() === "" ? undefined : Number(value));

/** `/school/exam-result?examId=…&examSubjectId=…`: the private note of how one test went. */
export function ExamResultScreen() {
  const { exam, item, query } = useExamSubject();
  if (!exam || !item) return <Missing testID="exam-result" query={query} />;
  return <ExamResultForm key={item.id} item={item} />;
}

function ExamResultForm({ item }: { item: school.ExamSubject }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  /** `whole`: nothing more was typed meanwhile. */
  const done = (answer: unknown, whole = true) => {
    if (!answer) return;
    refreshSchool(queryClient, "exams");
    if (whole) guard.leave(() => router.back());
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
        const answer = await asAccount(() =>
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
        );
        done(answer, savedWhole(formApi, value));
      } catch (error) {
        showRefusal(formApi, error, {}, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const guard = useUnsavedGuard(useStore(form.store, () => isUnsaved(form)));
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
                kind="whole"
                namespace={NS}
                testID="exam-result-score"
                label={t("exams.result.score")}
              />
            )}
          </form.AppField>
        </View>
        <View className="flex-1">
          <form.AppField name="maxScore" validators={{ onChange: maxScoreRule }}>
            {(field) => (
              <field.TextField
                kind="whole"
                namespace={NS}
                testID="exam-result-max"
                label={t("exams.result.maxScore")}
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
                kind="decimal"
                namespace={NS}
                testID="exam-result-average"
                label={t("exams.result.average")}
              />
            )}
          </form.AppField>
        </View>
        <View className="flex-1">
          <form.AppField name="rank" validators={{ onChange: rankRule }}>
            {(field) => (
              <field.TextField
                kind="whole"
                namespace={NS}
                testID="exam-result-rank"
                label={t("exams.result.rank")}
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
        <RemoveButton
          testID="exam-result-clear"
          loading={clear.isPending}
          disabled={submitting}
          onPress={() => clear.mutate()}
        >
          {t("exams.result.clear")}
        </RemoveButton>
      )}
    </Page>
  );
}
