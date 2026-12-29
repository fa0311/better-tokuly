import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { school } from "@tokuly/api";
import { dayLabel, layoutWeekdays, refreshSchool, termToShow } from "@tokuly/core/school";
import {
  endDateRule,
  SCHOOL_NAME_MAX,
  schoolDateRule,
  schoolLineRule,
} from "@tokuly/core/school/rules";
import { router, useLocalSearchParams } from "expo-router";
import { Trash2 } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Card } from "#/components/card";
import { ChoiceChips } from "#/components/choice-chips";
import { reasonOf, showRefusal, useAppForm } from "#/components/form";
import { SelectField } from "#/components/form-rows";
import { IconButton } from "#/components/icon-button";
import { NotRead, notRead, Page, Section } from "#/components/page";
import { Field } from "#/components/text-field";
import { toast } from "#/components/toast";
import { Nothing } from "#/features/create/nothing";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { asAccount, NS, timetableClient, useAccountNow, useTerm, useTerms } from "./data";
import { DayInput } from "./day-input";

/**
 * `/school/days-off?termId=` (the current term without it): the days of a term that differ from its weekly rhythm: holidays,
 * class days (with another weekday's timetable, if wanted), and in a term with A/B weeks the days
 * that belong to one of them.
 */
export function DaysOffScreen() {
  const { termId } = useLocalSearchParams<{ termId?: string }>();
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const terms = useTerms();
  const asked = termId ?? termToShow(terms.data ?? [])?.id;
  const detail = useTerm(asked);
  const remove = useMutation({
    mutationFn: (dayOverrideId: string) =>
      asAccount(() => timetableClient().deleteDayOverride({ dayOverrideId })),
    onSuccess: (answer) => {
      if (answer) refreshSchool(queryClient, "timetable");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  if (!asked) {
    if (notRead(terms))
      return <NotRead query={terms} namespace={NS} testID="school-days-off-failed" />;
    return (
      <View className="flex-1 bg-bg">
        <Nothing of="timetable" runs={{ term: () => router.push("/school/term") }} />
      </View>
    );
  }
  if (notRead(detail))
    return <NotRead query={detail} namespace={NS} testID="school-days-off-failed" />;
  const term = detail.data?.term;
  if (!term) return null;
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
  const overrides = detail.data?.dayOverrides ?? [];
  return (
    <Page testID="school-days-off" refresh={() => detail.refetch()}>
      <Text className="px-1 text-sm text-ink-soft">{t("overrides.lead")}</Text>
      {overrides.length > 0 && (
        <Section>
          {overrides.map((override) => (
            <View
              key={override.id}
              testID={`day-off-${override.startDate}`}
              className="min-h-14 flex-row items-center gap-3 border-b border-line py-2 pr-2 pl-4"
            >
              <View className="flex-1">
                <Text numberOfLines={1} className="text-base font-bold text-ink">
                  {override.name || describe(override)}
                </Text>
                <Text className="text-xs text-ink-soft">
                  {dayLabel(override.startDate, i18n.language)}
                  {override.endDate !== override.startDate &&
                    ` 〜 ${dayLabel(override.endDate, i18n.language)}`}
                  {override.name && ` · ${describe(override)}`}
                </Text>
              </View>
              <IconButton
                testID={`day-off-remove-${override.startDate}`}
                label={t("overrides.remove", { name: override.name || describe(override) })}
                icon={<Trash2 size={18} color={colors["ink-soft"]} />}
                disabled={remove.isPending}
                onPress={() => remove.mutate(override.id)}
              />
            </View>
          ))}
        </Section>
      )}
      <AddDays term={term} />
    </Page>
  );
}

function AddDays({ term }: { term: school.Term }) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const { date: today } = useAccountNow(60_000);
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
      const { kind, startDate, endDate, name, follows, pattern } = value;
      try {
        const answer = await asAccount(() =>
          timetableClient().createDayOverride({
            termId: term.id,
            startDate,
            endDate,
            kind,
            name: name.trim(),
            followsWeekday:
              kind === school.DayOverrideKind.CLASS_DAY ? follows : school.Weekday.UNSPECIFIED,
            weekPattern:
              kind === school.DayOverrideKind.WEEK_PATTERN
                ? pattern
                : school.WeekPattern.UNSPECIFIED,
          }),
        );
        if (!answer) return;
        refreshSchool(queryClient, "timetable");
        // The kind and the day stay for the next one.
        formApi.reset({ ...value, name: "", endDate: "" }, { keepDefaultValues: true });
      } catch (error) {
        showRefusal(
          formApi,
          error,
          { DATE_OUTSIDE_TERM: "startDate", DATE_RANGE_INVALID: "endDate" },
          NS,
        );
      }
    },
  });
  const { kind, startDate, follows, pattern } = useStore(form.store, (state) => state.values);
  return (
    <Card className="gap-3 p-4">
      <Text className="text-lg font-black text-ink">{t("overrides.add")}</Text>
      <View className="-mx-4">
        <SelectField
          testID="day-off-kind"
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
        {kind === school.DayOverrideKind.CLASS_DAY && (
          <SelectField
            testID="day-off-follows"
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
      </View>
      {kind === school.DayOverrideKind.WEEK_PATTERN && (
        <Field label={t("overrides.weekPattern")}>
          <ChoiceChips
            testID="day-off-pattern"
            label={t("overrides.weekPattern")}
            value={pattern}
            onChange={(next) => form.setFieldValue("pattern", next)}
            options={[
              { value: school.WeekPattern.A, label: t("timetable.weekA") },
              { value: school.WeekPattern.B, label: t("timetable.weekB") },
            ]}
          />
        </Field>
      )}
      <form.AppField name="startDate" validators={{ onChange: schoolDateRule() }}>
        {(field) => (
          <field.Field label={t("overrides.from")} namespace={NS}>
            {(day: string, change, wrong) => (
              <DayInput
                testID="day-off-from"
                label={t("overrides.from")}
                value={day}
                onChange={change}
                wrong={wrong}
                min={term.startDate}
                max={term.endDate}
              />
            )}
          </field.Field>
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
          <field.Field label={t("overrides.to")} namespace={NS}>
            {(day: string, change, wrong) => (
              <DayInput
                testID="day-off-to"
                label={t("overrides.to")}
                value={day}
                onChange={change}
                wrong={wrong}
                min={startDate || term.startDate}
                max={term.endDate}
                optional
              />
            )}
          </field.Field>
        )}
      </form.AppField>
      <form.AppField name="name" validators={{ onChange: schoolLineRule }}>
        {(field) => (
          <field.TextField
            namespace={NS}
            testID="day-off-name"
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
      <form.AppForm>
        <form.SubmitButton testID="day-off-add" block>
          {t("overrides.addAction")}
        </form.SubmitButton>
      </form.AppForm>
    </Card>
  );
}
