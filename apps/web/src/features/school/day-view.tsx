import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { school, toMillis } from "@tokuly/api";
import { formatMinute } from "@tokuly/core/format";
import {
  changeKindKey,
  changeKinds,
  changeRequest,
  classColor,
  classStatusKey,
  dayLabel,
  newChangeDraft,
  periodHasClass,
  refreshSchool,
  takesPlace,
} from "@tokuly/core/school";
import {
  CHANGE_FIELD_OF_REASON,
  moveProblem,
  SCHOOL_MEMO_MAX,
  SCHOOL_NAME_MAX,
  schoolLineRule,
  schoolMemoRule,
} from "@tokuly/core/school/rules";
import { inkOn } from "@tokuly/core/theme";
import { Undo2 } from "lucide-react";
import { useState } from "react";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { Row } from "#/components/ui/row";
import { SelectField } from "#/components/ui/select";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { timetableClient, toastError } from "./api";
import { Segmented } from "./parts";
import { SubjectSelect } from "./subject-select";

/**
 * One resolved day: every period of the term with the class that takes
 * place in it (or the free slot), and what changed for the date. On the
 * caller's own days a period can be tapped to record a one-off change.
 */
export function DayView({
  day,
  editable,
  nowMs,
}: {
  day: school.TimetableDay;
  editable?: boolean /** Marks the class in progress. */;
  nowMs?: number;
}) {
  const { t, i18n } = useTranslation("school");
  const [changing, setChanging] = useState<number | undefined>(undefined);

  if (day.kind !== school.DayKind.SCHOOL_DAY) {
    const emoji =
      day.kind === school.DayKind.HOLIDAY
        ? "🎌"
        : day.kind === school.DayKind.OUT_OF_TERM
          ? "🏝️"
          : "🛋️";
    const title =
      day.kind === school.DayKind.HOLIDAY
        ? day.label || t("day.holiday")
        : day.kind === school.DayKind.OUT_OF_TERM
          ? t("day.outOfTerm")
          : t("day.dayOff");
    return (
      <div className="flex items-center gap-3 rounded-card bg-surface-2 px-4 py-5">
        <span className="text-3xl">{emoji}</span>
        <span>
          <span className="block font-black">{title}</span>
          <span className="block text-sm text-ink-soft">{t("day.noClasses")}</span>
        </span>
      </div>
    );
  }

  return (
    <>
      {(day.label ||
        day.weekPattern === school.WeekPattern.A ||
        day.weekPattern === school.WeekPattern.B) && (
        <p className="mb-2 flex flex-wrap gap-1.5 px-1">
          {day.label && <Chip>{day.label}</Chip>}
          {day.weekPattern === school.WeekPattern.A && <Chip>{t("timetable.weekA")}</Chip>}
          {day.weekPattern === school.WeekPattern.B && <Chip>{t("timetable.weekB")}</Chip>}
        </p>
      )}
      <ol
        className="flex flex-col gap-1.5"
        aria-label={t("day.classesOf", { date: dayLabel(day.date, i18n.language) })}
      >
        {day.periods.map((period) => {
          const classes = day.classes.filter((item) => item.period === period.number);
          const live =
            nowMs !== undefined &&
            classes.some(
              (item) =>
                takesPlace(item) &&
                toMillis(item.startsAt) <= nowMs &&
                nowMs < toMillis(item.endsAt),
            );
          const body = (
            <>
              <span className="flex w-[4.75rem] shrink-0 flex-col items-center text-center leading-tight">
                <span className="font-black">
                  {period.label || t("day.period", { period: period.number })}
                </span>
                <span className="text-[11px] font-bold text-ink-faint">
                  {formatMinute(i18n.language, period.startMinute)}
                </span>
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                {classes.length === 0 ? (
                  <span className="text-sm font-bold text-ink-faint">{t("day.free")}</span>
                ) : (
                  classes.map((item) => (
                    <ClassLine
                      key={`${item.entryId}-${item.changeId}-${item.status}`}
                      item={item}
                    />
                  ))
                )}
              </span>
              {live && (
                <span className="shrink-0 rounded-full bg-live px-2 py-0.5 text-[11px] font-black text-[#17122b]">
                  {t("day.now")}
                </span>
              )}
            </>
          );
          const classes_ = cn(
            "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left",
            live ? "sticker-sm bg-surface" : "bg-surface-2",
          );
          return (
            <li key={period.number}>
              {editable && day.termId ? (
                <button
                  type="button"
                  onClick={() => setChanging(period.number)}
                  className={cn(classes_, "transition-colors hover:bg-surface-3")}
                  aria-label={t("day.changePeriod", { period: period.number })}
                >
                  {body}
                </button>
              ) : (
                <div className={classes_}>{body}</div>
              )}
            </li>
          );
        })}
      </ol>
      {changing !== undefined && (
        <ChangeDialog day={day} period={changing} onClose={() => setChanging(undefined)} />
      )}
    </>
  );
}

