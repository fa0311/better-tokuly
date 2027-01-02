import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { school } from "@tokuly/api";
import { rangeMark } from "@tokuly/core/format";
import {
  clockInput,
  draftPeriods,
  isYmd,
  newTermDraft,
  type PeriodDraft,
  parseClock,
  refreshSchool,
  type TermDraft,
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
  TERM_FIELD_OF_REASON,
  termNameRule,
} from "@tokuly/core/school/rules";
import { router, useLocalSearchParams } from "expo-router";
import { Minus, Plus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import {
  isUnsaved,
  reasonOf,
  savedWhole,
  showRefusal,
  useAppForm,
  useSubmitting,
} from "#/components/form";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { useUnsavedGuard } from "#/components/leave-guard";
import { NotRead, notRead, Page, Section } from "#/components/page";
import { RemoveButton } from "#/components/remove-button";
import { Field, FieldRow, KindInput } from "#/components/text-field";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { asAccount, NS, timetableClient, useAccountNow, usePresets, useTerms } from "./data";
import { DayInput } from "./day-input";

/**
 * `/school/term` (`?termId=` to change one): a term's name and dates, the
 * period times (from a preset or typed), the weekdays with classes, A/B
 * weeks, public holidays, and whether it is the term in use. The draft and
 * the request are `@tokuly/core/school`'s, as on the web.
 */
export function TermScreen() {
  const { termId } = useLocalSearchParams<{ termId?: string }>();
  const terms = useTerms();
  const { date: today } = useAccountNow(60_000);
  const { t } = useTranslation(NS);
  if (termId && notRead(terms)) return <NotRead query={terms} />;
  const term = termId ? terms.data?.find((item) => item.id === termId) : undefined;
  const season = termSeason(today);
  const start = term
    ? termDraftOf(term)
    : newTermDraft(
        today,
        t(season.first ? "terms.defaultFirst" : "terms.defaultSecond", { year: season.schoolYear }),
      );
  return <TermForm term={term} start={start} />;
}

function TermForm({ term, start }: { term: school.Term | undefined; start: TermDraft }) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const presets = usePresets();
  // What was opened stays under the hand: a term read again does not change the form.
  const [opened] = useState(start);
  const form = useAppForm({
    defaultValues: opened,
    onSubmit: async ({ value, formApi }) => {
      const fields = termFields(value, draftPeriods(value, presets.data));
      try {
        const answer = await asAccount(async () => {
          if (!term)
            return {
              ...(await timetableClient().createTerm({ ...fields, current: value.current })),
              removedEntryCount: 0,
            };
          return timetableClient().updateTerm({
            termId: term.id,
            ...fields,
            ...(value.current && !term.current ? { current: true } : {}),
          });
        });
        if (!answer) return;
        if (answer.removedEntryCount > 0)
          say(SCHOOL_ANSWERS, "terms.removedEntries", { count: answer.removedEntryCount });
        refreshSchool(queryClient, "timetable");
        if (term && !savedWhole(formApi, value)) return;
        // A new term is the one on the screen it was made from.
        guard.leave(() => {
          if (term) router.back();
          else
            router.dismissTo({
              pathname: "/school/timetable",
              params: { term: answer.term?.id ?? "" },
            });
        });
      } catch (error) {
        showRefusal(formApi, error, TERM_FIELD_OF_REASON, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const guard = useUnsavedGuard(useStore(form.store, () => isUnsaved(form)));
  const draft = useStore(form.store, (state) => state.values);
  const periods = draftPeriods(draft, presets.data);
  const setPeriods = (next: PeriodDraft[]) => {
    form.setFieldValue("preset", school.LayoutPreset.CUSTOM);
    form.setFieldValue("periods", next);
  };

  const remove = useMutation({
    mutationFn: () => asAccount(() => timetableClient().deleteTerm({ termId: term?.id ?? "" })),
    onSuccess: (answer) => {
      if (!answer) return;
      say(SCHOOL_ANSWERS, "terms.deleted");
      refreshSchool(queryClient, "timetable");
      guard.leave(() => router.back());
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  const confirmRemove = () =>
    void confirm({
      title: t("terms.deleteTitle", { name: term?.name }),
      description: t("terms.deleteBody"),
      confirmLabel: t("common:actions.delete"),
      danger: true,
      send: () => remove.mutateAsync(),
    });

  const named = (text: { ja?: string; en?: string } | undefined) =>
    (i18n.language.startsWith("ja") ? text?.ja : text?.en) || text?.ja || "";
  const presetChoices = [
    ...(presets.data ?? []).map((info) => ({
      value: String(info.preset),
      label: named(info.name),
      hint: named(info.description) || undefined,
    })),
    { value: String(school.LayoutPreset.CUSTOM), label: t("terms.custom") },
  ];
  const lastLength =
    (parseClock(periods.at(-1)?.end ?? "") ?? 50) - (parseClock(periods.at(-1)?.start ?? "") ?? 0);

  return (
    <Page testID="term-form">
      <form.AppField name="name" validators={{ onChange: termNameRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="term-name"
            label={t("terms.name")}
            maxLength={SCHOOL_NAME_MAX}
          />
        )}
      </form.AppField>
      <FieldRow className="flex-row gap-3">
        <View className="flex-1">
          <form.AppField name="startDate" validators={{ onChange: schoolDateRule() }}>
            {(field) => (
              <field.Field label={t("terms.start")} namespace={NS}>
                {(day: string, change, wrong) => (
                  <DayInput
                    testID="term-start"
                    label={t("terms.start")}
                    value={day}
                    onChange={change}
                    wrong={wrong}
                  />
                )}
              </field.Field>
            )}
          </form.AppField>
        </View>
        <View className="flex-1">
          <form.AppField
            name="endDate"
            validators={{
              onChangeListenTo: ["startDate"],
              onChange: ({ value, fieldApi }) =>
                reasonOf(endDateRule(fieldApi.form.state.values.startDate), value),
            }}
          >
            {(field) => (
              <field.Field label={t("terms.end")} namespace={NS}>
                {(day: string, change, wrong) => (
                  <DayInput
                    testID="term-end"
                    label={t("terms.end")}
                    value={day}
                    onChange={change}
                    wrong={wrong}
                    min={draft.startDate || undefined}
                  />
                )}
              </field.Field>
            )}
          </form.AppField>
        </View>
      </FieldRow>
      {/* A new term takes its periods from them. */}
      {presets.isLoadingError && <NotRead query={presets} namespace={NS} compact />}
      <Section>
        <SelectField
          testID="term-preset"
          label={t("terms.layout")}
          value={String(draft.preset)}
          options={presetChoices}
          onChange={(value) => {
            const preset = Number(value) as school.LayoutPreset;
            const chosen = presets.data?.find((info) => info.preset === preset);
            form.setFieldValue("preset", preset);
            form.setFieldValue(
              "periods",
              preset === school.LayoutPreset.CUSTOM
                ? periods
                : toPeriodDrafts(chosen?.layout?.periods ?? []),
            );
          }}
        />
      </Section>
      <Field label={t("terms.periods")}>
        {periods.map((period, index) => (
          <View key={index} className="flex-row items-center gap-2">
            <Text className="w-6 text-center font-black text-ink">{index + 1}</Text>
            <ClockInput
              label={t("terms.periodStart", { period: index + 1 })}
              value={period.start}
              onChange={(value) =>
                setPeriods(
                  periods.map((item, at) => (at === index ? { ...item, start: value } : item)),
                )
              }
            />
            <Text className="text-ink-faint">{rangeMark(i18n.language)}</Text>
            <ClockInput
              label={t("terms.periodEnd", { period: index + 1 })}
              value={period.end}
              onChange={(value) =>
                setPeriods(
                  periods.map((item, at) => (at === index ? { ...item, end: value } : item)),
                )
              }
            />
            <IconButton
              label={t("terms.removePeriod", { period: index + 1 })}
              icon={<Minus size={18} color={colors.ink} />}
              disabled={periods.length <= 1}
              onPress={() => setPeriods(periods.filter((_, at) => at !== index))}
            />
          </View>
        ))}
        {periods.length < MAX_PERIODS && (
          <Button
            testID="term-add-period"
            variant="ghost"
            size="sm"
            icon={<Plus size={16} color={colors.ink} />}
            onPress={() => {
              // The next period starts ten minutes after the last one ends, as long as it.
              const last = parseClock(periods.at(-1)?.end ?? "08:40") ?? 520;
              const begins = periods.length > 0 ? last + 10 : last;
              setPeriods([
                ...periods,
                {
                  start: clockInput(begins),
                  end: clockInput(
                    Math.min(begins + (lastLength > 0 ? lastLength : 50), 24 * 60 - 1),
                  ),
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
          {(field) => <field.Errors namespace={NS} live />}
        </form.AppField>
      </Field>
      <Field label={t("terms.weekdays")}>
        <View className="flex-row gap-1.5">
          {WEEKDAYS.map((weekday) => {
            const on = draft.weekdays.includes(weekday);
            return (
              <Pressable
                key={weekday}
                testID={`term-weekday-${weekday}`}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={t(`weekdays.long.${weekday}`)}
                onPress={() =>
                  form.setFieldValue(
                    "weekdays",
                    on
                      ? draft.weekdays.filter((day) => day !== weekday)
                      : WEEKDAYS.filter((day) => day === weekday || draft.weekdays.includes(day)),
                  )
                }
                className={`h-10 flex-1 items-center justify-center rounded-full border-2 ${on ? "border-ink bg-brand" : "border-line bg-surface"}`}
              >
                <Text className={`font-black ${on ? "text-on-brand" : "text-ink-soft"}`}>
                  {t(`weekdays.short.${weekday}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </Field>
      <Section>
        <SwitchRow
          testID="term-holidays"
          label={t("terms.holidays")}
          hint={t("terms.holidaysHint")}
          value={draft.holidays}
          onChange={(next) => form.setFieldValue("holidays", next)}
        />
        <SwitchRow
          testID="term-alternating"
          label={t("terms.alternating")}
          hint={t("terms.alternatingHint")}
          value={draft.alternating}
          onChange={(next) => form.setFieldValue("alternating", next)}
        />
        {!term?.current && (
          <SwitchRow
            testID="term-current"
            label={t("terms.current")}
            hint={t("terms.currentHint")}
            value={draft.current}
            onChange={(next) => form.setFieldValue("current", next)}
          />
        )}
      </Section>
      {draft.alternating && (
        <form.AppField
          name="weekADate"
          validators={{
            onChange: ({ value }) => (isYmd(value) ? undefined : "WEEK_A_DATE_REQUIRED"),
          }}
        >
          {(field) => (
            <field.Field
              label={t("terms.weekADate")}
              hint={t("terms.weekADateHint")}
              namespace={NS}
            >
              {(day: string, change, wrong) => (
                <DayInput
                  testID="term-week-a"
                  label={t("terms.weekADate")}
                  value={day}
                  onChange={change}
                  wrong={wrong}
                />
              )}
            </field.Field>
          )}
        </form.AppField>
      )}
      <form.AppForm>
        <form.SubmitButton
          testID="term-save"
          block
          size="lg"
          disabled={draft.weekdays.length === 0 || periods.length === 0 || remove.isPending}
        >
          {term ? t("mobile:school.saveTerm") : t("terms.createAction")}
        </form.SubmitButton>
      </form.AppForm>
      {term && (
        <RemoveButton
          testID="term-delete"
          loading={remove.isPending}
          disabled={submitting}
          onPress={confirmRemove}
        >
          {t("mobile:school.deleteTerm")}
        </RemoveButton>
      )}
    </Page>
  );
}

/** A time of day as `HH:MM`, typed. */
function ClockInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange(value: string): void;
}) {
  const { colors } = useTheme();
  const readable = parseClock(value) !== undefined;
  return (
    <KindInput
      kind="time"
      accessibilityLabel={label}
      value={value}
      onChangeText={onChange}
      placeholder="08:40"
      placeholderTextColor={colors["ink-faint"]}
      maxLength={5}
      textAlignVertical="center"
      className={`h-12 flex-1 rounded-control border-2 bg-surface px-3 py-0 text-center text-base font-bold text-ink ${readable ? "border-line" : "border-danger"}`}
    />
  );
}
