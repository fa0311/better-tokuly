import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { school } from "@tokuly/api";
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
import {
  endDateRule,
  MAX_PERIODS,
  SCHOOL_NAME_MAX,
  schoolDateRule,
  schoolLineRule,
  termNameRule,
} from "@tokuly/core/school/rules";
import { Plus, Trash2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { InlineFriendPicker } from "#/components/friend-picker";
import { nameOf } from "#/components/identity";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { FieldRow } from "#/components/ui/field";
import { reasonOf, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { useAccountToday } from "#/lib/account-time";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { timetableClient, toastError } from "./api";
import { Segmented } from "./parts";

/** Which field a refusal of the server belongs under. */
const TERM_REFUSALS = {
  TERM_NAME_INVALID: "name",
  DATE_RANGE_INVALID: "endDate",
  LAYOUT_INVALID: "periods",
  WEEK_A_DATE_REQUIRED: "weekADate",
} as const;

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
          toast(t("terms.removedEntries", { count: response.removedEntryCount }));
        refreshSchool(queryClient, "timetable");
        if (response.term) onSaved?.(response.term);
        onOpenChange(false);
      } catch (error) {
        showRefusal(formApi, error, TERM_REFUSALS, "school");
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
      toast.success(t("terms.deleted"));
      refreshSchool(queryClient, "timetable");
      setDeleting(false);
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
            term && (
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
                    className="h-10 min-w-0 flex-1 rounded-control border-2 border-line bg-surface px-2 text-sm font-bold focus:border-brand focus:outline-none"
                  />
                  <span className="text-ink-faint">〜</span>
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
                    className="h-10 min-w-0 flex-1 rounded-control border-2 border-line bg-surface px-2 text-sm font-bold focus:border-brand focus:outline-none"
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
            {/* A time that does not read must not drop its period, and its classes with it. */}
            <form.AppField
              name="periods"
              validators={{
                onChange: ({ value, fieldApi }) =>
                  draftPeriods(
                    { ...fieldApi.form.state.values, periods: value },
                    presets.data,
                  ).every(
                    ({ start, end }) =>
                      parseClock(start) !== undefined && parseClock(end) !== undefined,
                  )
                    ? undefined
                    : "LAYOUT_INVALID",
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
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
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
      chosen: term.sharedWith.map((user) => user.id),
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        await timetableClient().updateTerm({
          termId: term.id,
          audience: value.audience,
          sharedWith: {
            userIds: value.audience === school.TimetableAudience.CHOSEN ? value.chosen : [],
          },
        });
        toast.success(
          value.audience === school.TimetableAudience.NOBODY
            ? t("share.savedPrivate")
            : t("share.saved"),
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
        <Segmented
          label={t("share.audience")}
          className="w-full"
          value={audience}
          onChange={(next: school.TimetableAudience) => form.setFieldValue("audience", next)}
          options={[
            { value: school.TimetableAudience.NOBODY, label: t("share.nobody") },
            { value: school.TimetableAudience.CHOSEN, label: t("share.chosen") },
            { value: school.TimetableAudience.FRIENDS, label: t("share.friends") },
          ]}
        />
        <p className="px-1 text-sm text-ink-soft">
          {audience === school.TimetableAudience.NOBODY
            ? t("share.nobodyHint")
            : audience === school.TimetableAudience.CHOSEN
              ? t("share.chosenHint")
              : t("share.friendsHint")}
        </p>
        {audience === school.TimetableAudience.CHOSEN && (
          <InlineFriendPicker
            selected={chosen}
            onChange={(users) => form.setFieldValue("chosen", users)}
            empty={t("friends.none")}
          />
        )}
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
          <ul className="flex flex-col gap-1.5">
            {overrides.map((override) => (
              <li
                key={override.id}
                className="flex items-center gap-3 rounded-2xl bg-surface-2 px-3 py-2"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold">
                    {override.name || describe(override)}
                  </span>
                  <span className="block truncate text-sm text-ink-soft">
                    {dayLabel(override.startDate, i18n.language)}
                    {override.endDate !== override.startDate &&
                      ` 〜 ${dayLabel(override.endDate, i18n.language)}`}
                    {override.name && ` · ${describe(override)}`}
                  </span>
                </span>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  aria-label={t("overrides.remove", { name: override.name || describe(override) })}
                  onClick={() => remove.mutate(override.id)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
        <form.AppForm>
          <form.Form className="flex flex-col gap-3 rounded-card border-2 border-line p-4">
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
        toast.success(t("copy.done", { count: response.copiedEntryCount }), {
          description:
            response.skippedEntryCount > 0
              ? t("copy.skipped", { count: response.skippedEntryCount })
              : undefined,
        });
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
        <p className="rounded-2xl bg-surface-2 px-4 py-3 text-sm text-ink-soft">{t("copy.note")}</p>
      </FormDialog>
    </form.AppForm>
  );
}
