import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { school } from "@tokuly/api";
import { TIMETABLE_FOR } from "@tokuly/core/audience/school";
import { rangeMark } from "@tokuly/core/format";
import {
  clockInput,
  dayLabel,
  draftPeriods,
  isYmd,
  layoutWeekdays,
  newTermDraft,
  type PeriodDraft,
  parseClock,
  refreshSchool,
  schoolQueries,
  termDraftOf,
  termFields,
  termSeason,
  toPeriodDrafts,
  WEEKDAYS,
} from "@tokuly/core/school";
import { SCHOOL_ANSWERS } from "@tokuly/core/school/answers";
import {
  endDateRule,
  MAX_PERIODS,
  periodsProblem,
  SCHOOL_NAME_MAX,
  schoolDateRule,
  schoolLineRule,
  TERM_FIELD_OF_REASON,
  termNameRule,
} from "@tokuly/core/school/rules";
import { Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { AudienceField } from "#/components/audience-field";
import { useNameOf } from "#/components/identity";
import { PeoplePicker } from "#/components/people-picker";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { FieldRow } from "#/components/ui/field";
import { reasonOf, savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { NotRead } from "#/components/ui/not-read";
import { Notice } from "#/components/ui/notice";
import { Row, Section } from "#/components/ui/row";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { useAccountToday } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { timetableClient, toastError } from "./api";
import { Segmented } from "./parts";

/**
 * Creates a term or changes one: its name and dates, the period times (from
 * a preset or entered by hand), the weekdays with classes, A/B weeks, public
 * holidays, and whether it is the term in use.
 */
export function TermDialog({
  open,
  onOpenChange,
  term,
  onSaved,
}: {
  open: boolean;
  onOpenChange(open: boolean): void /** The term to change; a new one when unset. */;
  term?: school.Term;
  onSaved?(term: school.Term): void;
}) {
  const { t, i18n } = useTranslation("school");
  const queryClient = useQueryClient();
  const presets = useQuery({ ...schoolQueries.presets(timetableClient), enabled: open });
  const today = useAccountToday();
  const [deleting, setDeleting] = useState(false);
  const season = termSeason(today);
  const form = useAppForm({
    defaultValues: term
      ? termDraftOf(term)
      : newTermDraft(
          today,
          t(season.first ? "terms.defaultFirst" : "terms.defaultSecond", {
            year: season.schoolYear,
          }),
        ),
    onSubmit: async ({ value, formApi }) => {
      const shared = termFields(value, draftPeriods(value, presets.data));
      try {
        const response = term
          ? await timetableClient().updateTerm({
              termId: term.id,
              ...shared,
              ...(value.current && !term.current ? { current: true } : {}),
            })
          : await timetableClient().createTerm({ ...shared, current: value.current });
        if ("removedEntryCount" in response && response.removedEntryCount > 0)
          say(SCHOOL_ANSWERS, "terms.removedEntries", { count: response.removedEntryCount });
        refreshSchool(queryClient, "timetable");
        if (response.term) onSaved?.(response.term);
        if (!term || savedWhole(formApi, value)) onOpenChange(false);
      } catch (error) {
        showRefusal(formApi, error, TERM_FIELD_OF_REASON, "school");
      }
    },
  });
  const draft = useStore(form.store, (state) => state.values);

  // A new term shows the periods of the chosen preset once the presets arrived.
  const presetPeriods = (preset: school.LayoutPreset) =>
    toPeriodDrafts(presets.data?.find((info) => info.preset === preset)?.layout?.periods ?? []);
  const periods = draftPeriods(draft, presets.data);

  const remove = useMutation({
    mutationFn: () => timetableClient().deleteTerm({ termId: term?.id ?? "" }),
    onSuccess: () => {
      say(SCHOOL_ANSWERS, "terms.deleted");
      refreshSchool(queryClient, "timetable");
      onOpenChange(false);
    },
    onError: toastError,
  });

  const setPeriods = (next: PeriodDraft[]) => {
    form.setFieldValue("preset", school.LayoutPreset.CUSTOM);
    form.setFieldValue("periods", next);
  };
  const presetOptions = [
    ...(presets.data ?? []).map((info) => ({
      value: String(info.preset),
      label:
        (i18n.language.startsWith("ja") ? info.name?.ja : info.name?.en) || info.name?.ja || "",
      hint:
        (i18n.language.startsWith("ja") ? info.description?.ja : info.description?.en) || undefined,
    })),
    { value: String(school.LayoutPreset.CUSTOM), label: t("terms.custom") },
  ];

  return (
    <>
      <form.AppForm>
        <FormDialog
          open={open}
          onOpenChange={onOpenChange}
          title={term ? t("terms.edit") : t("terms.create")}
          submitLabel={term ? t("common:actions.save") : t("terms.createAction")}
          submitProps={{ disabled: draft.weekdays.length === 0 || periods.length === 0 }}
          aside={
            term && {
              label: t("common:actions.delete"),
              removes: true,
              onClick: () => setDeleting(true),
            }
          }
        >
          <form.UnsentFields />
          {/* A new term takes its periods from them. */}
          {presets.isLoadingError && <NotRead query={presets} namespace="school" compact />}
          <form.AppField name="name" validators={{ onChange: termNameRule }}>
            {(field) => (
              <field.TextField
                namespace="school"
                label={t("terms.name")}
                maxLength={SCHOOL_NAME_MAX}
              />
            )}
          </form.AppField>
          <FieldRow className="grid grid-cols-2 gap-3">
            <form.AppField name="startDate" validators={{ onChange: schoolDateRule() }}>
              {(field) => (
                <field.TextField namespace="school" label={t("terms.start")} type="date" />
              )}
            </form.AppField>
            <form.AppField
              name="endDate"
              validators={{
                onChangeListenTo: ["startDate"],
                onChange: ({ value, fieldApi }) =>
                  reasonOf(endDateRule(fieldApi.form.state.values.startDate), value),
              }}
            >
              {(field) => <field.TextField namespace="school" label={t("terms.end")} type="date" />}
            </form.AppField>
          </FieldRow>
          <SelectField
            label={t("terms.layout")}
            value={String(draft.preset)}
            onChange={(value) => {
              const preset = Number(value) as school.LayoutPreset;
              form.setFieldValue("preset", preset);
              form.setFieldValue(
                "periods",
                preset === school.LayoutPreset.CUSTOM ? periods : presetPeriods(preset),
              );
            }}
            options={presetOptions}
          />
          <div>
            <p className="px-1 pb-1.5 text-sm font-bold text-ink-soft">{t("terms.periods")}</p>
            <ol className="flex flex-col gap-1.5">
              {periods.map((period, index) => (
                <li key={index} className="flex items-center gap-2">
                  <span className="w-5 text-center text-sm font-black">{index + 1}</span>
                  <input
                    type="time"
                    aria-label={t("terms.periodStart", { period: index + 1 })}
                    value={period.start}
                    onChange={(event) =>
                      setPeriods(
                        periods.map((item, at) =>
                          at === index ? { ...item, start: event.target.value } : item,
                        ),
                      )
                    }
                    className="h-10 min-w-0 flex-1 rounded-control border-2 border-line bg-surface px-2 text-sm font-bold focus:border-brand max-sm:px-1.5 max-sm:[&::-webkit-calendar-picker-indicator]:hidden focus:outline-none"
                  />
                  <span className="text-ink-faint">{rangeMark(i18n.language)}</span>
                  <input
                    type="time"
                    aria-label={t("terms.periodEnd", { period: index + 1 })}
                    value={period.end}
                    onChange={(event) =>
                      setPeriods(
                        periods.map((item, at) =>
                          at === index ? { ...item, end: event.target.value } : item,
                        ),
                      )
                    }
                    className="h-10 min-w-0 flex-1 rounded-control border-2 border-line bg-surface px-2 text-sm font-bold focus:border-brand max-sm:px-1.5 max-sm:[&::-webkit-calendar-picker-indicator]:hidden focus:outline-none"
                  />
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t("terms.removePeriod", { period: index + 1 })}
                    disabled={periods.length <= 1}
                    onClick={() => setPeriods(periods.filter((_, at) => at !== index))}
                  >
                    <X className="size-4" />
                  </Button>
                </li>
              ))}
            </ol>
            {periods.length < MAX_PERIODS && (
              <Button
                size="sm"
                variant="ghost"
                className="mt-1"
                icon={<Plus className="size-4" />}
                onClick={() => {
                  const last = parseClock(periods.at(-1)?.end ?? "08:40") ?? 520;
                  const length = Math.max(
                    10,
                    (parseClock(periods.at(-1)?.end ?? "") ?? 50) -
                      (parseClock(periods.at(-1)?.start ?? "") ?? 0),
                  );
                  const start = Math.min(last + 10, 23 * 60);
                  setPeriods([
                    ...periods,
                    {
                      start: clockInput(start),
                      end: clockInput(Math.min(start + length, 24 * 60 - 1)),
                    },
                  ]);
                }}
              >
                {t("terms.addPeriod")}
              </Button>
            )}
            <form.AppField
              name="periods"
              validators={{
                onChange: ({ value, fieldApi }) =>
                  periodsProblem({ ...fieldApi.form.state.values, periods: value }, presets.data),
              }}
            >
              {(field) => <field.Errors namespace="school" />}
            </form.AppField>
          </div>

          <div>
            <p className="px-1 pb-1.5 text-sm font-bold text-ink-soft">{t("terms.weekdays")}</p>
            <div className="flex flex-wrap gap-1.5">
              {WEEKDAYS.map((weekday) => {
                const on = draft.weekdays.includes(weekday);
                return (
                  <button
                    key={weekday}
                    type="button"
                    aria-pressed={on}
                    aria-label={t(`weekdays.long.${weekday}`)}
                    onClick={() =>
                      form.setFieldValue(
                        "weekdays",
                        on
                          ? draft.weekdays.filter((day) => day !== weekday)
                          : [...draft.weekdays, weekday],
                      )
                    }
                    className={cn(
                      "size-10 rounded-full border-2 text-sm font-black",
                      on ? "border-ink bg-lime text-[#17122b]" : "border-line text-ink-soft",
                    )}
                  >
                    {t(`weekdays.short.${weekday}`)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="-mx-3 flex flex-col">
            <form.AppField name="alternating">
              {(field) => (
                <field.Control>
                  {(value: boolean, change) => (
                    <SwitchRow
                      label={t("terms.alternating")}
                      hint={t("terms.alternatingHint")}
                      checked={value}
                      onChange={change}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
            {draft.alternating && (
              <div className="px-3 pb-2">
                <form.AppField
                  name="weekADate"
                  validators={{
                    onChange: ({ value }) => (isYmd(value) ? undefined : "WEEK_A_DATE_REQUIRED"),
                  }}
                >
                  {(field) => (
                    <field.TextField
                      namespace="school"
                      label={t("terms.weekADate")}
                      hint={t("terms.weekADateHint")}
                      type="date"
                    />
                  )}
                </form.AppField>
              </div>
            )}
            <form.AppField name="holidays">
              {(field) => (
                <field.Control>
                  {(value: boolean, change) => (
                    <SwitchRow
                      label={t("terms.holidays")}
                      hint={t("terms.holidaysHint")}
                      checked={value}
                      onChange={change}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
            {!(term?.current ?? false) && (
              <form.AppField name="current">
                {(field) => (
                  <field.Control>
                    {(value: boolean, change) => (
                      <SwitchRow
                        label={t("terms.current")}
                        hint={t("terms.currentHint")}
                        checked={value}
                        onChange={change}
                      />
                    )}
                  </field.Control>
                )}
              </form.AppField>
            )}
          </div>
        </FormDialog>
      </form.AppForm>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t("terms.deleteTitle", { name: term?.name ?? "" })}
        description={t("terms.deleteBody")}
        confirmLabel={t("common:actions.delete")}
        danger
        send={() => remove.mutateAsync()}
      />
    </>
  );
}

/** Who may see a term: nobody, chosen friends, or every friend. */
export function ShareDialog({
  open,
  onOpenChange,
  term,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  term: school.Term;
}) {
  const { t } = useTranslation("school");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: {
      audience: (term.audience || school.TimetableAudience.NOBODY) as school.TimetableAudience,
      chosen: term.sharedWith,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        await timetableClient().updateTerm({
          termId: term.id,
          audience: value.audience,
          sharedWith: {
            userIds:
              value.audience === school.TimetableAudience.CHOSEN
                ? value.chosen.map((user) => user.id)
                : [],
          },
        });
        say(
          SCHOOL_ANSWERS,
          value.audience === school.TimetableAudience.NOBODY ? "share.savedPrivate" : "share.saved",
        );
        refreshSchool(queryClient, "timetable");
        onOpenChange(false);
      } catch (error) {
        showRefusal(formApi, error, {}, "school");
      }
    },
  });
  const { audience, chosen } = useStore(form.store, (state) => state.values);
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("share.title")}
        description={t("share.lead", { name: term.name })}
        submitLabel={t("common:actions.save")}
        submitProps={{
          disabled: audience === school.TimetableAudience.CHOSEN && chosen.length === 0,
        }}
      >
        <AudienceField
          offer={TIMETABLE_FOR}
          value={audience}
          onChange={(next) => form.setFieldValue("audience", next)}
          note={t(
            audience === school.TimetableAudience.NOBODY
              ? "share.nobodyHint"
              : "share.freeTogether",
          )}
          people={
            <PeoplePicker
              picked={chosen}
              onChange={(people) => form.setFieldValue("chosen", people)}
              className="max-h-64 overflow-y-auto"
            />
          }
        />
      </FormDialog>
    </form.AppForm>
  );
}

/** Days that differ from the weekly rhythm: holidays, class days (optionally with another weekday's timetable), pinned A/B weeks. */
export function DayOverridesDialog({
  open,
  onOpenChange,
  term,
  overrides,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  term: school.Term;
  overrides: school.DayOverride[];
}) {
  const { t, i18n } = useTranslation("school");
  const queryClient = useQueryClient();
  const today = useAccountToday();
  const form = useAppForm({
    defaultValues: {
      kind: school.DayOverrideKind.HOLIDAY as school.DayOverrideKind,
      startDate: today,
      endDate: "",
      name: "",
      follows: school.Weekday.UNSPECIFIED as school.Weekday,
      pattern: school.WeekPattern.A as school.WeekPattern,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const { kind, startDate, endDate, name } = value;
        await timetableClient().createDayOverride({
          termId: term.id,
          startDate,
          endDate,
          kind,
          name,
          followsWeekday:
            kind === school.DayOverrideKind.CLASS_DAY ? value.follows : school.Weekday.UNSPECIFIED,
          weekPattern:
            kind === school.DayOverrideKind.WEEK_PATTERN
              ? value.pattern
              : school.WeekPattern.UNSPECIFIED,
        });
        refreshSchool(queryClient, "timetable");
        // The kind and the day stay for the next one.
        formApi.reset({ ...value, name: "", endDate: "" }, { keepDefaultValues: true });
      } catch (error) {
        showRefusal(
          formApi,
          error,
          { DATE_OUTSIDE_TERM: "startDate", DATE_RANGE_INVALID: "endDate" },
          "school",
        );
      }
    },
  });
  const { kind, startDate, follows, pattern } = useStore(form.store, (state) => state.values);
  const remove = useMutation({
    mutationFn: (dayOverrideId: string) => timetableClient().deleteDayOverride({ dayOverrideId }),
    onSuccess: () => refreshSchool(queryClient, "timetable"),
    onError: toastError,
  });

  const describe = (override: school.DayOverride) => {
    if (override.kind === school.DayOverrideKind.HOLIDAY) return t("overrides.holiday");
    if (override.kind === school.DayOverrideKind.WEEK_PATTERN)
      return t(
        override.weekPattern === school.WeekPattern.B ? "overrides.weekB" : "overrides.weekA",
      );
    return override.followsWeekday
      ? t("overrides.follows", { weekday: t(`weekdays.long.${override.followsWeekday}`) })
      : t("overrides.classDay");
  };

  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      title={t("overrides.title")}
      description={t("overrides.lead")}
    >
      <div className="flex flex-col gap-5">
        {overrides.length > 0 && (
          <Section>
            <ul className="divide-y-2 divide-line">
              {overrides.map((override) => (
                <li key={override.id}>
                  <Row
                    title={override.name || describe(override)}
                    note={
                      <>
                        {dayLabel(override.startDate, i18n.language)}
                        {override.endDate !== override.startDate &&
                          ` ${rangeMark(i18n.language)} ${dayLabel(override.endDate, i18n.language)}`}
                        {override.name && ` · ${describe(override)}`}
                      </>
                    }
                  >
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      aria-label={t("overrides.remove", {
                        name: override.name || describe(override),
                      })}
                      onClick={() => remove.mutate(override.id)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </Row>
                </li>
              ))}
            </ul>
          </Section>
        )}
        <form.AppForm>
          <form.Form className="flex flex-col gap-3 border-t-2 border-line pt-4">
            <p className="font-black">{t("overrides.add")}</p>
            <SelectField
              label={t("overrides.kind")}
              value={String(kind)}
              onChange={(value) => form.setFieldValue("kind", Number(value))}
              options={[
                {
                  value: String(school.DayOverrideKind.HOLIDAY),
                  label: t("overrides.holiday"),
                  hint: t("overrides.holidayHint"),
                },
                {
                  value: String(school.DayOverrideKind.CLASS_DAY),
                  label: t("overrides.classDay"),
                  hint: t("overrides.classDayHint"),
                },
                ...(term.alternatingWeeks
                  ? [
                      {
                        value: String(school.DayOverrideKind.WEEK_PATTERN),
                        label: t("overrides.weekPattern"),
                        hint: t("overrides.weekPatternHint"),
                      },
                    ]
                  : []),
              ]}
            />
            <FieldRow className="grid grid-cols-2 gap-3">
              <form.AppField name="startDate" validators={{ onChange: schoolDateRule() }}>
                {(field) => (
                  <field.TextField
                    namespace="school"
                    label={t("overrides.from")}
                    type="date"
                    min={term.startDate}
                    max={term.endDate}
                  />
                )}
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
                  <field.TextField
                    namespace="school"
                    label={t("overrides.to")}
                    hint={t("overrides.toHint")}
                    type="date"
                    min={startDate}
                    max={term.endDate}
                  />
                )}
              </form.AppField>
            </FieldRow>
            <form.AppField name="name" validators={{ onChange: schoolLineRule }}>
              {(field) => (
                <field.TextField
                  namespace="school"
                  label={t("overrides.name")}
                  maxLength={SCHOOL_NAME_MAX}
                  placeholder={t(
                    kind === school.DayOverrideKind.HOLIDAY
                      ? "overrides.namePlaceholderHoliday"
                      : "overrides.namePlaceholderClass",
                  )}
                />
              )}
            </form.AppField>
            {kind === school.DayOverrideKind.CLASS_DAY && (
              <SelectField
                label={t("overrides.followsLabel")}
                value={String(follows)}
                onChange={(value) => form.setFieldValue("follows", Number(value))}
                options={[
                  { value: String(school.Weekday.UNSPECIFIED), label: t("overrides.followsOwn") },
                  ...layoutWeekdays(term.layout).map((weekday) => ({
                    value: String(weekday),
                    label: t(`weekdays.long.${weekday}`),
                  })),
                ]}
              />
            )}
            {kind === school.DayOverrideKind.WEEK_PATTERN && (
              <Segmented
                label={t("overrides.weekPattern")}
                value={pattern}
                onChange={(next: school.WeekPattern) => form.setFieldValue("pattern", next)}
                options={[
                  { value: school.WeekPattern.A, label: t("timetable.weekA") },
                  { value: school.WeekPattern.B, label: t("timetable.weekB") },
                ]}
              />
            )}
            <form.SubmitButton>{t("overrides.addAction")}</form.SubmitButton>
          </form.Form>
        </form.AppForm>
      </div>
    </Dialog>
  );
}

/** Copies a friend's shared term into the caller's account: as a new term, or into the empty slots of one they have. */
export function CopyDialog({
  open,
  onOpenChange,
  friend,
  term,
  ownTerms,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  friend: { id: string; displayName: string };
  term: school.Term;
  ownTerms: school.Term[];
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("school");
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const form = useAppForm({
    defaultValues: { target: "", name: term.name, overwrite: false },
    onSubmit: async ({ value, formApi }) => {
      try {
        const { target, name, overwrite } = value;
        const response = await timetableClient().copyFriendTimetable({
          userId: friend.id,
          termId: term.id,
          targetTermId: target,
          name: target ? "" : name,
          overwrite: Boolean(target) && overwrite,
        });
        say(
          SCHOOL_ANSWERS,
          "copy.done",
          { count: response.copiedEntryCount },
          { detail: response.skippedEntryCount > 0 && { count: response.skippedEntryCount } },
        );
        refreshSchool(queryClient, "timetable", "subjects");
        onOpenChange(false);
        void navigate({ to: "/school/timetable", search: { term: response.term?.id } });
      } catch (error) {
        showRefusal(formApi, error, { TERM_NAME_INVALID: "name" }, "school");
      }
    },
  });
  const target = useStore(form.store, (state) => state.values.target);
  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={t("copy.title")}
        description={t("copy.lead", { name: nameOf({ user: friend }) })}
        submitLabel={t("copy.action")}
      >
        {ownTerms.length > 0 && (
          <SelectField
            label={t("copy.into")}
            value={target || "new"}
            onChange={(value) => form.setFieldValue("target", value === "new" ? "" : value)}
            options={[
              { value: "new", label: t("copy.newTerm") },
              ...ownTerms.map((own) => ({
                value: own.id,
                label: own.name,
                hint: t("copy.existingHint"),
              })),
            ]}
          />
        )}
        {target ? (
          <div className="-mx-3">
            <form.AppField name="overwrite">
              {(field) => (
                <field.Control>
                  {(value: boolean, change) => (
                    <SwitchRow
                      label={t("copy.overwrite")}
                      hint={t("copy.overwriteHint")}
                      checked={value}
                      onChange={change}
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
          </div>
        ) : (
          <form.AppField name="name" validators={{ onChange: termNameRule }}>
            {(field) => (
              <field.TextField
                namespace="school"
                label={t("terms.name")}
                maxLength={SCHOOL_NAME_MAX}
              />
            )}
          </form.AppField>
        )}
        <Notice>{t("copy.note")}</Notice>
      </FormDialog>
    </form.AppForm>
  );
}
