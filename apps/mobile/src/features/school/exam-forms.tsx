import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { school } from "@tokuly/api";
import { combine, ymd } from "@tokuly/core/plans";
import { addDays, dayLabel, refreshSchool } from "@tokuly/core/school";
import { router, useLocalSearchParams } from "expo-router";
import { X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { EmptyState, Page, Section, Spinner } from "#/components/page";
import { PickerSheet } from "#/components/picker-sheet";
import { Field, TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { asAccount, examClient, NS, useAccountNow, useAccountTimeZone, useExam } from "./data";
import { SubjectChoice } from "./subject-choice";

const complain = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

/** A day on the account's calendar, chosen on the platform's picker; one with `emptyLabel` can be left empty. */
function DayField({
  testID,
  label,
  value,
  min,
  max,
  emptyLabel,
  onChange,
}: {
  testID: string;
  label: string;
  value: string;
  min?: string;
  max?: string;
  /** Shown when no day is chosen; a chosen day can then be cleared again. */
  emptyLabel?: string;
  onChange(day: string): void;
}) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const zone = useAccountTimeZone();
  const { date: today } = useAccountNow(60_000);
  const [open, setOpen] = useState(false);
  const at = (day: string | undefined, time: string) =>
    (day && combine(day, time, zone)) || undefined;
  return (
    <Field label={label}>
      <View className="flex-row gap-2">
        <Pressable
          testID={testID}
          accessibilityRole="button"
          onPress={() => setOpen(true)}
          className="min-h-12 flex-1 justify-center rounded-control border-2 border-line bg-surface px-4 active:bg-surface-2"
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
            onPress={() => onChange("")}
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
        onSelect={(picked) => onChange(ymd(picked, zone))}
        onClose={() => setOpen(false)}
      />
    </Field>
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
  const [name, setName] = useState(exam?.name ?? "");
  const [startDate, setStartDate] = useState(exam?.startDate ?? addDays(today, 14));
  const [endDate, setEndDate] = useState(
    exam && exam.endDate !== exam.startDate ? exam.endDate : "",
  );
  const [memo, setMemo] = useState(exam?.memo ?? "");
  const [showOnProfile, setShowOnProfile] = useState(exam?.showOnProfile ?? false);
  const save = useMutation({
    mutationFn: () => {
      const input = {
        name: name.trim(),
        startDate,
        endDate: endDate && endDate >= startDate ? endDate : startDate,
        showOnProfile,
        memo,
      };
      return asAccount(async () =>
        exam
          ? (await examClient().updateExam({ examId: exam.id, ...input })).exam
          : (await examClient().createExam(input)).exam,
      );
    },
    onSuccess: (saved) => {
      if (!saved) return;
      refreshSchool(queryClient, "exams");
      router.back();
      if (!exam) router.push({ pathname: "/school/exam", params: { examId: saved.id } });
    },
    onError: complain,
  });
  return (
    <Page testID="exam-form">
      <TextField
        testID="exam-name"
        label={t("exams.name")}
        placeholder={t("exams.namePlaceholder")}
        value={name}
        maxLength={40}
        onChangeText={setName}
        autoFocus={!exam}
      />
      <DayField
        testID="exam-start"
        label={t("exams.start")}
        value={startDate}
        onChange={setStartDate}
      />
      <DayField
        testID="exam-end"
        label={t("exams.end")}
        value={endDate}
        min={startDate}
        emptyLabel="—"
        onChange={setEndDate}
      />
      <TextField
        testID="exam-memo"
        label={t("exams.memo")}
        value={memo}
        maxLength={500}
        multiline
        onChangeText={setMemo}
      />
      <Section>
        <SwitchRow
          testID="exam-form-profile"
          label={t("exams.showOnProfile")}
          hint={t("exams.showOnProfileHint")}
          value={showOnProfile}
          onChange={setShowOnProfile}
        />
      </Section>
      <Button
        testID="exam-save"
        block
        size="lg"
        loading={save.isPending}
        disabled={!name.trim()}
        onPress={() => save.mutate()}
      >
        {exam ? t("common:actions.save") : t("exams.addAction")}
      </Button>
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
  const [subjectId, setSubjectId] = useState(item?.subject?.id ?? "");
  const [date, setDate] = useState(item?.date ?? "");
  const [period, setPeriod] = useState(item?.period ? String(item.period) : "");
  const [scope, setScope] = useState(item?.scope ?? "");
  const finish = (answer: unknown) => {
    if (!answer) return;
    refreshSchool(queryClient, "exams");
    router.back();
  };
  const save = useMutation({
    mutationFn: () =>
      asAccount(() =>
        examClient().putExamSubject({
          examId: exam.id,
          examSubjectId: item?.id ?? "",
          subjectId,
          date,
          period: Number(period) || 0,
          scope,
        }),
      ),
    onSuccess: finish,
    onError: complain,
  });
  const remove = useMutation({
    mutationFn: () =>
      asAccount(() => examClient().deleteExamSubject({ examSubjectId: item?.id ?? "" })),
    onSuccess: finish,
    onError: complain,
  });
  return (
    <Page testID="exam-subject">
      <SubjectChoice testID="exam-subject-choice" value={subjectId} onChange={setSubjectId} />
      <DayField
        testID="exam-subject-date"
        label={t("exams.subjectDate")}
        value={date}
        min={exam.startDate}
        max={exam.endDate || exam.startDate}
        emptyLabel={t("exams.dateUnknown")}
        onChange={setDate}
      />
      <TextField
        testID="exam-subject-period"
        label={t("exams.subjectPeriod")}
        value={period}
        keyboardType="number-pad"
        maxLength={2}
        onChangeText={(text) => setPeriod(text.replace(/\D/g, ""))}
      />
      <TextField
        testID="exam-subject-scope"
        label={t("exams.scope")}
        placeholder={t("exams.scopePlaceholder")}
        value={scope}
        maxLength={1000}
        multiline
        onChangeText={setScope}
      />
      <Button
        testID="exam-subject-save"
        block
        size="lg"
        loading={save.isPending}
        disabled={!subjectId || remove.isPending}
        onPress={() => save.mutate()}
      >
        {t("common:actions.save")}
      </Button>
      {item && (
        <Button
          testID="exam-subject-remove"
          block
          variant="ghost"
          tint="danger"
          loading={remove.isPending}
          disabled={save.isPending}
          onPress={() => remove.mutate()}
        >
          {t("exams.removeSubject")}
        </Button>
      )}
    </Page>
  );
}

const numberOrUndefined = (value: string) =>
  value.trim() === "" || Number.isNaN(Number(value)) ? undefined : Number(value);

/** `/school/exam-result?examId=…&examSubjectId=…`: the private note of how one test went. */
export function ExamResultScreen() {
  const { exam, item, missing } = useExamSubject();
  if (!exam || !item) return <Loading testID="exam-result" missing={missing} />;
  return <ExamResultForm key={item.id} item={item} />;
}

function ExamResultForm({ item }: { item: school.ExamSubject }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [score, setScore] = useState(item.result?.score?.toString() ?? "");
  const [maxScore, setMaxScore] = useState(String(item.result?.maxScore || 100));
  const [average, setAverage] = useState(item.result?.average?.toString() ?? "");
  const [rank, setRank] = useState(item.result?.rank?.toString() ?? "");
  const [memo, setMemo] = useState(item.result?.memo ?? "");
  const save = useMutation({
    mutationFn: (clear: boolean) =>
      asAccount(() =>
        examClient().setExamResult({
          examSubjectId: item.id,
          result: clear
            ? undefined
            : {
                score: numberOrUndefined(score),
                maxScore: Number(maxScore) || 100,
                average: numberOrUndefined(average),
                rank: numberOrUndefined(rank),
                memo,
              },
        }),
      ),
    onSuccess: (answer) => {
      if (!answer) return;
      refreshSchool(queryClient, "exams");
      router.back();
    },
    onError: complain,
  });
  const number = (
    testID: string,
    label: string,
    value: string,
    onChange: (text: string) => void,
    decimal = false,
  ) => (
    <View className="flex-1">
      <TextField
        testID={testID}
        label={label}
        value={value}
        keyboardType={decimal ? "decimal-pad" : "number-pad"}
        onChangeText={onChange}
      />
    </View>
  );
  return (
    <Page testID="exam-result">
      <Text className="px-1 text-sm font-bold text-ink-soft">
        {`${t("exams.result.title", { name: item.subject?.name ?? "" })} · ${t("exams.result.lead")}`}
      </Text>
      <View className="flex-row gap-3">
        {number("exam-result-score", t("exams.result.score"), score, setScore)}
        {number("exam-result-max", t("exams.result.maxScore"), maxScore, setMaxScore)}
      </View>
      <View className="flex-row gap-3">
        {number("exam-result-average", t("exams.result.average"), average, setAverage, true)}
        {number("exam-result-rank", t("exams.result.rank"), rank, setRank)}
      </View>
      <TextField
        testID="exam-result-memo"
        label={t("exams.result.memo")}
        value={memo}
        maxLength={200}
        onChangeText={setMemo}
      />
      <Button
        testID="exam-result-save"
        block
        size="lg"
        loading={save.isPending && save.variables === false}
        onPress={() => save.mutate(false)}
      >
        {t("common:actions.save")}
      </Button>
      {item.result && (
        <Button
          testID="exam-result-clear"
          block
          variant="ghost"
          tint="danger"
          loading={save.isPending && save.variables === true}
          onPress={() => save.mutate(true)}
        >
          {t("exams.result.clear")}
        </Button>
      )}
    </Page>
  );
}
