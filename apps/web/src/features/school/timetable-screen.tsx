import { useMutation, useQueryClient } from "@tanstack/react-query";
import { school } from "@tokuly/api";
import { rangeMark } from "@tokuly/core/format";
import {
  collides,
  dayLabel,
  ERASER,
  entryFor,
  type GridEntry,
  inkOn,
  isPending,
  paint,
  pendingEntry,
  refreshSchool,
  type Slot,
  schoolKeys,
  termToShow,
} from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import {
  SCHOOL_MEMO_MAX,
  SCHOOL_NAME_MAX,
  schoolLineRule,
  schoolMemoRule,
} from "@tokuly/core/school/rules";
import {
  CalendarOff,
  Check,
  Eraser,
  MoreHorizontal,
  Pencil,
  Plus,
  Shapes,
  Share2,
  SquarePen,
  Users,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { useNameOf } from "#/components/identity";
import { Heading } from "#/components/ui/block";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Held } from "#/components/ui/held";
import { Menu } from "#/components/ui/menu";
import { NotRead, notRead } from "#/components/ui/not-read";
import { Skeleton } from "#/components/ui/page";
import { Row } from "#/components/ui/row";
import { useOpenInRail, useRailEdges } from "#/components/ui/scroller";
import { SelectField } from "#/components/ui/select";
import { SteadyText } from "#/components/ui/steady-text";
import { Nothing } from "#/features/create/nothing";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { timetableClient, toastError, useSubjects, useTerm, useTerms } from "./api";
import { TimetableGrid } from "./grid";
import { SchoolPage, Segmented, SubjectPill } from "./parts";
import { SubjectsDialog } from "./subjects-dialog";
import { DayOverridesDialog, ShareDialog, TermDialog } from "./term-dialogs";

const PAINT = ["school", "timetable", "paint"] as const;

type TermData = school.GetTermResponse;

/** What undoing a paint or an erase does: classes to take out again, classes to put back. */
interface UndoInput {
  termId: string;
  removeIds: string[];
  restore: school.TimetableEntry[];
}

const UNDO_TOAST = "school-timetable-undo";

/** A class the server has (not one drawn ahead of its answer). */
const isSaved = (entry: school.TimetableEntry) => !isPending(entry);

/**
 * The caller's weekly timetable. Looking at it, a class opens its details;
 * in edit mode a subject is picked once and painted into as many slots as
 * are tapped (tapping it again, or the eraser, empties a slot).
 */
