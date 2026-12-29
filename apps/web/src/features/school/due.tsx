import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { fromDate, school, toDate } from "@tokuly/api";
import {
  addDays,
  dueItems,
  examCountdown,
  fromLocalInput,
  momentLabel,
  refreshSchool,
  toLocalInput,
  urgencyKey,
} from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import {
  ASSIGNMENT_FIELD_OF_REASON,
  ASSIGNMENT_TITLE_MAX,
  assignmentTitleRule,
  SCHOOL_MEMO_MAX,
  schoolMemoRule,
} from "@tokuly/core/school/rules";
import { BellOff, Check, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Held } from "#/components/ui/held";
import { LoadMore } from "#/components/ui/load-more";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Row, Section } from "#/components/ui/row";
import { SwitchRow } from "#/components/ui/switch";
import { useAccountTimeZone, useAccountToday, zonedMoment } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { assignmentClient, toastError, useAssignments, useExams } from "./api";
import { RowsSkeleton, SubjectPill } from "./parts";
import { SubjectSelect } from "./subject-select";

const URGENCY_STYLE: Partial<Record<school.AssignmentUrgency, string>> = {
  [school.AssignmentUrgency.OVERDUE]: "bg-danger text-white",
  [school.AssignmentUrgency.TODAY]: "bg-coral text-white",
  [school.AssignmentUrgency.TOMORROW]: "bg-sun text-[#17122b]",
  [school.AssignmentUrgency.THIS_WEEK]: "bg-sky text-[#17122b]",
};

/** An exam's countdown in words: "あと5日" before it, "テスト期間中 (あと3日)" during it. */
export function useExamCountdown() {
  const { i18n } = useTranslation("school");
  return (exam: Pick<school.Exam, "status" | "daysUntilStart" | "daysLeft">) =>
    examCountdown(i18n, exam);
}

/** One assignment: tick it off, see what it is for and when it is due, open it to change it. */
export function AssignmentRow({
  assignment,
  onOpen,
}: {
  assignment: school.Assignment;
  onOpen?(assignment: school.Assignment): void;
}) {
  const { t, i18n } = useTranslation("school");
  const queryClient = useQueryClient();
  const toggle = useMutation({
    mutationFn: (done: boolean) =>
      assignmentClient().updateAssignment({ assignmentId: assignment.id, done }),
    onSuccess: (_response, done) => {
      if (done) say(SCHOOL_ANSWERS, "assignments.doneToast");
      refreshSchool(queryClient, "assignments");
    },
    onError: toastError,
  });
  const due = toDate(assignment.dueAt);
  const zone = useAccountTimeZone();
  const urgency = urgencyKey(assignment.urgency);
  const done = toggle.isPending ? toggle.variables : assignment.done;
  const text = (
    <>
      <span className={cn("block truncate font-bold", done && "text-ink-faint line-through")}>
        {assignment.title}
      </span>
      <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink-soft">
        {assignment.subject && (
          <SubjectPill subject={assignment.subject} className="h-5 border px-1.5 text-[11px]" />
        )}
        {!done && urgency && (
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-[11px] font-black",
              URGENCY_STYLE[assignment.urgency],
            )}
          >
            {t(`assignments.urgency.${urgency}`)}
          </span>
        )}
        {due && (
          <span>{t("assignments.dueAt", { when: momentLabel(due, i18n.language, zone) })}</span>
        )}
        {!assignment.remind && !done && (
          <BellOff className="size-3.5" aria-label={t("assignments.remindOff")} />
        )}
      </span>
    </>
  );
  return (
    // Drawn by hand: a line of a `Section` with its box to tick before the words
    <li className="flex items-center gap-3 px-4 py-3">
      <button
        type="button"
        aria-pressed={done}
        aria-label={t(done ? "assignments.markOpen" : "assignments.markDone", {
          title: assignment.title,
        })}
        onClick={() => toggle.mutate(!done)}
        className={cn(
          "pressable grid size-8 shrink-0 place-items-center rounded-full border-2 border-ink",
          done ? "bg-lime text-[#17122b]" : "bg-surface",
        )}
      >
        {done && <Check className="size-5" />}
      </button>
      {onOpen ? (
        <button
          type="button"
          onClick={() => onOpen(assignment)}
          className="min-w-0 flex-1 text-left"
        >
          {text}
        </button>
      ) : (
        <Link to="/school/assignments" className="min-w-0 flex-1">
          {text}
        </Link>
      )}
    </li>
  );
}

/**
 * "What is due": the exams that are on or coming up and the open
 * assignments, soonest first, in one list.
 */
