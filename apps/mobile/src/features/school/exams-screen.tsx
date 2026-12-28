import { useMutation, useQueryClient } from "@tanstack/react-query";
import { school } from "@tokuly/api";
import { dayLabel, examCountdown, refreshSchool } from "@tokuly/core/school";
import { router, useLocalSearchParams } from "expo-router";
import type { TFunction } from "i18next";
import { ChevronRight, Pencil, Plus, Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { SwitchRow } from "#/components/form-rows";
import { EmptyState, LoadFailed, Page, Section, Skeleton, Spinner } from "#/components/page";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { errorMessage } from "#/lib/errors";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { asAccount, examClient, NS, useExam, useExams } from "./data";
import { DueList } from "./due";
import { Block, SubjectPill } from "./parts";

const complain = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

/** An exam's days, as the web writes them: "12/1(火) 〜 12/3(木)". */
function span(exam: school.Exam, language: string): string {
  return exam.endDate && exam.endDate !== exam.startDate
    ? `${dayLabel(exam.startDate, language)} 〜 ${dayLabel(exam.endDate, language)}`
    : dayLabel(exam.startDate, language);
}

const openExam = (examId: string) => router.push({ pathname: "/school/exam", params: { examId } });

/**
 * `/school/exams`: exams and assignments together: what is due, the way to all assignments, and the
 * exam periods, soonest first, each with its countdown; adding either.
 */
export function ExamsScreen() {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const exams = useExams();
  const list = exams.data ?? [];
  return (
    <Page
      testID="exams"
      refresh={() =>
        queryClient.refetchQueries({
          predicate: ({ queryKey }) =>
            queryKey[0] === "school" && (queryKey[1] === "exams" || queryKey[1] === "assignments"),
          type: "active",
        })
      }
    >
      <Block
        title={t("due.title")}
        action={
          <Button
            testID="assignment-add"
            size="sm"
            variant="secondary"
            icon={<Plus size={16} color={colors.ink} />}
            onPress={() => router.push("/school/new-assignment")}
          >
            {t("assignments.add")}
          </Button>
        }
      >
        <DueList />
        <Pressable
          testID="assignments-all"
          accessibilityRole="link"
          onPress={() => router.push("/school/assignments")}
          className="min-h-11 flex-row items-center justify-end gap-0.5 px-1"
        >
          <Text className="text-sm font-bold text-brand">{t("assignments.all")}</Text>
          <ChevronRight size={16} color={colors.brand} />
        </Pressable>
      </Block>
      <Block
        title={t("exams.title")}
        action={
          <Button
            testID="exam-add"
            size="sm"
            icon={<Plus size={16} color={colors.surface} />}
            onPress={() => router.push("/school/exam-form")}
          >
            {t("exams.add")}
          </Button>
        }
      >
        {exams.isPending ? (
          <>
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-20 w-full" />
          </>
        ) : exams.isLoadingError ? (
          <LoadFailed error={exams.error} namespace={NS} retry={() => void exams.refetch()} />
        ) : list.length === 0 ? (
          <Nothing of="exams" runs={{ exam: () => router.push("/school/exam-form") }} />
        ) : (
          list.map((exam) => {
            const finished = exam.status === school.ExamStatus.FINISHED;
            const ongoing = exam.status === school.ExamStatus.ONGOING;
            const bright = ongoing;
            return (
              <Pressable
                key={exam.id}
                testID={`exam-${exam.id}`}
                accessibilityRole="link"
                onPress={() => openExam(exam.id)}
                className={`flex-row items-center gap-4 rounded-card p-4 ${finished ? "bg-surface-2" : ongoing ? "bg-sun" : "bg-surface"}`}
                style={sticker(colors, "sm")}
              >
                <View className="min-w-0 flex-1">
                  <Text
                    numberOfLines={1}
                    className="text-lg font-black text-ink"
                    style={bright ? { color: INK_ON_BRIGHT } : undefined}
                  >
                    {exam.name}
                  </Text>
                  <Text
                    className="text-sm font-bold text-ink-soft"
                    style={bright ? { color: INK_ON_BRIGHT } : undefined}
                  >
                    {`${span(exam, i18n.language)} · ${t("exams.subjectCount", { count: exam.subjects.length })}`}
                  </Text>
                </View>
                <Text
                  className="text-sm font-black text-ink"
                  style={bright ? { color: INK_ON_BRIGHT } : undefined}
                >
                  {examCountdown(i18n, exam)}
                </Text>
              </Pressable>
            );
          })
        )}
      </Block>
    </Page>
  );
}

/** `/school/exam?examId=…`: one exam period: its countdown, each subject's day and scope, and how it went. */
export function ExamScreen() {
  const { examId = "" } = useLocalSearchParams<{ examId: string }>();
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const query = useExam(examId);
  const exam = query.data;
  const remove = useMutation({
    mutationFn: () => asAccount(() => examClient().deleteExam({ examId })),
    onSuccess: (answer) => {
      if (!answer) return;
      toast.success(t("exams.deleted"));
      refreshSchool(queryClient, "exams");
      router.back();
    },
    onError: complain,
  });
  const profile = useMutation({
    mutationFn: (showOnProfile: boolean) =>
      asAccount(() => examClient().updateExam({ examId, showOnProfile })),
    onSuccess: (answer) => {
      if (answer) refreshSchool(queryClient, "exams");
    },
    onError: complain,
  });

  if (query.isPending)
    return (
      <Page testID="exam">
        <Spinner />
      </Page>
    );
  if (query.isLoadingError)
    return (
      <Page testID="exam">
        <LoadFailed error={query.error} namespace={NS} retry={() => void query.refetch()} />
      </Page>
    );
  if (!exam)
    return (
      <Page testID="exam">
        <EmptyState emoji="🫥" title={t("errors:EXAM_NOT_FOUND")} />
      </Page>
    );
  const ongoing = exam.status === school.ExamStatus.ONGOING;
  const finished = exam.status === school.ExamStatus.FINISHED;
  const ink = finished ? undefined : { color: INK_ON_BRIGHT };
  const subjectHref = (examSubjectId = "") =>
    router.push({ pathname: "/school/exam-subject", params: { examId, examSubjectId } });

  return (
    <Page testID="exam">
      <View
        className={`items-center gap-1 rounded-card p-5 ${ongoing ? "bg-sun" : finished ? "bg-surface-2" : "bg-lime"}`}
        style={sticker(colors, "md")}
      >
        <Text className="text-xl font-black text-ink" style={ink}>
          {exam.name}
        </Text>
        <Text className="text-sm font-black text-ink-soft" style={ink}>
          {span(exam, i18n.language)}
        </Text>
        <Text testID="exam-countdown" className="text-3xl font-black text-ink" style={ink}>
          {examCountdown(i18n, exam)}
        </Text>
        {exam.memo ? (
          <Text className="text-center text-sm font-bold text-ink-soft" style={ink}>
            {exam.memo}
          </Text>
        ) : null}
      </View>
      <View className="flex-row gap-2">
        <View className="flex-1">
          <Button
            testID="exam-edit"
            block
            variant="secondary"
            icon={<Pencil size={16} color={colors.ink} />}
            onPress={() =>
              router.push({ pathname: "/school/exam-form", params: { examId: exam.id } })
            }
          >
            {t("exams.edit")}
          </Button>
        </View>
        <Button
          testID="exam-delete"
          variant="secondary"
          tint="danger"
          accessibilityLabel={t("exams.delete")}
          loading={remove.isPending}
          icon={<Trash2 size={16} color={colors.danger} />}
          onPress={() =>
            void confirm({
              title: t("exams.deleteTitle", { name: exam.name }),
              description: t("exams.deleteBody"),
              confirmLabel: t("common:actions.delete"),
              danger: true,
              onConfirm: () => remove.mutate(),
            })
          }
        >
          {t("common:actions.delete")}
        </Button>
      </View>
      <Section>
        <SwitchRow
          testID="exam-profile"
          label={t("exams.showOnProfile")}
          hint={t("exams.showOnProfileHint")}
          value={profile.isPending ? Boolean(profile.variables) : exam.showOnProfile}
          onChange={(value) => profile.mutate(value)}
        />
      </Section>

      <Block
        title={t("exams.subjects")}
        action={
          <Button
            testID="exam-subject-add"
            size="sm"
            icon={<Plus size={16} color={colors.surface} />}
            onPress={() => subjectHref()}
          >
            {t("exams.addSubject")}
          </Button>
        }
      >
        {exam.subjects.length === 0 ? (
          <EmptyState emoji="✏️" title={t("exams.noSubjects")} body={t("exams.noSubjectsBody")} />
        ) : (
          exam.subjects.map((item) => (
            <View
              key={item.id}
              testID={`exam-subject-${item.id}`}
              className="gap-2 rounded-card bg-surface-2 p-3"
            >
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t("exams.editSubject", { name: item.subject?.name ?? "" })}
                onPress={() => subjectHref(item.id)}
                className="flex-row items-center gap-2"
              >
                <SubjectPill subject={item.subject} />
                <Text numberOfLines={1} className="flex-1 text-sm font-bold text-ink-soft">
                  {(item.date ? dayLabel(item.date, i18n.language) : t("exams.dateUnknown")) +
                    (item.period > 0 ? ` · ${t("day.period", { period: item.period })}` : "")}
                </Text>
                <Pencil size={16} color={colors["ink-soft"]} />
              </Pressable>
              {item.scope ? <Text className="px-1 text-sm text-ink">{item.scope}</Text> : null}
              <View className="flex-row items-center gap-2 px-1">
                <Text className="flex-1 text-sm font-bold text-ink-soft">
                  {item.result ? resultLine(t, item.result) : t("exams.result.none")}
                </Text>
                <Button
                  testID={`exam-result-${item.id}`}
                  size="sm"
                  variant="secondary"
                  onPress={() =>
                    router.push({
                      pathname: "/school/exam-result",
                      params: { examId, examSubjectId: item.id },
                    })
                  }
                >
                  {item.result ? t("exams.result.edit") : t("exams.result.add")}
                </Button>
              </View>
            </View>
          ))
        )}
      </Block>
    </Page>
  );
}

/** "82 / 100 · 平均 64 · 12位 · がんばった" */
function resultLine(t: TFunction<"school">, result: school.ExamResult): string {
  return [
    result.score !== undefined ? `${result.score} / ${result.maxScore || 100}` : "",
    result.average !== undefined ? t("exams.result.averageValue", { value: result.average }) : "",
    result.rank !== undefined ? t("exams.result.rankValue", { value: result.rank }) : "",
    result.memo,
  ]
    .filter(Boolean)
    .join(" · ");
}