export function TimetableScreen({
  termId,
  onTermChange,
}: {
  termId?: string;
  onTermChange(termId: string): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("school");
  const queryClient = useQueryClient();
  const terms = useTerms();
  const termList = terms.data ?? [];
  const shown = termToShow(termList, termId);
  const detail = useTerm(shown?.id);
  const subjects = useSubjects();

  const [editing, setEditing] = useState(false);
  const [brush, setBrush] = useState<string | undefined>(undefined);
  const [pattern, setPattern] = useState<school.WeekPattern>(school.WeekPattern.EVERY);
  const [dialog, setDialog] = useState<
    "new" | "edit" | "share" | "overrides" | "subjects" | "newSubject" | undefined
  >(undefined);
  const [opened, setOpened] = useState<
    { weekday: school.Weekday; period: school.Period; slot: Slot } | undefined
  >(undefined);

  const term = detail.data?.term ?? shown;
  const entries = detail.data?.entries ?? [];
  const alternating = term?.alternatingWeeks ?? false;
  const activePattern = alternating ? pattern : school.WeekPattern.EVERY;
  const subjectList = subjects.data ?? [];
  const activeBrush = brush ?? subjectList[0]?.id;
  const brushes = useRef<HTMLDivElement>(null);
  useOpenInRail(brushes, '[aria-checked="true"]', activeBrush);
  useRailEdges(brushes, subjectList.map((subject) => subject.id).join());

  /** Changes the cached grid right away; the server's answer follows. */
  const patchEntries = (
    termKey: string,
    change: (entries: school.TimetableEntry[]) => school.TimetableEntry[],
  ) =>
    queryClient.setQueryData<TermData>(schoolKeys.term(termKey), (current) =>
      current ? { ...current, entries: change(current.entries) } : current,
    );
  const settle = (termKey: string) => {
    // Several taps in a row: ask for the grid again only after the last one.
    if (queryClient.isMutating({ mutationKey: PAINT }) <= 1)
      void queryClient.invalidateQueries({ queryKey: schoolKeys.term(termKey) });
    void queryClient.invalidateQueries({
      queryKey: ["school", "timetable"],
      predicate: (query) => query.queryKey[2] !== "term",
    });
  };

  /** Offers to take back the paint or erase that just went through (one toast: the last tap is the one that can be undone). */
  const offerUndo = (
    line: "timetable.placed" | "timetable.cleared",
    values: { subject?: string },
    input: UndoInput,
  ) =>
    say(SCHOOL_ANSWERS, line, values, {
      id: UNDO_TOAST,
      step: () => undo.mutate(input),
    });

  const put = useMutation({
    mutationKey: PAINT,
    mutationFn: (input: {
      termId: string;
      weekday: school.Weekday;
      period: number;
      weekPattern: school.WeekPattern;
      subject: school.Subject;
    }) =>
      timetableClient().putTimetableEntries({
        termId: input.termId,
        entries: [
          {
            weekday: input.weekday,
            period: input.period,
            weekPattern: input.weekPattern,
            subjectId: input.subject.id,
          },
        ],
      }),
    onMutate: async (input) => {
      // A refetch that is on its way would paint the old grid over this tap.
      await queryClient.cancelQueries({ queryKey: schoolKeys.term(input.termId) });
      const optimistic = pendingEntry(
        input.termId,
        input.weekday,
        input.period,
        input.weekPattern,
        input.subject,
      );
      // What this tap pushes out of the slot: kept to put back if the server refuses, and for undo.
      const displaced = (
        queryClient.getQueryData<TermData>(schoolKeys.term(input.termId))?.entries ?? []
      ).filter((entry) => collides(entry, input.weekday, input.period, input.weekPattern));
      patchEntries(input.termId, (current) => [
        ...current.filter((entry) => !displaced.includes(entry)),
        optimistic,
      ]);
      return { displaced, optimisticId: optimistic.id };
    },
    // The saved class takes the place of the one drawn ahead of the answer, so it can be tapped away at once.
    onSuccess: (response, input, context) => {
      patchEntries(input.termId, (current) => [
        ...current.filter(
          (entry) =>
            !collides(entry, input.weekday, input.period, input.weekPattern) &&
            !response.replacedEntryIds.includes(entry.id),
        ),
        ...response.entries,
      ]);
      offerUndo(
        "timetable.placed",
        { subject: input.subject.name },
        {
          termId: input.termId,
          removeIds: response.entries.map((entry) => entry.id),
          restore: context.displaced.filter(isSaved),
        },
      );
    },
    // Only this tap is taken back (the slot as it was), so taps made since stay on the grid.
    onError: (error, input, context) => {
      if (context)
        patchEntries(input.termId, (current) => [
          ...current.filter((entry) => entry.id !== context.optimisticId),
          ...context.displaced.filter((entry) => !current.includes(entry)),
        ]);
      toastError(error);
    },
    onSettled: (_data, _error, input) => settle(input.termId),
  });
  const erase = useMutation({
    mutationKey: PAINT,
    mutationFn: (input: { termId: string; entryIds: string[] }) =>
      timetableClient().deleteTimetableEntries(input),
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: schoolKeys.term(input.termId) });
      const removed = (
        queryClient.getQueryData<TermData>(schoolKeys.term(input.termId))?.entries ?? []
      ).filter((entry) => input.entryIds.includes(entry.id));
      patchEntries(input.termId, (current) => current.filter((entry) => !removed.includes(entry)));
      return { removed };
    },
    onSuccess: (_response, input, context) =>
      offerUndo(
        "timetable.cleared",
        {},
        {
          termId: input.termId,
          removeIds: [],
          restore: context.removed,
        },
      ),
    onError: (error, input, context) => {
      if (context)
        patchEntries(input.termId, (current) => [
          ...current,
          ...context.removed.filter((entry) => !current.some((other) => other.id === entry.id)),
        ]);
      toastError(error);
    },
    onSettled: (_data, _error, input) => settle(input.termId),
  });
  /** Takes the last paint or erase back: what it added goes, what it removed returns with its room, teacher and memo. */
  const undo = useMutation({
    mutationKey: PAINT,
    mutationFn: async (input: UndoInput) => {
      if (input.removeIds.length > 0)
        await timetableClient().deleteTimetableEntries({
          termId: input.termId,
          entryIds: input.removeIds,
        });
      if (input.restore.length > 0) {
        await timetableClient().putTimetableEntries({
          termId: input.termId,
          entries: input.restore.map((entry) => ({
            weekday: entry.weekday,
            period: entry.period,
            weekPattern: entry.weekPattern || school.WeekPattern.EVERY,
            subjectId: entry.subject?.id ?? "",
            teacher: entry.teacher,
            room: entry.room,
            color: entry.color,
            memo: entry.memo,
          })),
        });
      }
    },
    onMutate: async (input) => {
      await queryClient.cancelQueries({ queryKey: schoolKeys.term(input.termId) });
      patchEntries(input.termId, (current) => [
        ...current.filter((entry) => !input.removeIds.includes(entry.id)),
        ...input.restore,
      ]);
    },
    onSuccess: () => say(SCHOOL_ANSWERS, "timetable.undone", {}, { id: UNDO_TOAST }),
    onError: (error) => {
      toast.dismiss(UNDO_TOAST);
      toastError(error);
    },
    onSettled: (_data, _error, input) => settle(input.termId),
  });

  const onCell = (weekday: school.Weekday, period: school.Period, slot: Slot | undefined) => {
    if (!term) return;
    if (!editing) {
      if (slot && (slot.every || slot.a || slot.b)) setOpened({ weekday, period, slot });
      else setEditing(true);
      return;
    }
    const action = paint(slot, weekday, period.number, activePattern, activeBrush, subjectList);
    if (action.kind === "erase") erase.mutate({ termId: term.id, entryIds: action.entryIds });
    if (action.kind === "needSubject") setDialog("newSubject");
    if (action.kind !== "put") return;
    const { subject } = action;
    put.mutate({
      termId: term.id,
      weekday,
      period: period.number,
      weekPattern: activePattern,
      subject,
    });
  };

  if (notRead(terms))
    return (
      <SchoolPage section="timetable">
        <NotRead query={terms} namespace="school" loading={<Skeleton className="h-96" />} />
      </SchoolPage>
    );

  if (!term) {
    return (
      <SchoolPage section="timetable">
        <Nothing of="timetable" runs={{ term: () => setDialog("new") }} />
        <TermDialog
          open={dialog === "new"}
          onOpenChange={(open) => setDialog(open ? "new" : undefined)}
          onSaved={(saved) => onTermChange(saved.id)}
        />
      </SchoolPage>
    );
  }

  const audienceLabel =
    term.audience === school.TimetableAudience.FRIENDS
      ? t("audience:who.friends.label")
      : term.audience === school.TimetableAudience.CHOSEN
        ? t("share.chosenCount", { count: term.sharedWith.length })
        : t("audience:who.private.label");

  return (
    <SchoolPage
      section="timetable"
      actions={
        <>
          <Button
            size="sm"
            variant={editing ? "lime" : "secondary"}
            icon={editing ? <Check className="size-4" /> : <Pencil className="size-4" />}
            labels={[t("timetable.edit"), t("timetable.done")]}
            onClick={() => setEditing(!editing)}
          >
            {editing ? t("timetable.done") : t("timetable.edit")}
          </Button>
          <Menu
            title={t("timetable.menu")}
            trigger={
              <Button size="icon-sm" variant="ghost" aria-label={t("timetable.menu")}>
                <MoreHorizontal className="size-5" />
              </Button>
            }
            actions={[
              { label: t("terms.edit"), icon: <SquarePen />, onSelect: () => setDialog("edit") },
              {
                label: t("subjects.title"),
                icon: <Shapes />,
                onSelect: () => setDialog("subjects"),
              },
              { label: t("share.title"), icon: <Share2 />, onSelect: () => setDialog("share") },
              {
                label: t("overrides.title"),
                icon: <CalendarOff />,
                onSelect: () => setDialog("overrides"),
              },
              { label: t("terms.create"), icon: <Plus />, onSelect: () => setDialog("new") },
            ]}
          />
        </>
      }
    >
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-6">
        <div className="min-w-0">
          {/* Looking and editing stand in one place, as high as the higher of the two: the slot under the
              finger that began the editing stays there. */}
          <div className="mb-3 grid">
            <div className={cn("col-start-1 row-start-1 min-w-0", editing && "invisible")}>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                {termList.length > 1 ? (
                  <SelectField
                    className="min-w-44 flex-1 sm:max-w-xs"
                    value={term.id}
                    onChange={onTermChange}
                    options={termList.map((item) => ({
                      value: item.id,
                      label: item.name,
                      hint: item.current ? t("terms.currentBadge") : undefined,
                    }))}
                  />
                ) : (
                  <Heading oneLine className="flex-1">
                    {term.name}
                  </Heading>
                )}
                <button
                  type="button"
                  onClick={() => setDialog("share")}
                  className="inline-flex h-8 items-center gap-1.5 rounded-full bg-surface-2 px-3 text-xs font-bold text-ink-soft hover:text-ink"
                >
                  <Share2 className="size-3.5" />
                  {audienceLabel}
                </button>
              </div>
              <p className="flex flex-wrap items-center gap-1.5 px-1 text-xs font-bold text-ink-faint">
                <span>
                  {dayLabel(term.startDate, i18n.language)} {rangeMark(i18n.language)}{" "}
                  {dayLabel(term.endDate, i18n.language)}
                </span>
                {!term.current && <Chip>{t("terms.notCurrent")}</Chip>}
                {alternating && <Chip>{t("timetable.alternating")}</Chip>}
                {term.copiedFrom && (
                  <Chip>
                    {t("timetable.copiedFrom", { name: nameOf({ user: term.copiedFrom }) })}
                  </Chip>
                )}
              </p>
            </div>
            <div
              className={cn(
                "col-start-1 row-start-1 flex min-w-0 flex-col justify-end gap-2",
                !editing && "invisible",
              )}
            >
              {subjects.isLoadingError && <NotRead query={subjects} namespace="school" compact />}
              <ChoiceGroup
                ref={brushes}
                label={t("timetable.brush")}
                value={activeBrush}
                onChange={setBrush}
                className="rail-fade scrollbar-none flex items-center gap-1.5 overflow-x-auto px-1 py-1.5"
              >
                {subjectList.map((subject) => (
                  <BrushChoice key={subject.id} value={subject.id} label={subject.name}>
                    <span
                      className="inline-flex h-7 items-center gap-1 rounded-full border-2 border-ink px-2.5 text-sm font-black"
                      style={{ background: subject.color, color: inkOn(subject.color) }}
                    >
                      {subject.emoji && <span aria-hidden>{subject.emoji}</span>}
                      {subject.name}
                    </span>
                  </BrushChoice>
                ))}
                <BrushChoice value={ERASER} label={t("timetable.eraser")}>
                  <span className="inline-flex h-7 items-center gap-1 rounded-full border-2 border-ink bg-surface px-2.5 text-sm font-black">
                    <Eraser className="size-3.5" />
                    {t("timetable.eraser")}
                  </span>
                </BrushChoice>
                <button
                  type="button"
                  onClick={() => setDialog("newSubject")}
                  className="inline-flex h-9 shrink-0 items-center gap-1 rounded-full border-2 border-dashed border-ink-faint px-3 text-sm font-bold text-ink-soft hover:text-ink"
                >
                  <Plus className="size-4" />
                  {t("subjects.add")}
                </button>
              </ChoiceGroup>
              {alternating && (
                <Segmented
                  label={t("timetable.pattern")}
                  value={pattern}
                  onChange={(next: school.WeekPattern) => setPattern(next)}
                  options={[
                    { value: school.WeekPattern.EVERY, label: t("timetable.everyWeek") },
                    { value: school.WeekPattern.A, label: t("timetable.weekA") },
                    { value: school.WeekPattern.B, label: t("timetable.weekB") },
                  ]}
                />
              )}
            </div>
          </div>

          {notRead(detail) ? (
            <NotRead
              query={detail}
              namespace="school"
              loading={
                <Held>
                  <Skeleton className="h-96" />
                </Held>
              }
              compact
            />
          ) : (
            <TimetableGrid
              layout={term.layout}
              entries={entries}
              onCell={onCell}
              editing={editing}
              highlightToday={term.current}
            />
          )}
          {!notRead(detail) && (
            <p
              className={cn(
                "mt-3 text-center text-sm font-bold text-ink-soft",
                !editing && entries.length > 0 && "invisible",
              )}
            >
              <SteadyText others={[t("timetable.editHint"), t("timetable.emptyGrid")]}>
                {editing ? t("timetable.editHint") : t("timetable.emptyGrid")}
              </SteadyText>
            </p>
          )}
        </div>

        <aside className="beside-lg mt-6 flex flex-col gap-3 lg:mt-0">
          <Row
            card
            link={{ to: "/school/friends" }}
            leading={
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-sky text-[#17122b]">
                <Users className="size-6" />
              </span>
            }
            title={t("friends.title")}
            note={t("friends.lead")}
          />
          <Row
            card
            link={{ to: "/school/friends", search: { tab: "free" } }}
            leading={
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-lime text-2xl text-[#17122b]">
                ☕
              </span>
            }
            title={t("free.title")}
            note={t("free.lead")}
          />
        </aside>
      </div>

      <TermDialog
        open={dialog === "new"}
        onOpenChange={(open) => setDialog(open ? "new" : undefined)}
        onSaved={(saved) => onTermChange(saved.id)}
      />
      <TermDialog
        open={dialog === "edit"}
        onOpenChange={(open) => setDialog(open ? "edit" : undefined)}
        term={term}
      />
      {dialog === "share" && (
        <ShareDialog open onOpenChange={() => setDialog(undefined)} term={term} />
      )}
      {dialog === "overrides" && (
        <DayOverridesDialog
          open
          onOpenChange={() => setDialog(undefined)}
          term={term}
          overrides={detail.data?.dayOverrides ?? []}
        />
      )}
      <SubjectsDialog
        open={dialog === "subjects" || dialog === "newSubject"}
        startNew={dialog === "newSubject"}
        onOpenChange={(open) => !open && setDialog(undefined)}
        onCreated={(subject) => setBrush(subject.id)}
      />
      {opened && (
        <EntryDialog
          term={term}
          weekday={opened.weekday}
          period={opened.period}
          slot={opened.slot}
          onClose={() => setOpened(undefined)}
        />
      )}
    </SchoolPage>
  );
}

function BrushChoice({
  value,
  label,
  children,
}: {
  value: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <Choice
      value={value}
      aria-label={label}
      className={(checked) =>
        cn(
          "shrink-0 rounded-full p-0.5 transition-transform",
          checked ? "scale-105 bg-ink" : "opacity-70 hover:opacity-100",
        )
      }
    >
      {children}
    </Choice>
  );
}

/** What is noted at a class: who teaches, where, a memo. */
const noted = (entry: GridEntry | undefined) => ({
  teacher: entry?.teacher ?? "",
  room: entry?.room ?? "",
  memo: entry?.memo ?? "",
});

/** One slot up close: who teaches where, a private memo, and removing the class. */
function EntryDialog({
  term,
  weekday,
  period,
  slot,
  onClose,
}: {
  term: school.Term;
  weekday: school.Weekday;
  period: school.Period;
  slot: Slot;
  onClose(): void;
}) {
  const { t } = useTranslation("school");
  const queryClient = useQueryClient();
  const choices = [slot.every, slot.a, slot.b].filter((entry): entry is GridEntry =>
    Boolean(entry),
  );
  const [pattern, setPattern] = useState<school.WeekPattern>(
    choices[0]?.weekPattern || school.WeekPattern.EVERY,
  );
  const entry = entryFor(slot, pattern) ?? choices[0];
  const form = useAppForm({
    defaultValues: noted(entry),
    onSubmit: async ({ value, formApi }) => {
      try {
        await timetableClient().putTimetableEntries({
          termId: term.id,
          entries: [
            {
              weekday,
              period: period.number,
              weekPattern: entry?.weekPattern || school.WeekPattern.EVERY,
              subjectId: entry?.subject?.id ?? "",
              color: entry?.color ?? "",
              ...value,
            },
          ],
        });
        refreshSchool(queryClient, "timetable");
        onClose();
      } catch (error) {
        showRefusal(formApi, error, {}, "school");
      }
    },
  });
  const pick = (next: school.WeekPattern) => {
    setPattern(next);
    form.reset(noted(entryFor(slot, next)), { keepDefaultValues: true });
  };

  const remove = useMutation({
    mutationFn: () =>
      timetableClient().deleteTimetableEntries({
        termId: term.id,
        entryIds: entry ? [entry.id] : [],
      }),
    onSuccess: () => {
      refreshSchool(queryClient, "timetable");
      onClose();
    },
    onError: toastError,
  });
  if (!entry) return null;

  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t("timetable.slotLabel", {
          weekday: t(`weekdays.long.${weekday}`),
          period: period.number,
        })}
        submitLabel={t("common:actions.save")}
        cancelLabel={false}
        aside={{
          label: t("timetable.removeClass"),
          removes: true,
          loading: remove.isPending,
          onClick: () => remove.mutate(),
        }}
      >
        {choices.length > 1 && (
          <Segmented
            label={t("timetable.pattern")}
            value={pattern}
            onChange={(next: school.WeekPattern) => pick(next)}
            options={choices.map((choice) => ({
              value: choice.weekPattern,
              label:
                choice.weekPattern === school.WeekPattern.B
                  ? t("timetable.weekB")
                  : t("timetable.weekA"),
            }))}
          />
        )}
        <div className="flex items-center gap-2">
          <SubjectPill subject={entry.subject} className="h-8 px-3 text-sm" />
          {entry.weekPattern === school.WeekPattern.A && <Chip>{t("timetable.weekA")}</Chip>}
          {entry.weekPattern === school.WeekPattern.B && <Chip>{t("timetable.weekB")}</Chip>}
        </div>
        <FieldRow className="grid grid-cols-2 gap-3">
          <form.AppField name="teacher" validators={{ onChange: schoolLineRule }}>
            {(field) => (
              <field.TextField
                namespace="school"
                label={t("subjects.teacher")}
                maxLength={SCHOOL_NAME_MAX}
                placeholder={entry.subject?.teacher}
              />
            )}
          </form.AppField>
          <form.AppField name="room" validators={{ onChange: schoolLineRule }}>
            {(field) => (
              <field.TextField
                namespace="school"
                label={t("subjects.room")}
                maxLength={SCHOOL_NAME_MAX}
                placeholder={entry.subject?.room}
              />
            )}
          </form.AppField>
        </FieldRow>
        <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
          {(field) => (
            <field.TextArea
              namespace="school"
              label={t("timetable.memo")}
              hint={t("timetable.memoHint")}
              maxLength={SCHOOL_MEMO_MAX}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
