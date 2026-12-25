import { type InfiniteData, useMutation, useQueryClient } from "@tanstack/react-query";
import { fromDate, school, toDate } from "@tokuly/api";
import { combine, timeOf, ymd } from "@tokuly/core/plans";
import { type AssignmentPage, dayLabel, refreshSchool } from "@tokuly/core/school";
import {
  ASSIGNMENT_FIELD_OF_REASON,
  ASSIGNMENT_TITLE_MAX,
  assignmentTitleRule,
  SCHOOL_MEMO_MAX,
  schoolMemoRule,
} from "@tokuly/core/school/rules";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { EmptyState, NotRead, notRead, Page, Section, Spinner } from "#/components/page";
import { PickerSheet } from "#/components/picker-sheet";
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
  const [opened] = useState(() => ({ day: ymd(dueAt, zone), time: timeOf(dueAt, zone) }));
  const [picking, setPicking] = useState<"date" | "time" | null>(null);

  const finish = (answer: unknown) => {
    if (!answer) return;
    refreshSchool(queryClient, "assignments");
    router.back();
  };
  const form = useAppForm({
    defaultValues: {
      title: assignment.title,
      subjectId: assignment.subject?.id ?? "",
      due: opened,
      memo: assignment.memo,
      remind: assignment.remind,
    },
    onSubmit: async ({ value, formApi }) => {
      const due = combine(value.due.day, value.due.time, zone);
      try {
        finish(
          await asAccount(() =>
            assignmentClient().updateAssignment({
              assignmentId: assignment.id,
              title: value.title.trim(),
              subjectId: value.subjectId,
              dueAt: due ? fromDate(due) : undefined,
              memo: value.memo,
              remind: value.remind,
            }),
          ),
        );
      } catch (error) {
        showRefusal(formApi, error, ASSIGNMENT_FIELD_OF_REASON, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const remove = useMutation({
    mutationFn: () =>
      asAccount(() => assignmentClient().deleteAssignment({ assignmentId: assignment.id })),
    onSuccess: finish,
    onError: complain,
  });

  return (
    <Page testID="edit-assignment">
      <form.AppField name="title" validators={{ onChange: assignmentTitleRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="assignment-title"
            label={t("assignments.titleField")}
            placeholder={t("assignments.titlePlaceholder")}
            maxLength={ASSIGNMENT_TITLE_MAX}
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
          <field.Field label={t("assignments.due")} namespace={NS}>
            {({ day, time }: typeof opened, change) => (
              <>
                <View className="flex-row gap-2">
                  <Pressable
                    testID="assignment-due-day"
                    accessibilityRole="button"
                    onPress={() => setPicking("date")}
                    className="min-h-12 flex-1 justify-center rounded-control border-2 border-line bg-surface px-4 active:bg-surface-2"
                  >
                    <Text className="text-base font-bold text-ink">
                      {dayLabel(day, i18n.language)}
                    </Text>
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
                <PickerSheet
                  testID="assignment"
                  visible={picking !== null}
                  title={t("assignments.due")}
                  value={combine(day, time, zone) ?? dueAt}
                  zone={zone}
                  mode={picking ?? "date"}
                  minuteInterval={1}
                  confirmLabel={t("common:actions.done")}
                  onSelect={(picked) =>
                    change(
                      picking === "time"
                        ? { day, time: timeOf(picked, zone) }
                        : { day: ymd(picked, zone), time },
                    )
                  }
                  onClose={() => setPicking(null)}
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
          {t("common:actions.save")}
        </form.SubmitButton>
      </form.AppForm>
      <Button
        testID="assignment-delete"
        block
        variant="ghost"
        tint="danger"
        loading={remove.isPending}
        disabled={submitting}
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
    </Page>
  );
}
