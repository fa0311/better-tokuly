import { ymd } from "@tokuly/core/plans";
import { formatterLocale } from "@tokuly/i18n/language";
import { X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { IconButton } from "#/components/icon-button";
import { PickerSheet } from "#/components/picker-sheet";
import { useTheme } from "#/lib/theme";
import { NS, useAccountNow } from "./data";

/** A day has no time zone: the picker works on UTC days. */
const dateOf = (day: string) => new Date(`${day}T00:00:00Z`);

/**
 * A day (`YYYY-MM-DD`) on the platform's date picker, inside a form's `field.Field`. One that may
 * be left out (`optional`) can be taken out again.
 */
export function DayInput({
  label,
  value,
  onChange,
  wrong,
  min,
  max,
  optional,
  emptyLabel,
  testID,
}: {
  label: string;
  value: string;
  onChange(day: string): void;
  wrong?: boolean;
  min?: string;
  max?: string;
  optional?: boolean;
  /** What no day means, where "choose" does not say it. */
  emptyLabel?: string;
  testID: string;
}) {
  const { t, i18n } = useTranslation(NS);
  const { colors } = useTheme();
  const { date: today } = useAccountNow(60_000);
  const [picking, setPicking] = useState(false);
  const text = value
    ? dateOf(value).toLocaleDateString(formatterLocale(i18n.language, Intl.DateTimeFormat), {
        year: "numeric",
        month: "numeric",
        day: "numeric",
        weekday: "short",
        timeZone: "UTC",
      })
    : (emptyLabel ?? t("mobile:plans.choose"));
  return (
    <View
      className={`h-12 flex-row items-center rounded-control border-2 bg-surface ${wrong ? "border-danger" : "border-line"}`}
    >
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text }}
        onPress={() => setPicking(true)}
        className="h-full flex-1 justify-center px-3"
      >
        <Text numberOfLines={1} className={`text-base ${value ? "text-ink" : "text-ink-faint"}`}>
          {text}
        </Text>
      </Pressable>
      {optional && value !== "" && (
        <IconButton
          testID={`${testID}-clear`}
          label={`${t("common:actions.delete")} ${label}`}
          icon={<X size={18} color={colors["ink-soft"]} />}
          onPress={() => onChange("")}
        />
      )}
      <PickerSheet
        visible={picking}
        testID={testID}
        title={label}
        value={dateOf(value || (min && min > today ? min : today))}
        zone="UTC"
        mode="date"
        minimumDate={min ? dateOf(min) : undefined}
        maximumDate={max ? dateOf(max) : undefined}
        confirmLabel={t("common:actions.done")}
        onSelect={(date) => onChange(ymd(date, "UTC"))}
        onClose={() => setPicking(false)}
      />
    </View>
  );
}
