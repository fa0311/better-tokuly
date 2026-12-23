import { type InfiniteData, useMutation, useQueryClient } from "@tanstack/react-query";
import { fromDate, school, toDate } from "@tokuly/api";
import { combine, timeOf, ymd } from "@tokuly/core/plans";
import { type AssignmentPage, dayLabel, refreshSchool } from "@tokuly/core/school";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { SwitchRow } from "#/components/form-rows";
import { EmptyState, NotRead, notRead, Page, Section, Spinner } from "#/components/page";
import { PickerSheet } from "#/components/picker-sheet";
import { Field, TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { asAccount, assignmentClient, NS, useAccountTimeZone, useAssignments } from "./data";
import { SubjectChoice } from "./subject-choice";

const complain = (error: unknown) => toast.error(errorMessage(error, { namespace: NS }));

/**
 * The assignment `id` as the lists already read it (any filter), else from the list of all of
 * them; `undefined` while that list is still on its way.
 */
function useAssignment(id: string) {
  const queryClient = useQueryClient();
  const all = useAssignments(school.AssignmentFilter.ALL);
  const cached = queryClient
    .getQueriesData<InfiniteData<AssignmentPage>>({ queryKey: ["school", "assignments"] })
    .flatMap(([, data]) => data?.pages ?? [])
    .flatMap((page) => page.assignments)
    .find((assignment) => assignment.id === id);
  const found = cached ?? all.data?.assignments.find((assignment) => assignment.id === id);
  // Not among the pages read so far: the next one, until there are no more.
  const readOn = !found && !all.isPending && all.paging.hasNextPage;
  useEffect(() => {
    if (readOn && !all.paging.isFetchingNextPage) void all.paging.fetchNextPage();
  }, [readOn, all.paging]);
  const assignment = found ?? (notRead(all.paging) || readOn ? undefined : null);
  return { assignment, reading: all.paging };
}

/**
 * `/school/edit-assignment?assignmentId=…`: what to do, its subject, when it is due (a day and a
 * time on the account's clock), a memo and its reminders, as the web's assignment dialog; and
 * removing it.
 */
export function EditAssignmentScreen() {
  const { assignmentId = "" } = useLocalSearchParams<{ assignmentId: string }>();
  const { assignment, reading } = useAssignment(assignmentId);
  const { t } = useTranslation(NS);
  if (assignment === undefined)
    return (
      <Page testID="edit-assignment">
        {notRead(reading) ? <NotRead query={reading} namespace={NS} /> : <Spinner />}
      </Page>
    );
  if (assignment === null)
    return (
      <Page testID="edit-assignment">
        <EmptyState emoji="🔍" title={t("errors:NOT_FOUND")} />
      </Page>
    );
  return <AssignmentForm key={assignment.id} assignment={assignment} />;
}

function AssignmentForm({ assignment }: { assignment: school.Assignment }) {
  const { t, i18n } = useTranslation(NS);
  const queryClient = useQueryClient();
  const zone = useAccountTimeZone();
  const dueAt = toDate(assignment.dueAt) ?? new Date();
  const [title, setTitle] = useState(assignment.title);
  const [subjectId, setSubjectId] = useState(assignment.subject?.id ?? "");
  const [day, setDay] = useState(() => ymd(dueAt, zone));
  const [time, setTime] = useState(() => timeOf(dueAt, zone));
  const [memo, setMemo] = useState(assignment.memo);
  const [remind, setRemind] = useState(assignment.remind);
  const [picking, setPicking] = useState<"date" | "time" | null>(null);
  const due = combine(day, time, zone);

  const finish = (answer: unknown) => {
    if (!answer) return;
    refreshSchool(queryClient, "assignments");
    router.back();
  };
  const save = useMutation({
    mutationFn: () =>
      asAccount(() =>
        assignmentClient().updateAssignment({
          assignmentId: assignment.id,
          title: title.trim(),
          subjectId,
          dueAt: due ? fromDate(due) : undefined,
          memo,
          remind,
        }),
      ),
    onSuccess: finish,
    onError: complain,
  });
  const remove = useMutation({
    mutationFn: () =>
      asAccount(() => assignmentClient().deleteAssignment({ assignmentId: assignment.id })),
    onSuccess: finish,
    onError: complain,
  });

  return (
    <Page testID="edit-assignment">
      <TextField
        testID="assignment-title"
        label={t("assignments.titleField")}
        placeholder={t("assignments.titlePlaceholder")}
        value={title}
        maxLength={80}
        onChangeText={setTitle}
      />
      <SubjectChoice testID="assignment-subject" value={subjectId} onChange={setSubjectId} />
      <Field label={t("assignments.due")}>
        <View className="flex-row gap-2">
          <Pressable
            testID="assignment-due-day"
            accessibilityRole="button"
            onPress={() => setPicking("date")}
            className="min-h-12 flex-1 justify-center rounded-control border-2 border-line bg-surface px-4 active:bg-surface-2"
          >
            <Text className="text-base font-bold text-ink">{dayLabel(day, i18n.language)}</Text>
          </Pressable>
          <Pressable
            testID="assignment-due-time"
            accessibilityRole="button"
            onPress={() => setPicking("time")}
            className="min-h-12 justify-center rounded-control border-2 border-line bg-surface px-4 active:bg-surface-2"
          >
            <Text className="text-base font-bold text-ink">{time}</Text>
          </Pressable>
        </View>
      </Field>
      <TextField
        testID="assignment-memo"
        label={t("assignments.memo")}
        value={memo}
        maxLength={500}
        multiline
        onChangeText={setMemo}
      />
      <Section>
        <SwitchRow
          testID="assignment-remind"
          label={t("assignments.remind")}
          hint={t("assignments.remindHint")}
          value={remind}
          onChange={setRemind}
        />
      </Section>
      <Button
        testID="assignment-save"
        block
        size="lg"
        loading={save.isPending}
        disabled={title.trim() === "" || !due || remove.isPending}
        onPress={() => save.mutate()}
      >
        {t("common:actions.save")}
      </Button>
      <Button
        testID="assignment-delete"
        block
        variant="ghost"
        tint="danger"
        loading={remove.isPending}
        disabled={save.isPending}
        onPress={() =>
          void confirm({
            title: t("assignments.deleteTitle"),
            description: assignment.title,
            confirmLabel: t("common:actions.delete"),
            danger: true,
            onConfirm: () => remove.mutate(),
          })
        }
      >
        {t("common:actions.delete")}
      </Button>
      <PickerSheet
        testID="assignment"
        visible={picking !== null}
        title={t("assignments.due")}
        value={due ?? dueAt}
        zone={zone}
        mode={picking ?? "date"}
        minuteInterval={1}
        confirmLabel={t("common:actions.done")}
        onSelect={(picked) =>
          picking === "time" ? setTime(timeOf(picked, zone)) : setDay(ymd(picked, zone))
        }
        onClose={() => setPicking(null)}
      />
    </Page>
  );
}