function ClassLine({ item }: { item: school.ScheduledClass }) {
  const { t, i18n } = useTranslation("school");
  const off = !takesPlace(item);
  const key = classStatusKey(item.status);
  const color = classColor(item);
  const where =
    item.status === school.ClassStatus.MOVED_AWAY || item.status === school.ClassStatus.MOVED_HERE
      ? t(item.status === school.ClassStatus.MOVED_AWAY ? "day.movedTo" : "day.movedFrom", {
          date: dayLabel(item.otherDate, i18n.language),
          period: item.otherPeriod,
        })
      : undefined;
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
      <span
        className={cn(
          "inline-flex h-7 max-w-full items-center gap-1 rounded-full border-2 border-ink px-2.5 text-sm font-black",
          off && "opacity-50",
        )}
        style={{ background: color, color: inkOn(color) }}
      >
        {item.subject?.emoji && <span aria-hidden>{item.subject.emoji}</span>}
        <span className={cn("truncate", off && "line-through")}>{item.subject?.name}</span>
      </span>
      {key && (
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[11px] font-black",
            off ? "bg-danger text-[#17122b]" : "bg-sun text-[#17122b]",
          )}
        >
          {t(`day.status.${key}`)}
        </span>
      )}
      <span className="min-w-0 truncate text-xs font-bold text-ink-soft">
        {[where, item.room, item.teacher, item.memo].filter(Boolean).join(" · ")}
      </span>
    </span>
  );
}

