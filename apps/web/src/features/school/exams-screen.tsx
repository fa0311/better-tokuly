import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { school } from "@tokuly/api";
import {
  ASSIGNMENT_FILTERS,
  addDays,
  dayLabel,
  examDays,
  refreshSchool,
  schoolKeys,
} from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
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
import { MoreHorizontal, Pencil, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Block } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { ChoiceChips } from "#/components/ui/choice-chips";
import { ConfirmDialog } from "#/components/ui/confirm";
import { FieldRow } from "#/components/ui/field";
import { reasonOf, savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { LoadMore } from "#/components/ui/load-more";
import { Menu } from "#/components/ui/menu";
import { NewButton } from "#/components/ui/new-button";
import { NotRead, notRead } from "#/components/ui/not-read";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { Row, Section } from "#/components/ui/row";
import { SeeAll } from "#/components/ui/see-all";
import { SwitchRow } from "#/components/ui/switch";
import { Nothing } from "#/features/create/nothing";
import { useAccountToday } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import i18n from "#/lib/i18n";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useVisitState } from "#/lib/visit";
import { examClient, toastError, useAssignment, useAssignments, useExams } from "./api";
import { AssignmentDialog, AssignmentRow, DueList, useExamCountdown } from "./due";
import { RowsSkeleton, SchoolPage, SubjectPill } from "./parts";
import { SubjectSelect } from "./subject-select";

/** Exams and assignments together: what is due, the exam periods, and the way to the assignment list. */
export function ExamsScreen() {
  const { t, i18n } = useTranslation("school");
  const exams = useExams();
  const countdown = useExamCountdown();
  const [creating, setCreating] = useState(false);
  const [adding, setAdding] = useState(false);
  const list = exams.data ?? [];

  return (
    <SchoolPage
      section="exams"
      oneColumn
      actions={<NewButton onClick={() => setCreating(true)}>{t("exams.add")}</NewButton>}
    >
      <Block
        className="mt-6 first:mt-0"
        title={t("due.title")}
        action={
          <Button
            size="sm"
            variant="secondary"
            icon={<Plus className="size-4" />}
            onClick={() => setAdding(true)}
          >
            {t("assignments.add")}
          </Button>
        }
      >
        <DueList />
        <SeeAll to="/school/assignments" className="self-end px-1">
          {t("assignments.all")}
        </SeeAll>
      </Block>

      <Block className="mt-6 first:mt-0" title={t("exams.title")}>
        {notRead(exams) ? (
          <NotRead
            query={exams}
            namespace="school"
            loading={<RowsSkeleton className="h-24" rows={2} />}
          />
        ) : list.length === 0 ? (
          <Nothing of="exams" runs={{ exam: () => setCreating(true) }} />
        ) : (
          <ul className="flex flex-col gap-3">
            {list.map((exam) => {
              const finished = exam.status === school.ExamStatus.FINISHED;
              return (
                <li key={exam.id}>
                  <Row
                    card
                    link={{ to: "/school/exams/$examId", params: { examId: exam.id } }}
                    className={
                      finished
                        ? "bg-surface-2"
                        : exam.status === school.ExamStatus.ONGOING
                          ? "bg-sun text-[#17122b] hover:bg-sun"
                          : undefined
                    }
                    title={exam.name}
                    below={
                      <span className="flex flex-wrap gap-x-2 text-sm font-bold opacity-70">
                        <span>{examDays(exam, i18n.language)}</span>
                        <span>{t("exams.subjectCount", { count: exam.subjects.length })}</span>
                      </span>
                    }
                    trailing={
                      <span className="shrink-0 text-right">
                        {exam.status === school.ExamStatus.UPCOMING && exam.daysUntilStart > 0 ? (
                          <>
                            <span className="block text-xs font-black opacity-70">
                              {t("exams.until")}
                            </span>
                            <span className="block text-3xl font-black leading-none">
                              {exam.daysUntilStart}
                              <span className="ml-1 text-base">
                                {t("exams.days", { count: exam.daysUntilStart })}
                              </span>
                            </span>
                          </>
                        ) : (
                          <span className="text-sm font-black">{countdown(exam)}</span>
                        )}
                      </span>
                    }
                  />
                </li>
              );
            })}
          </ul>
        )}
      </Block>
      {creating && <ExamDialog onClose={() => setCreating(false)} />}
      {adding && <AssignmentDialog onClose={() => setAdding(false)} />}
    </SchoolPage>
  );
}

