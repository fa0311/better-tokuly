import { useMutation, useQueryClient } from "@tanstack/react-query";
import { school, toDate } from "@tokuly/api";
import {
  dayLabel,
  dueItems,
  dueLeftOut,
  examCountdown,
  momentLabel,
  refreshSchool,
  urgencyKey,
} from "@tokuly/core/school";
import { router } from "expo-router";
import { BellOff, Check } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { confirm } from "#/components/confirm";
import { LoadMore } from "#/components/load-more";
import { LoadFailed, Skeleton } from "#/components/page";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import {
  asAccount,
  assignmentClient,
  NS,
  useAccountTimeZone,
  useAssignments,
  useExams,
} from "./data";
import { SubjectPill } from "./parts";

const URGENCY_CLASS: Partial<Record<school.AssignmentUrgency, string>> = {
  [school.AssignmentUrgency.OVERDUE]: "bg-danger",
  [school.AssignmentUrgency.TODAY]: "bg-coral",
  [school.AssignmentUrgency.TOMORROW]: "bg-sun",
  [school.AssignmentUrgency.THIS_WEEK]: "bg-sky",
};
const BRIGHT_URGENCY = new Set([
  school.AssignmentUrgency.TOMORROW,
  school.AssignmentUrgency.THIS_WEEK,
]);

const complain = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

/**
 * One assignment: tick it off, see what it is for and when it is due. A
 * tap opens it to edit; a long press offers editing or removing it.
 */
export function AssignmentRow({ assignment }: { assignment: school.Assignment }) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const zone = useAccountTimeZone();
  const [menu, setMenu] = useState(false);
  const toggle = useMutation({
    mutationFn: (done: boolean) =>
      asAccount(() => assignmentClient().updateAssignment({ assignmentId: assignment.id, done })),
    onSuccess: (answer, done) => {
      if (!answer) return;
      if (done) toast.success(t("assignments.doneToast"));
      refreshSchool(queryClient, "assignments");
    },
    onError: complain,
  });
  const remove = useMutation({
    mutationFn: () =>
      asAccount(() => assignmentClient().deleteAssignment({ assignmentId: assignment.id })),
    onSuccess: (answer) => {
      if (answer) refreshSchool(queryClient, "assignments");
    },
    onError: complain,
  });
  const done = toggle.isPending ? toggle.variables : assignment.done;
  const due = toDate(assignment.dueAt);
  const urgency = urgencyKey(assignment.urgency);
  const openEdit = () =>
    router.push({
      pathname: "/school/edit-assignment",
      params: { assignmentId: assignment.id },
    });
  const confirmRemove = () =>
    void confirm({
      title: t("assignments.deleteTitle"),
      description: assignment.title,
      confirmLabel: t("common:actions.delete"),
      danger: true,
      onConfirm: () => remove.mutate(),
    });
  return (
    <View
      testID={`assignment-${assignment.id}`}
      className={`flex-row items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2.5 ${remove.isPending ? "opacity-50" : ""}`}
    >
      <Pressable
        testID={`assignment-done-${assignment.id}`}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: done }}
        accessibilityLabel={t(done ? "assignments.markOpen" : "assignments.markDone", {
          title: assignment.title,
        })}
        onPress={() => toggle.mutate(!done)}
        className={`size-8 items-center justify-center rounded-full border-2 ${done ? "bg-lime" : "bg-surface"}`}
        style={{ borderColor: colors.ink }}
      >
        {done && <Check size={18} color={INK_ON_BRIGHT} />}
      </Pressable>
      <Pressable
        className="flex-1 gap-0.5"
        testID={`assignment-open-${assignment.id}`}
        accessibilityRole="button"
        accessibilityHint={t("mobile:school.actions")}
        onPress={openEdit}
        onLongPress={() => setMenu(true)}
      >
        <Text
          numberOfLines={1}
          className={`font-bold ${done ? "text-ink-faint line-through" : "text-ink"}`}
        >
          {assignment.title}
        </Text>
        <View className="flex-row flex-wrap items-center gap-1.5">
          <SubjectPill subject={assignment.subject} />
          {!done && urgency && (
            <Text
              className={`overflow-hidden rounded-full px-2 py-0.5 text-[11px] font-black ${URGENCY_CLASS[assignment.urgency] ?? ""}`}
              style={{ color: BRIGHT_URGENCY.has(assignment.urgency) ? INK_ON_BRIGHT : "#ffffff" }}
            >
              {t(`assignments.urgency.${urgency}`)}
            </Text>
          )}
          {due && (
            <Text className="text-xs font-bold text-ink-soft">
              {t("assignments.dueAt", { when: momentLabel(due, i18n.language, zone) })}
            </Text>
          )}
          {!assignment.remind && !done && (
            <BellOff
              size={14}
              color={colors["ink-soft"]}
              accessibilityLabel={t("assignments.remindOff")}
            />
          )}
        </View>
      </Pressable>
      <ActionSheet
        visible={menu}
        title={assignment.title}
        onClose={() => setMenu(false)}
        actions={[
          {
            key: "edit",
            label: t("assignments.edit"),
            onPress: openEdit,
          },
          {
            key: "delete",
            label: t("common:actions.delete"),
            destructive: true,
            onPress: confirmRemove,
          },
        ]}
      />
    </View>
  );
}

