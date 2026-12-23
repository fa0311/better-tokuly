import { todayYmd } from "@tokuly/core/plans";
import { CalendarDays } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text } from "react-native";
import { PickerSheet } from "#/components/picker-sheet";
import { Field } from "#/components/text-field";
import { useTheme } from "#/lib/theme";
import { deviceZone } from "#/platform/device";

const EARLIEST = new Date("1900-01-01T00:00:00Z");

/**
 * A birthday, `YYYY-MM-DD` (empty until one is chosen), on the wheels of the platform's date
 * picker. They open at today: whoever confirms without choosing gives no age by accident. A day
 * has no time zone, so the picker works on UTC days.
 */
export function BirthdateField({
  label,
  hint,
  error,
  value,
  onChange,
  testID,
}: {
  label: string;
  hint?: string;
  error?: string;
  value: string;
  onChange(value: string): void;
  testID: string;
}) {
  const { t, i18n } = useTranslation(["auth", "common"]);
  const { colors } = useTheme();
  const [picking, setPicking] = useState(false);
  const last = new Date(`${todayYmd(deviceZone())}T00:00:00Z`);
  const chosen = value ? new Date(`${value}T00:00:00Z`) : null;
  const text = chosen
    ? chosen.toLocaleDateString(i18n.language, { dateStyle: "long", timeZone: "UTC" })
    : t("auth:signUp.birthdateChoose");
  return (
    <Field label={label} hint={hint} error={error}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text }}
        onPress={() => setPicking(true)}
        className={`min-h-12 flex-row items-center justify-between rounded-control border-2 bg-surface px-4 active:bg-surface-2 ${error ? "border-danger" : "border-line"}`}
      >
        <Text className={`text-base ${chosen ? "text-ink" : "text-ink-faint"}`}>{text}</Text>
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
        onSelect={(date) => onChange(date.toISOString().slice(0, 10))}
        onClose={() => setPicking(false)}
      />
    </Field>
  );
}
