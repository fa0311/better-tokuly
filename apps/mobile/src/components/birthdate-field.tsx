import { todayYmd, ymd } from "@tokuly/core/plans";
import { formatterLocale } from "@tokuly/i18n/language";
import { CalendarDays } from "lucide-react-native";
import { type Ref, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text } from "react-native";
import { PickerSheet } from "#/components/picker-sheet";
import type { Part } from "#/components/reveal";
import { Field } from "#/components/text-field";
import { useTheme } from "#/lib/theme";
import { deviceZone } from "#/platform/device";

const EARLIEST = new Date("1900-01-01T00:00:00Z");

/**
 * A birthday, `YYYY-MM-DD` (empty until one is chosen), on the wheels of the platform's date
 * picker. They open at today, which is no answer: confirmed without turning them, the field stays
 * empty (an account's birthday is given once). A day has no time zone, so the picker works on
 * UTC days.
 */
export function BirthdateField(given: {
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange(value: string): void;
  testID: string;
  frame?: Ref<Part>;
}) {
  const { label, hint, error, value, onChange, testID, frame } = given;
  const { t, i18n } = useTranslation(["auth", "common"]);
  const { colors } = useTheme();
  const [picking, setPicking] = useState(false);
  const today = todayYmd(deviceZone());
  const last = new Date(`${today}T00:00:00Z`);
  const chosen = value ? new Date(`${value}T00:00:00Z`) : null;
  const text = chosen
    ? chosen.toLocaleDateString(formatterLocale(i18n.language, Intl.DateTimeFormat), {
        dateStyle: "long",
        timeZone: "UTC",
      })
    : t("auth:signUp.birthdateChoose");
  return (
    <Field label={label} hint={hint} frame={frame} {...("error" in given && { error })}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text }}
        accessibilityHint={error}
        onPress={() => setPicking(true)}
        className={`min-h-12 flex-row items-center gap-3 rounded-control border-2 bg-surface px-4 active:bg-surface-2 ${error ? "border-danger" : "border-line"}`}
      >
        <Text className={`flex-1 text-base ${chosen ? "text-ink" : "text-ink-faint"}`}>{text}</Text>
        <CalendarDays size={18} color={colors["ink-soft"]} />
      </Pressable>
      <PickerSheet
        visible={picking}
        testID={testID}
        title={label}
        value={chosen ?? last}
        zone="UTC"
        mode="date"
        wheels
        minimumDate={EARLIEST}
        maximumDate={last}
        confirmLabel={t("common:actions.done")}
        onSelect={(date) => {
          const day = ymd(date, "UTC");
          if (value || day !== today) onChange(day);
        }}
        onClose={() => setPicking(false)}
      />
    </Field>
  );
}