/**
 * "What is due": the exams that are on or coming up and the open assignments, soonest first; the
 * first `limit` of them, or all.
 */
export function DueList({ limit }: { limit?: number }) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const zone = useAccountTimeZone();
  const exams = useExams();
  const assignments = useAssignments(school.AssignmentFilter.OPEN);
  if (exams.isPending || assignments.isPending)
    return (
      <View className="gap-1.5">
        <Skeleton className="h-14 w-full" />
        <Skeleton className="h-14 w-full" />
      </View>
    );
  // Half a list, or none, is not "nothing is due".
  const failed = (exams.error && !exams.data) || (assignments.error && !assignments.data);
  if (failed)
    return (
      <LoadFailed
        compact
        error={failed}
        namespace={NS}
        retry={() => {
          void exams.refetch();
          void assignments.refetch();
        }}
      />
    );
  const items = dueItems(exams.data ?? [], assignments.data?.assignments ?? [], zone);
  const leftOut = limit === undefined ? undefined : dueLeftOut(items, limit);
  if (items.length === 0)
    return (
      <Text
        testID="school-due-empty"
        className="rounded-card bg-surface-2 px-4 py-5 text-center text-sm font-bold text-ink-soft"
      >
        {t("due.empty")}
      </Text>
    );
  return (
    <View testID="school-due" className="gap-1.5">
      {items.slice(0, limit).map((item) =>
        item.assignment ? (
          <AssignmentRow key={item.assignment.id} assignment={item.assignment} />
        ) : (
          <Pressable
            key={item.exam.id}
            testID={`due-exam-${item.exam.id}`}
            accessibilityRole="link"
            onPress={() =>
              router.push({ pathname: "/school/exam", params: { examId: item.exam.id } })
            }
            className="flex-row items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2.5 active:bg-surface-3"
          >
            <View
              className="size-8 items-center justify-center rounded-full border-2 bg-sun"
              style={{ borderColor: colors.ink }}
            >
              <Text>📝</Text>
            </View>
            <View className="flex-1">
              <Text numberOfLines={1} className="font-bold text-ink">
                {item.exam.name}
              </Text>
              <Text className="text-xs font-bold text-ink-soft">
                {dayLabel(item.exam.startDate, i18n.language)}
                {item.exam.endDate && item.exam.endDate !== item.exam.startDate
                  ? ` 〜 ${dayLabel(item.exam.endDate, i18n.language)}`
                  : ""}
              </Text>
            </View>
            <Text
              className={`overflow-hidden rounded-full px-2.5 py-1 text-xs font-black ${item.exam.status === school.ExamStatus.ONGOING ? "bg-live text-white" : "bg-ink text-surface"}`}
            >
              {examCountdown(i18n, item.exam)}
            </Text>
          </Pressable>
        ),
      )}
      {leftOut && leftOut.count > 0 && (
        <Pressable
          accessibilityRole="link"
          onPress={() =>
            router.push(leftOut.assignmentsOnly ? "/school/assignments" : "/school/exams")
          }
        >
          <Text className="px-1 text-right text-sm font-bold text-brand">
            {t("due.more", { count: leftOut.count })}
          </Text>
        </Pressable>
      )}
      {limit === undefined && <LoadMore button query={assignments.paging} />}
    </View>
  );
}
