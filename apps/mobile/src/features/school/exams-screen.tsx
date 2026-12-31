import { useMutation, useQueryClient } from "@tanstack/react-query";
import { school } from "@tokuly/api";
import { dayLabel, examCountdown, examDays, refreshSchool } from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Block } from "#/components/block";
import { Button } from "#/components/button";
import { Chip } from "#/components/card";
import { confirm } from "#/components/confirm";
import { SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { NewButton } from "#/components/new-button";
import { EmptyState, NotRead, notRead, Page, Section, Skeleton } from "#/components/page";
import { SeeAll } from "#/components/see-all";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { asAccount, examClient, NS, useExam, useExams } from "./data";
import { DueList } from "./due";
import { SeeAll, SubjectPill } from "./parts";

const complain = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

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
      <NewButton testID="exam-add" onPress={() => router.push("/school/exam-form")}>
        {t("exams.add")}
      </NewButton>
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
        <SeeAll under at="end" testID="assignments-all" href="/school/assignments">
          {t("assignments.all")}
        </SeeAll>
      </Block>
      <Block title={t("exams.title")}>
        {notRead(exams) ? (
          <NotRead
            query={exams}
            namespace={NS}
            loading={
              <>
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </>
            }
          />
        ) : list.length === 0 ? (
          <Nothing of="exams" runs={{ exam: () => router.push("/school/exam-form") }} />
        ) : (
          list.map((exam) => {
            const finished = exam.status === school.ExamStatus.FINISHED;
            const ongoing = exam.status === school.ExamStatus.ONGOING;
            const bright = ongoing;
            return (
              // Drawn by hand: a card in the colour of the exam that is on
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
                  <View className="flex-row flex-wrap gap-x-2">
                    {[
                      examDays(exam, i18n.language),
                      t("exams.subjectCount", { count: exam.subjects.length }),
                    ].map((fact) => (
                      <Text
                        key={fact}
                        className="text-sm font-bold text-ink-soft"
                        style={bright ? { color: INK_ON_BRIGHT } : undefined}
                      >
                        {fact}
                      </Text>
                    ))}
                  </View>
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
  const [menu, setMenu] = useState(false);
  const remove = useMutation({
    mutationFn: () => asAccount(() => examClient().deleteExam({ examId })),
    onSuccess: (answer) => {
      if (!answer) return;
      say(SCHOOL_ANSWERS, "exams.deleted");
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

  if (notRead(query) || !exam)
    return (
      <Page testID="exam">
        <NotRead query={query} namespace={NS} />
      </Page>
    );
  const ongoing = exam.status === school.ExamStatus.ONGOING;
  const finished = exam.status === school.ExamStatus.FINISHED;
  const ink = finished ? undefined : { color: INK_ON_BRIGHT };
  const subjectHref = (examSubjectId = "") =>
    router.push({ pathname: "/school/exam-subject", params: { examId, examSubjectId } });

  const icon = { size: 20, color: colors.ink };

  return (
    <Page testID="exam">
      <Stack.Screen
        options={{
          headerRight: () => (
            <IconButton
              testID="exam-menu"
              look="bar"
              label={t("common:people.menu", { name: exam.name })}
              icon={<MoreHorizontal size={22} color={colors.ink} />}
              onPress={() => setMenu(true)}
            />
          ),
        }}
      />
      <ActionSheet
        visible={menu}
        title={exam.name}
        onClose={() => setMenu(false)}
        actions={[
          {
            key: "edit",
            label: t("exams.edit"),
            icon: <Pencil {...icon} />,
            onPress: () =>
              router.push({ pathname: "/school/exam-form", params: { examId: exam.id } }),
          },
          {
            key: "delete",
            label: t("exams.delete"),
            icon: <Trash2 {...icon} color={colors.danger} />,
            destructive: true,
            disabled: remove.isPending,
            onPress: () =>
              void confirm({
                title: t("exams.deleteTitle", { name: exam.name }),
                description: t("exams.deleteBody"),
                confirmLabel: t("common:actions.delete"),
                danger: true,
                send: () => remove.mutateAsync(),
              }),
          },
        ]}
      />
      <View
        className={`items-center gap-1 rounded-card p-5 ${ongoing ? "bg-sun" : finished ? "bg-surface-2" : "bg-lime"}`}
        style={sticker(colors, "md")}
      >
        <Text className="text-xl font-black text-ink" style={ink}>
          {exam.name}
        </Text>
        <Text className="text-sm font-black text-ink-soft" style={ink}>
          {examDays(exam, i18n.language)}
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
            variant="secondary"
            icon={<Plus size={16} color={colors.ink} />}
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
                <View className="min-w-0 flex-1 flex-row">
                  <SubjectPill subject={item.subject} />
                </View>
                <Text className="shrink-0 text-sm font-bold text-ink-soft">
                  {(item.date ? dayLabel(item.date, i18n.language) : t("exams.dateUnknown")) +
                    (item.period > 0 ? ` · ${t("day.period", { period: item.period })}` : "")}
                </Text>
                <Pencil size={16} color={colors["ink-soft"]} />
              </Pressable>
              {item.scope ? <Text className="px-1 text-sm text-ink">{item.scope}</Text> : null}
              <View className="flex-row items-center gap-2 px-1">
                {item.result ? (
                  <Result result={item.result} />
                ) : (
                  <Text className="flex-1 text-sm text-ink-faint">{t("exams.result.none")}</Text>
                )}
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

/** How a test went: the score, and beside it what is known of the others'. */
function Result({ result }: { result: school.ExamResult }) {
  const { t } = useTranslation(NS);
  return (
    <View className="min-w-0 flex-1 flex-row flex-wrap items-center gap-1.5">
      {result.score !== undefined && (
        <Text className="text-lg font-black text-ink">
          {result.score}
          <Text className="text-sm text-ink-soft">{` / ${result.maxScore || 100}`}</Text>
        </Text>
      )}
      {result.average !== undefined && (
        <Chip tone="gray">{t("exams.result.averageValue", { value: result.average })}</Chip>
      )}
      {result.rank !== undefined && (
        <Chip tone="gray">{t("exams.result.rankValue", { value: result.rank })}</Chip>
      )}
      {result.memo ? (
        <Text numberOfLines={1} className="shrink text-sm text-ink-soft">
          {result.memo}
        </Text>
      ) : null}
    </View>
  );
}