export function DueList({ limit }: { limit?: number }) {
  const { t, i18n } = useTranslation("school");
  const exams = useExams();
  const assignments = useAssignments(school.AssignmentFilter.OPEN);
  const countdown = useExamCountdown();
  const zone = useAccountTimeZone();
  // Half a list, or none, is not "nothing is due".
  if (notRead(exams) || notRead(assignments))
    return (
      <NotRead
        query={[exams, assignments]}
        namespace="school"
        loading={
          <Held>
            <RowsSkeleton rows={2} />
          </Held>
        }
        compact
      />
    );

  const items = dueItems(exams.data ?? [], assignments.data?.assignments ?? [], zone);
  if (items.length === 0)
    return (
      <p className="rounded-card bg-surface-2 px-4 py-5 text-center text-sm font-bold text-ink-soft">
        {t("due.empty")}
      </p>
    );
  const shown = limit ? items.slice(0, limit) : items;

  return (
    <>
      <Section>
        <ul className="divide-y-2 divide-line" aria-label={t("due.title")}>
          {shown.map((item) =>
            item.assignment ? (
              <AssignmentRow key={item.assignment.id} assignment={item.assignment} />
            ) : (
              <li key={item.exam.id}>
                <Row
                  link={{ to: "/school/exams/$examId", params: { examId: item.exam.id } }}
                  leading={
                    <span className="grid size-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-sun text-base">
                      📝
                    </span>
                  }
                  title={item.exam.name}
                  note={
                    i18n.language.startsWith("ja")
                      ? `${item.exam.startDate.slice(5).replace("-", "/")} 〜`
                      : item.exam.startDate
                  }
                  trailing={
                    <span
                      className={cn(
                        "shrink-0 rounded-full px-2.5 py-1 text-xs font-black",
                        item.exam.status === school.ExamStatus.ONGOING
                          ? "bg-live text-white"
                          : "bg-ink text-surface",
                      )}
                    >
                      {countdown(item.exam)}
                    </span>
                  }
                />
              </li>
            ),
          )}
          {limit !== undefined && items.length > limit && (
            <li className="px-4 py-3 text-right text-sm font-bold text-brand">
              <Link to="/school/exams">{t("due.more", { count: items.length - limit })}</Link>
            </li>
          )}
        </ul>
      </Section>
      {limit === undefined && <LoadMore query={assignments.paging} />}
    </>
  );
}

/** Adds an assignment or changes one: title, subject, due time, memo, reminders; removing it. */
export function AssignmentDialog({
  assignment,
  onClose,
}: {
  /** The assignment to change; a new one when unset. */ assignment?: school.Assignment;
  onClose(): void;
}) {
  const { t } = useTranslation("school");
  const queryClient = useQueryClient();
  // A new assignment is due at the end of the account's tomorrow.
  const zone = useAccountTimeZone();
  const today = useAccountToday();
  const [deleting, setDeleting] = useState(false);
  const done = () => {
    refreshSchool(queryClient, "assignments");
    onClose();
  };
  const form = useAppForm({
    defaultValues: {
      title: assignment?.title ?? "",
      subjectId: assignment?.subject?.id ?? "",
      due: toLocalInput(
        toDate(assignment?.dueAt) ?? new Date(zonedMoment(addDays(today, 1), 23 * 60 + 59, zone)),
        zone,
      ),
      memo: assignment?.memo ?? "",
      remind: assignment?.remind ?? true,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const { title, subjectId, memo, remind } = value;
        const due = fromLocalInput(value.due, zone);
        const input = { title, subjectId, dueAt: due && fromDate(due), memo, remind };
        if (assignment)
          await assignmentClient().updateAssignment({ assignmentId: assignment.id, ...input });
        else {
          await assignmentClient().createAssignment(input);
          say(SCHOOL_ANSWERS, remind ? "assignments.addedWithReminder" : "assignments.added");
        }
        done();
      } catch (error) {
        showRefusal(formApi, error, ASSIGNMENT_FIELD_OF_REASON, "school");
      }
    },
  });
  const remove = useMutation({
    mutationFn: () => assignmentClient().deleteAssignment({ assignmentId: assignment?.id ?? "" }),
    onSuccess: done,
    onError: toastError,
  });

  return (
    <>
      <form.AppForm>
        <FormDialog
          open
          onOpenChange={(open) => !open && onClose()}
          title={assignment ? t("assignments.edit") : t("assignments.add")}
          submitLabel={assignment ? t("common:actions.save") : t("assignments.addAction")}
          aside={
            assignment && (
              <Button
                variant="ghost"
                className="text-danger"
                icon={<Trash2 className="size-4" />}
                onClick={() => setDeleting(true)}
              >
                {t("common:actions.delete")}
              </Button>
            )
          }
        >
          <form.AppField name="title" validators={{ onChange: assignmentTitleRule }}>
            {(field) => (
              <field.TextField
                namespace="school"
                label={t("assignments.titleField")}
                maxLength={ASSIGNMENT_TITLE_MAX}
                placeholder={t("assignments.titlePlaceholder")}
                autoFocus
              />
            )}
          </form.AppField>
          <form.AppField name="subjectId">
            {(field) => (
              <field.Control>
                {(value: string, change) => <SubjectSelect value={value} onChange={change} />}
              </field.Control>
            )}
          </form.AppField>
          <form.AppField
            name="due"
            validators={{
              onChange: ({ value }) => (fromLocalInput(value, zone) ? undefined : "DUE_REQUIRED"),
            }}
          >
            {(field) => (
              <field.TextField
                namespace="school"
                label={t("assignments.due")}
                type="datetime-local"
              />
            )}
          </form.AppField>
          <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
            {(field) => (
              <field.TextArea
                namespace="school"
                label={t("assignments.memo")}
                maxLength={SCHOOL_MEMO_MAX}
              />
            )}
          </form.AppField>
          <div className="-mx-3">
            <form.AppField name="remind">
              {(field) => (
                <field.Control>
                  {(value: boolean, change) => (
                    <SwitchRow
                      label={t("assignments.remind")}
                      hint={t("assignments.remindHint")}
                      checked={value}
                      onChange={change}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
          </div>
        </FormDialog>
      </form.AppForm>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t("assignments.deleteTitle")}
        description={assignment?.title}
        confirmLabel={t("common:actions.delete")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </>
  );
}