/** Creates an exam period or changes one. */
function ExamDialog({ exam, onClose }: { exam?: school.Exam; onClose(): void }) {
  const { t } = useTranslation("school");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const today = useAccountToday();
  const form = useAppForm({
    defaultValues: {
      name: exam?.name ?? "",
      startDate: exam?.startDate ?? addDays(today, 14),
      endDate: exam?.endDate ?? "",
      showOnProfile: exam?.showOnProfile ?? false,
      memo: exam?.memo ?? "",
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const input = { ...value, endDate: value.endDate || value.startDate };
        const { exam: saved } = exam
          ? await examClient().updateExam({ examId: exam.id, ...input })
          : await examClient().createExam(input);
        refreshSchool(queryClient, "exams");
        if (!exam || savedWhole(formApi, value)) onClose();
        if (!exam && saved)
          void navigate({ to: "/school/exams/$examId", params: { examId: saved.id } });
      } catch (error) {
        showRefusal(formApi, error, EXAM_FIELD_OF_REASON, "school");
      }
    },
  });
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={exam ? t("exams.edit") : t("exams.add")}
        submitLabel={exam ? t("common:actions.save") : t("exams.addAction")}
      >
        <form.AppField name="name" validators={{ onChange: examNameRule }}>
          {(field) => (
            <field.TextField
              namespace="school"
              label={t("exams.name")}
              maxLength={SCHOOL_NAME_MAX}
              placeholder={t("exams.namePlaceholder")}
              autoFocus
            />
          )}
        </form.AppField>
        <FieldRow className="grid grid-cols-2 gap-3">
          <form.AppField name="startDate" validators={{ onChange: schoolDateRule() }}>
            {(field) => <field.TextField namespace="school" label={t("exams.start")} type="date" />}
          </form.AppField>
          <form.AppField
            name="endDate"
            validators={{
              onChangeListenTo: ["startDate"],
              onChange: ({ value, fieldApi }) =>
                reasonOf(endDateRule(fieldApi.form.state.values.startDate, true), value),
            }}
          >
            {(field) => (
              <form.Subscribe selector={(state) => state.values.startDate}>
                {(startDate) => (
                  <field.TextField
                    type="date"
                    namespace="school"
                    label={t("exams.end")}
                    hint={t("exams.endHint")}
                    min={startDate}
                  />
                )}
              </form.Subscribe>
            )}
          </form.AppField>
        </FieldRow>
        <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
          {(field) => (
            <field.TextArea
              namespace="school"
              label={t("exams.memo")}
              maxLength={SCHOOL_MEMO_MAX}
            />
          )}
        </form.AppField>
        <div className="-mx-3">
          <form.AppField name="showOnProfile">
            {(field) => (
              <field.Control>
                {(value: boolean, change) => (
                  <SwitchRow
                    label={t("exams.showOnProfile")}
                    hint={t("exams.showOnProfileHint")}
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
  );
}

/** One exam period: the countdown, each subject's day and scope, and how it went. */
export function ExamScreen({ examId }: { examId: string }) {
  const { t, i18n } = useTranslation("school");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const countdown = useExamCountdown();
  const read = useQuery({
    queryKey: schoolKeys.exam(examId),
    queryFn: async () => (await examClient().getExam({ examId })).exam,
  });
  const [editing, setEditing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [subject, setSubject] = useState<school.ExamSubject | "new" | undefined>(undefined);
  const [result, setResult] = useState<school.ExamSubject | undefined>(undefined);

  const remove = useMutation({
    mutationFn: () => examClient().deleteExam({ examId }),
    onSuccess: () => {
      say(SCHOOL_ANSWERS, "exams.deleted");
      refreshSchool(queryClient, "exams");
      void navigate({ to: "/school/exams" });
    },
    onError: toastError,
  });
  const profile = useMutation({
    mutationFn: (showOnProfile: boolean) => examClient().updateExam({ examId, showOnProfile }),
    onSuccess: () => refreshSchool(queryClient, "exams"),
    onError: toastError,
  });

  const exam = read.data;
  if (notRead(read) || !exam)
    return (
      <SchoolPage back="/school/exams" title={t("exams.one")}>
        <NotRead query={read} namespace="school" loading={<Skeleton className="h-40" />} />
      </SchoolPage>
    );
  const ongoing = exam.status === school.ExamStatus.ONGOING;
  const finished = exam.status === school.ExamStatus.FINISHED;

  return (
    <SchoolPage
      back="/school/exams"
      title={exam.name}
      actions={
        <Menu
          title={exam.name}
          trigger={
            <Button
              size="icon-sm"
              variant="ghost"
              aria-label={t("common:people.menu", { name: exam.name })}
            >
              <MoreHorizontal className="size-5" />
            </Button>
          }
          actions={[
            { label: t("exams.edit"), icon: <Pencil />, onSelect: () => setEditing(true) },
            {
              label: t("exams.delete"),
              icon: <Trash2 />,
              danger: true,
              onSelect: () => setDeleting(true),
            },
          ]}
        />
      }
    >
      <div
        className={cn(
          "sticker rounded-card p-5 text-center",
          ongoing ? "bg-sun text-[#17122b]" : finished ? "bg-surface-2" : "bg-lime text-[#17122b]",
        )}
      >
        <p className="text-sm font-black opacity-70">{examDays(exam, i18n.language)}</p>
        {exam.status === school.ExamStatus.UPCOMING && exam.daysUntilStart > 0 ? (
          <p className="mt-1 font-black">
            <span className="text-base">{t("exams.until")}</span>
            <span className="mx-1 text-6xl leading-none">{exam.daysUntilStart}</span>
            <span className="text-base">{t("exams.days", { count: exam.daysUntilStart })}</span>
          </p>
        ) : (
          <p className="mt-2 text-3xl font-black">{countdown(exam)}</p>
        )}
        {exam.memo && (
          <p className="mt-2 text-sm font-bold whitespace-pre-wrap opacity-80">{exam.memo}</p>
        )}
      </div>
      <div className="-mx-1 mt-2">
        <SwitchRow
          label={t("exams.showOnProfile")}
          hint={t("exams.showOnProfileHint")}
          checked={exam.showOnProfile}
          onChange={(checked) => profile.mutate(checked)}
        />
      </div>

      <Block
        className="mt-6 first:mt-0"
        title={t("exams.subjects")}
        action={
          <Button
            size="sm"
            variant="secondary"
            icon={<Plus className="size-4" />}
            onClick={() => setSubject("new")}
          >
            {t("exams.addSubject")}
          </Button>
        }
      >
        {exam.subjects.length === 0 ? (
          <EmptyState emoji="✏️" title={t("exams.noSubjects")} body={t("exams.noSubjectsBody")} />
        ) : (
          <ul className="flex flex-col gap-2">
            {exam.subjects.map((item) => (
              <li key={item.id} className="rounded-card bg-surface-2 p-3">
                <div className="flex items-center gap-2">
                  <span className="flex min-w-0 flex-1">
                    <SubjectPill subject={item.subject} className="h-7 px-2.5 text-sm" />
                  </span>
                  <span className="shrink-0 text-sm font-bold text-ink-soft">
                    {item.date ? dayLabel(item.date, i18n.language) : t("exams.dateUnknown")}
                    {item.period > 0 && ` · ${t("day.period", { period: item.period })}`}
                  </span>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t("exams.editSubject", { name: item.subject?.name ?? "" })}
                    onClick={() => setSubject(item)}
                  >
                    <Pencil className="size-4" />
                  </Button>
                </div>
                {item.scope && (
                  <p className="mt-2 px-1 text-sm whitespace-pre-wrap">{item.scope}</p>
                )}
                <div className="mt-2 flex items-center gap-2 px-1">
                  {item.result ? (
                    <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                      {item.result.score !== undefined && (
                        <span className="text-lg font-black">
                          {item.result.score}
                          <span className="text-sm text-ink-soft">
                            {" "}
                            / {item.result.maxScore || 100}
                          </span>
                        </span>
                      )}
                      {item.result.average !== undefined && (
                        <Chip className="bg-surface">
                          {t("exams.result.averageValue", { value: item.result.average })}
                        </Chip>
                      )}
                      {item.result.rank !== undefined && (
                        <Chip className="bg-surface">
                          {t("exams.result.rankValue", { value: item.result.rank })}
                        </Chip>
                      )}
                      {item.result.memo && (
                        <span className="min-w-0 truncate text-sm text-ink-soft">
                          {item.result.memo}
                        </span>
                      )}
                    </span>
                  ) : (
                    <span className="min-w-0 flex-1 text-sm text-ink-faint">
                      {t("exams.result.none")}
                    </span>
                  )}
                  <Button size="sm" variant="secondary" onClick={() => setResult(item)}>
                    {item.result ? t("exams.result.edit") : t("exams.result.add")}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Block>

      {editing && <ExamDialog exam={exam} onClose={() => setEditing(false)} />}
      {subject && (
        <ExamSubjectDialog
          exam={exam}
          item={subject === "new" ? undefined : subject}
          onClose={() => setSubject(undefined)}
        />
      )}
      {result && <ResultDialog item={result} onClose={() => setResult(undefined)} />}
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t("exams.deleteTitle", { name: exam.name })}
        description={t("exams.deleteBody")}
        confirmLabel={t("common:actions.delete")}
        danger
        send={() => remove.mutateAsync()}
      />
    </SchoolPage>
  );
}

function ExamSubjectDialog({
  exam,
  item,
  onClose,
}: {
  exam: school.Exam;
  item?: school.ExamSubject;
  onClose(): void;
}) {
  const { t } = useTranslation("school");
  const queryClient = useQueryClient();
  /** `whole`: nothing more was typed meanwhile. */
  const done = (whole = true) => {
    refreshSchool(queryClient, "exams");
    if (whole) onClose();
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
        await examClient().putExamSubject({
          examId: exam.id,
          examSubjectId: item?.id ?? "",
          ...value,
          period: Number(value.period),
        });
        done(!item || savedWhole(formApi, value));
      } catch (error) {
        showRefusal(formApi, error, EXAM_SUBJECT_FIELD_OF_REASON, "school");
      }
    },
  });
  const chosen = useStore(form.store, (state) => state.values.subjectId !== "");
  const remove = useMutation({
    mutationFn: () => examClient().deleteExamSubject({ examSubjectId: item?.id ?? "" }),
    onSuccess: () => done(),
    onError: toastError,
  });
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={
          item ? t("exams.editSubject", { name: item.subject?.name ?? "" }) : t("exams.addSubject")
        }
        submitLabel={t("common:actions.save")}
        cancelLabel={false}
        submitProps={{ disabled: !chosen }}
        aside={
          item && {
            label: t("exams.removeSubject"),
            removes: true,
            loading: remove.isPending,
            onClick: () => remove.mutate(),
          }
        }
      >
        <form.AppField name="subjectId">
          {(field) => (
            <field.Control>
              {(value: string, change) => <SubjectSelect value={value} onChange={change} />}
            </field.Control>
          )}
        </form.AppField>
        <FieldRow className="grid grid-cols-2 gap-3">
          <form.AppField name="date" validators={{ onChange: examDayRule(exam) }}>
            {(field) => (
              <field.TextField
                namespace="school"
                label={t("exams.subjectDate")}
                type="date"
                min={exam.startDate}
                max={exam.endDate}
              />
            )}
          </form.AppField>
          <form.AppField name="period" validators={{ onChange: examPeriodRule }}>
            {(field) => (
              <field.TextField kind="whole" namespace="school" label={t("exams.subjectPeriod")} />
            )}
          </form.AppField>
        </FieldRow>
        <form.AppField name="scope" validators={{ onChange: schoolMemoRule }}>
          {(field) => (
            <field.TextArea
              namespace="school"
              label={t("exams.scope")}
              maxLength={SCHOOL_MEMO_MAX}
              placeholder={t("exams.scopePlaceholder")}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}

const numberOrUndefined = (value: string) => (value.trim() === "" ? undefined : Number(value));

/** The private note of how one test went: score, average, rank. */
function ResultDialog({ item, onClose }: { item: school.ExamSubject; onClose(): void }) {
  const { t } = useTranslation("school");
  const queryClient = useQueryClient();
  /** `whole`: nothing more was typed meanwhile. */
  const done = (whole = true) => {
    refreshSchool(queryClient, "exams");
    if (whole) onClose();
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
        await examClient().setExamResult({
          examSubjectId: item.id,
          result: {
            score: numberOrUndefined(value.score),
            maxScore: Number(value.maxScore) || DEFAULT_MAX_SCORE,
            average: numberOrUndefined(value.average),
            rank: numberOrUndefined(value.rank),
            memo: value.memo,
          },
        });
        done(savedWhole(formApi, value));
      } catch (error) {
        showRefusal(formApi, error, {}, "school");
      }
    },
  });
  const clear = useMutation({
    mutationFn: () => examClient().setExamResult({ examSubjectId: item.id, result: undefined }),
    onSuccess: () => done(),
    onError: toastError,
  });
  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t("exams.result.title", { name: item.subject?.name ?? "" })}
        description={t("exams.result.lead")}
        submitLabel={t("common:actions.save")}
        cancelLabel={false}
        aside={
          item.result && {
            label: t("exams.result.clear"),
            removes: true,
            loading: clear.isPending,
            onClick: () => clear.mutate(),
          }
        }
      >
        <FieldRow className="grid grid-cols-2 gap-3">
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
                namespace="school"
                label={t("exams.result.score")}
                autoFocus
              />
            )}
          </form.AppField>
          <form.AppField name="maxScore" validators={{ onChange: maxScoreRule }}>
            {(field) => (
              <field.TextField kind="whole" namespace="school" label={t("exams.result.maxScore")} />
            )}
          </form.AppField>
        </FieldRow>
        <FieldRow className="grid grid-cols-2 gap-3">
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
                namespace="school"
                label={t("exams.result.average")}
              />
            )}
          </form.AppField>
          <form.AppField name="rank" validators={{ onChange: rankRule }}>
            {(field) => (
              <field.TextField kind="whole" namespace="school" label={t("exams.result.rank")} />
            )}
          </form.AppField>
        </FieldRow>
        <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
          {(field) => (
            <field.TextField
              namespace="school"
              label={t("exams.result.memo")}
              maxLength={SCHOOL_MEMO_MAX}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}

type AssignmentTab = keyof typeof ASSIGNMENT_FILTERS;

/** Every assignment: the open ones by urgency, the finished ones, adding and changing them. */
export function AssignmentsScreen({
  linked,
  onLinkedClosed,
}: {
  /** The assignment a link names, opened over the list. */
  linked?: string;
  onLinkedClosed(): void;
}) {
  const { t } = useTranslation("school");
  const [tab, setTab] = useVisitState<AssignmentTab>("assignments", "open");
  const [opened, setOpened] = useState<school.Assignment | "new" | undefined>(undefined);
  const assignments = useAssignments(ASSIGNMENT_FILTERS[tab]);
  const list = assignments.data?.assignments ?? [];
  const add = <NewButton onClick={() => setOpened("new")}>{t("assignments.add")}</NewButton>;
  return (
    <SchoolPage back="/school/exams" title={t("assignments.title")} actions={add}>
      <ChoiceChips
        label={t("common:choose.show")}
        value={tab}
        onChange={(next: AssignmentTab) => setTab(next)}
        options={[
          {
            value: "open",
            label: t("assignments.tabs.open"),
            badge: tab === "open" ? undefined : assignments.data?.overdueCount,
          },
          { value: "done", label: t("assignments.tabs.done") },
          { value: "all", label: t("assignments.tabs.all") },
        ]}
      />
      {/* The line is there without a count too: the list begins at one height under every chip. */}
      <p className="mt-2 mb-3 min-h-5 px-1 text-sm font-bold text-ink-soft">
        {assignments.data && tab === "open" && assignments.data.openCount > 0 && (
          <>
            {t("assignments.openCount", { count: assignments.data.openCount })}
            {assignments.data.overdueCount > 0 && (
              <span className="text-danger">
                {" "}
                · {t("assignments.overdueCount", { count: assignments.data.overdueCount })}
              </span>
            )}
          </>
        )}
      </p>
      {notRead(assignments) ? (
        <NotRead query={assignments} namespace="school" loading={<RowsSkeleton />} />
      ) : list.length === 0 ? (
        tab === "open" ? (
          <Nothing of="assignments" runs={{ assignment: () => setOpened("new") }} />
        ) : (
          <EmptyState emoji="🌱" title={t("assignments.emptyDone")} />
        )
      ) : (
        <Section>
          <ul className="divide-y-2 divide-line">
            {list.map((assignment) => (
              <AssignmentRow key={assignment.id} assignment={assignment} onOpen={setOpened} />
            ))}
          </ul>
        </Section>
      )}
      <LoadMore query={assignments.paging} />
      {opened && (
        <AssignmentDialog
          assignment={opened === "new" ? undefined : opened}
          onClose={() => setOpened(undefined)}
        />
      )}
      {linked && <LinkedAssignment key={linked} id={linked} onClose={onLinkedClosed} />}
    </SchoolPage>
  );
}

/** The assignment a link names, or a word that it is not there (any more). */
function LinkedAssignment({ id, onClose }: { id: string; onClose(): void }) {
  const assignment = useAssignment(id);
  const gone = assignment === null;
  useEffect(() => {
    if (!gone) return;
    toast.error(i18n.getFixedT(null, "errors")("NOT_FOUND"));
    onClose();
  }, [gone, onClose]);
  return assignment ? <AssignmentDialog assignment={assignment} onClose={onClose} /> : null;
}
