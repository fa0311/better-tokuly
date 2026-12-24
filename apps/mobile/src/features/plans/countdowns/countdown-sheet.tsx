import { useStore } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, plans } from "@tokuly/api";
import {
  addDays,
  COUNTDOWN_PRESETS,
  countdownDayPast,
  formatDay,
  planKeys,
  todayYmd,
} from "@tokuly/core/plans";
import {
  COUNTDOWN_FIELD_OF_REASON,
  COUNTDOWN_TITLE_MAX,
  countdownTitleRule,
} from "@tokuly/core/plans/rules";
import { profileKeys } from "@tokuly/core/profile";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { showRefusal, useAppForm } from "#/components/form";
import { SwitchRow } from "#/components/form-rows";
import { Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { FriendPicker } from "#/features/friends/friend-picker";
import { sticker, useTheme } from "#/lib/theme";
import { asCountdownViewer } from "../actions";
import { usePlanZone } from "../data";
import { PLAN_EMOJI } from "../plan-form";
import { DaySheet } from "../when-sheets";

const SHARING = [
  { value: plans.CountdownSharing.PRIVATE, key: "private" },
  { value: plans.CountdownSharing.CHOSEN, key: "chosen" },
  { value: plans.CountdownSharing.PROFILE, key: "profile" },
] as const;

/** Every emoji offered in one tap: the presets' first, then the plans'. */
const EMOJI = [...new Set([...COUNTDOWN_PRESETS.map((preset) => preset.emoji), ...PLAN_EMOJI])];

/**
 * Makes a countdown, or changes `countdown`: what, which day, every year or
 * once, and who sees it (nobody, chosen friends, or the profile). Mounted
 * while open: the fields start from the countdown as it is now.
 */
export function CountdownSheet({
  countdown,
  initialDate,
  onClose,
  onSaved,
}: {
  countdown?: plans.Countdown;
  /** The day a new countdown starts with (a day tapped in the calendar). */
  initialDate?: string;
  onClose(): void;
  onSaved?(countdown: plans.Countdown): void;
}) {
  const { t, i18n } = useTranslation(["plans", "mobile"]);
  const { colors } = useTheme();
  const zone = usePlanZone();
  const today = todayYmd(zone);
  const queryClient = useQueryClient();
  const [startsWith] = useState(() => ({
    title: countdown?.title ?? "",
    emoji: countdown?.emoji ?? "",
    date: countdown?.date ?? initialDate ?? "",
    yearly: countdown?.repeatsYearly ?? false,
    sharing: countdown?.sharing || plans.CountdownSharing.PRIVATE,
    sharedWith: countdown?.sharedWith ?? ([] as common.UserSummary[]),
  }));
  const [picking, setPicking] = useState<"date" | "friends" | null>(null);

  const save = useMutation({
    mutationFn: (value: typeof startsWith) => {
      const fields = {
        title: value.title.trim(),
        emoji: value.emoji,
        date: value.date,
        repeatsYearly: value.yearly,
        sharing: value.sharing,
        sharedWithIds:
          value.sharing === plans.CountdownSharing.CHOSEN
            ? value.sharedWith.map((user) => user.id)
            : [],
      };
      return asCountdownViewer(
        async (service): Promise<{ countdown?: plans.Countdown }> =>
          countdown
            ? service.updateCountdown({ countdownId: countdown.id, ...fields })
            : service.createCountdown(fields),
      );
    },
    onSuccess: (response) => {
      const saved = response?.countdown;
      if (!saved) return;
      queryClient.setQueryData(planKeys.countdown(saved.id), saved);
      void queryClient.invalidateQueries({ queryKey: planKeys.countdowns });
      void queryClient.invalidateQueries({ queryKey: planKeys.calendars });
      // Pinned countdowns are drawn on the profile.
      void queryClient.invalidateQueries({ queryKey: profileKeys.profiles });
      onClose();
      onSaved?.(saved);
    },
  });
  const form = useAppForm({
    defaultValues: startsWith,
    onSubmit: async ({ value, formApi }) => {
      try {
        await save.mutateAsync(value);
      } catch (error) {
        showRefusal(formApi, error, COUNTDOWN_FIELD_OF_REASON, "plans");
      }
    },
  });
  const { title, emoji, date, yearly, sharing, sharedWith } = useStore(
    form.store,
    (state) => state.values,
  );

  return (
    <Sheet visible onClose={onClose} dismissible={!save.isPending} testID="countdown-sheet">
      <FormScrollView contentContainerClassName="gap-4 px-2 pb-2">
        <Text className="text-lg font-black text-ink">
          {countdown ? t("plans:countdown.editTitle") : t("plans:countdown.newTitle")}
        </Text>
        {!countdown && (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerClassName="gap-1.5"
          >
            {COUNTDOWN_PRESETS.map((preset) => (
              <Pressable
                key={preset.key}
                testID={`countdown-preset-${preset.key}`}
                accessibilityRole="button"
                onPress={() => {
                  form.setFieldValue("emoji", preset.emoji);
                  // A title typed by hand stays; one from another preset is replaced.
                  const fromPreset = COUNTDOWN_PRESETS.some(
                    (other) => t(`plans:countdown.presets.${other.key}`) === title,
                  );
                  if (!title.trim() || fromPreset)
                    form.setFieldValue("title", t(`plans:countdown.presets.${preset.key}`));
                  if (preset.key === "birthday") form.setFieldValue("yearly", true);
                }}
                className="h-9 flex-row items-center gap-1 rounded-full border-2 border-line bg-surface px-3"
              >
                <Text>{preset.emoji}</Text>
                <Text className="text-sm font-bold text-ink">
                  {t(`plans:countdown.presets.${preset.key}`)}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}
        <View className="flex-row flex-wrap gap-2">
          {EMOJI.map((choice) => {
            const chosen = emoji === choice;
            return (
              <Pressable
                key={choice}
                accessibilityRole="radio"
                accessibilityLabel={choice}
                accessibilityState={{ selected: chosen }}
                onPress={() => form.setFieldValue("emoji", chosen ? "" : choice)}
                className={`size-11 items-center justify-center rounded-2xl ${chosen ? "bg-brand-soft" : "bg-surface-2"}`}
                style={chosen ? sticker(colors, "sm") : undefined}
              >
                <Text className="text-2xl leading-8">{choice}</Text>
              </Pressable>
            );
          })}
        </View>
        <form.AppField name="title" validators={{ onChange: countdownTitleRule }}>
          {(field) => (
            <field.TextField
              namespace="plans"
              testID="countdown-title"
              label={t("plans:countdown.form.title")}
              placeholder={t("plans:countdown.form.titlePlaceholder")}
              maxLength={COUNTDOWN_TITLE_MAX}
            />
          )}
        </form.AppField>
        <form.AppField
          name="date"
          validators={{
            onChangeListenTo: ["yearly"],
            onChange: ({ value, fieldApi }) => {
              if (!value) return "DATE_INVALID";
              return countdownDayPast(value, fieldApi.form.state.values.yearly, today)
                ? t("plans:countdown.form.past")
                : undefined;
            },
          }}
        >
          {(field) => (
            <field.Field live namespace="plans" label={t("plans:countdown.form.date")}>
              {(_: string, __, wrong) => (
                <Pressable
                  testID="countdown-date"
                  accessibilityRole="button"
                  onPress={() => setPicking("date")}
                  className={`min-h-12 justify-center rounded-2xl border-2 bg-surface px-4 ${wrong ? "border-danger" : "border-line"}`}
                >
                  <Text className={`text-base font-bold ${date ? "text-ink" : "text-ink-faint"}`}>
                    {date ? formatDay(date, i18n.language, today) : t("mobile:plans.choose")}
                  </Text>
                </Pressable>
              )}
            </field.Field>
          )}
        </form.AppField>
        <Section>
          <form.AppField name="yearly">
            {(field) => (
              <SwitchRow
                testID="countdown-yearly"
                label={t("plans:countdown.form.yearly")}
                hint={t("plans:countdown.form.yearlyHint")}
                value={yearly}
                onChange={(next) => field.handleChange(next)}
              />
            )}
          </form.AppField>
        </Section>
        <View className="gap-2">
          <Text className="px-1 text-sm font-bold text-ink-soft">
            {t("plans:countdown.form.sharing")}
          </Text>
          <View accessibilityRole="radiogroup" className="flex-row flex-wrap gap-2">
            {SHARING.map((choice) => {
              const selected = sharing === choice.value;
              return (
                <Pressable
                  key={choice.key}
                  testID={`countdown-sharing-${choice.key}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  onPress={() => {
                    form.setFieldValue("sharing", choice.value);
                    if (choice.value === plans.CountdownSharing.CHOSEN) setPicking("friends");
                  }}
                  className={`rounded-full px-3 py-2 ${selected ? "bg-brand" : "bg-surface-2"}`}
                >
                  <Text className={`text-sm font-black ${selected ? "text-on-brand" : "text-ink"}`}>
                    {choice.value === plans.CountdownSharing.CHOSEN && sharedWith.length > 0
                      ? t("plans:free.audience.chosenCount", { count: sharedWith.length })
                      : t(`plans:countdown.sharing.${choice.key}`)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {sharing === plans.CountdownSharing.PROFILE && (
            <Text className="px-1 text-xs text-ink-soft">
              {t("plans:countdown.form.profileHint")}
            </Text>
          )}
          {sharing === plans.CountdownSharing.CHOSEN && (
            <form.AppField
              name="sharedWith"
              validators={{
                onChange: ({ value }) => (value.length ? undefined : "SHARED_WITH_REQUIRED"),
              }}
            >
              {(field) => <field.Errors namespace="plans" />}
            </form.AppField>
          )}
        </View>
        <form.AppForm>
          <form.SubmitButton testID="countdown-save" size="lg" block>
            {countdown ? t("plans:plan.save") : t("plans:countdown.create")}
          </form.SubmitButton>
        </form.AppForm>
      </FormScrollView>
      <DaySheet
        visible={picking === "date"}
        title={t("plans:countdown.form.date")}
        value={date}
        today={today}
        // A yearly day may be long past (a birthday); a one-off one lies ahead.
        minDay={yearly ? "1900-01-01" : today}
        maxDay={addDays(today, 365 * 10)}
        zone={zone}
        confirmLabel={t("plans:picker.confirm")}
        // iOS reports every turn of the wheel; the picker closes on its own.
        onChange={(day) => form.setFieldValue("date", day)}
        onClose={() => setPicking(null)}
      />
      <FriendPicker
        testID="countdown-friend"
        visible={picking === "friends"}
        title={t("plans:countdown.form.chooseTitle")}
        initial={sharedWith}
        confirmLabel={t("plans:picker.confirm")}
        onConfirm={(users) => {
          form.setFieldValue("sharedWith", users);
          setPicking(null);
        }}
        onClose={() => setPicking(null)}
      />
    </Sheet>
  );
}