/** Records a one-off change for one period of one date, or takes one back. */
function ChangeDialog({
  day,
  period,
  onClose,
}: {
  day: school.TimetableDay;
  period: number;
  onClose(): void;
}) {
  const { t, i18n } = useTranslation("school");
  const queryClient = useQueryClient();
  const changes = day.classes.filter((item) => item.period === period && item.changeId);
  const form = useAppForm({
    defaultValues: newChangeDraft(day, period),
    onSubmit: async ({ value, formApi }) => {
      try {
        await timetableClient().createTimetableChange(changeRequest(day, period, value));
        done();
      } catch (error) {
        showRefusal(formApi, error, CHANGE_FIELD_OF_REASON, "school");
      }
    },
  });
  const { kind, subjectId } = useStore(form.store, (state) => state.values);
  const replaced = kind === school.ChangeKind.REPLACED || kind === school.ChangeKind.EXTRA;
  const done = () => {
    refreshSchool(queryClient, "timetable");
    onClose();
  };
  const undo = useMutation({
    mutationFn: (changeId: string) => timetableClient().deleteTimetableChange({ changeId }),
    onSuccess: done,
    onError: toastError,
  });

  const kinds = changeKinds(periodHasClass(day, period)).map((value) => ({
    value,
    label: t(`change.${changeKindKey(value)}`),
  }));

  return (
    <form.AppForm>
      <FormDialog
        open
        onOpenChange={(open) => !open && onClose()}
        title={t("change.title", { date: dayLabel(day.date, i18n.language), period })}
        description={t("change.lead")}
        submitLabel={t("change.save")}
        submitProps={{ disabled: kind === school.ChangeKind.EXTRA && !subjectId }}
      >
        {changes.map((item) => (
          <Row
            key={item.changeId}
            className="bg-surface-2"
            title={`${t(`day.status.${classStatusKey(item.status) ?? "replaced"}`)} · ${item.subject?.name}`}
          >
            <Button
              size="sm"
              variant="secondary"
              icon={<Undo2 className="size-4" />}
              loading={undo.isPending}
              onClick={() => undo.mutate(item.changeId)}
            >
              {t("change.undo")}
            </Button>
          </Row>
        ))}
        {kinds.length > 1 && (
          <Segmented
            label={t("change.kind")}
            className="w-full"
            value={kind}
            onChange={(next: school.ChangeKind) => form.setFieldValue("kind", next)}
            options={kinds}
          />
        )}
        {/* As high as the kind with the most to fill in: the kinds stay under the finger that goes through them. */}
        <div className="grid">
          {kind === school.ChangeKind.CANCELLED && (
            <p className="col-start-1 row-start-1 px-1 text-sm text-ink-soft">
              {t("change.cancelledHint")}
            </p>
          )}
          {kind === school.ChangeKind.MOVED && (
            <div className="col-start-1 row-start-1 min-w-0">
              <FieldRow className="grid grid-cols-2 gap-3">
                <form.AppField
                  name="toDate"
                  validators={{
                    onChangeListenTo: ["toPeriod"],
                    onChange: ({ value, fieldApi }) =>
                      moveProblem(
                        { ...fieldApi.form.state.values, toDate: value },
                        day.date,
                        period,
                      ),
                  }}
                >
                  {(field) => (
                    <field.TextField namespace="school" label={t("change.toDate")} type="date" />
                  )}
                </form.AppField>
                <form.AppField name="toPeriod">
                  {(field) => (
                    <field.Control>
                      {(value: number, change) => (
                        <SelectField
                          label={t("change.toPeriod")}
                          value={String(value)}
                          onChange={(next) => change(Number(next))}
                          options={day.periods.map((item) => ({
                            value: String(item.number),
                            label: t("day.period", { period: item.number }),
                          }))}
                        />
                      )}
                    </field.Control>
                  )}
                </form.AppField>
              </FieldRow>
            </div>
          )}
          <div
            inert={!replaced}
            className={cn(
              "col-start-1 row-start-1 flex min-w-0 flex-col gap-4",
              !replaced && "invisible",
            )}
          >
            <SubjectSelect
              label={
                kind !== school.ChangeKind.EXTRA ? t("change.replacedSubject") : t("subjects.one")
              }
              value={subjectId}
              onChange={(value) => form.setFieldValue("subjectId", value)}
            />
            <FieldRow className="grid grid-cols-2 gap-3">
              <form.AppField name="teacher" validators={{ onChange: schoolLineRule }}>
                {(field) => (
                  <field.TextField
                    namespace="school"
                    label={t("subjects.teacher")}
                    maxLength={SCHOOL_NAME_MAX}
                  />
                )}
              </form.AppField>
              <form.AppField name="room" validators={{ onChange: schoolLineRule }}>
                {(field) => (
                  <field.TextField
                    namespace="school"
                    label={t("subjects.room")}
                    maxLength={SCHOOL_NAME_MAX}
                  />
                )}
              </form.AppField>
            </FieldRow>
          </div>
        </div>
        <form.AppField name="memo" validators={{ onChange: schoolMemoRule }}>
          {(field) => (
            <field.TextField
              namespace="school"
              label={t("timetable.memo")}
              maxLength={SCHOOL_MEMO_MAX}
            />
          )}
        </form.AppField>
      </FormDialog>
    </form.AppForm>
  );
}
