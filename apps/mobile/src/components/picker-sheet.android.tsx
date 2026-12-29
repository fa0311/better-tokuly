import { DatePickerDialog, Host, type HostProps, TimePickerDialog } from "@expo/ui/jetpack-compose";
import { writes24Hours, zonedDate, zonedMoment, zonedTime } from "@tokuly/core/format";
import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Keyboard } from "react-native";
import { type ColorName, type Colors, useTheme } from "#/lib/theme";
import { type DayWheels, dayWheels } from "#/platform/day-wheels";
import type { PickerSheetProps } from "./picker-sheet";

/**
 * Android's pickers, in the colours everything else is drawn in: Material 3's calendar and clock
 * (Compose), and the platform's wheels where a day is years away (`modules/tokuly-day-wheels`), which
 * Material 3 has none of.
 * `picker-sheet.tsx` says what each prop is.
 */
export function PickerSheet({ visible, wheels, ...picker }: PickerSheetProps) {
  // The dialog gives the focus back to the field that had it, and the keyboard would come up with it.
  useEffect(() => {
    if (visible) Keyboard.dismiss();
  }, [visible]);
  if (!visible) return null;
  // A build from before the wheels has the calendar, which goes through the years as well.
  if (wheels && picker.mode === "date" && dayWheels)
    return <WheelsDialog {...picker} wheels={dayWheels} />;
  return <MaterialDialog {...picker} />;
}

type Picker = Omit<PickerSheetProps, "visible" | "wheels">;

/** The theme's token of each of Material's colour roles. */
const ROLES = {
  primary: "brand",
  onPrimary: "on-brand",
  primaryContainer: "brand-soft",
  onPrimaryContainer: "brand-strong",
  secondaryContainer: "brand-soft",
  onSecondaryContainer: "brand-strong",
  tertiaryContainer: "brand-soft",
  onTertiaryContainer: "brand-strong",
  surface: "surface",
  onSurface: "ink",
  onSurfaceVariant: "ink-soft",
  surfaceContainerHigh: "surface",
  surfaceContainerHighest: "surface-2",
  outline: "ink-faint",
  outlineVariant: "line",
  error: "danger",
} as const satisfies Record<string, ColorName>;

const materialRoles = (colors: Colors): HostProps["colorOverrides"] =>
  Object.fromEntries(Object.entries(ROLES).map(([role, token]) => [role, colors[token]]));

/** Noon of the day `at` falls on in `zone`, on the device's clock: Compose reads a bound's day there. */
function boundary(at: Date, zone: string): Date {
  const [year = 1970, month = 1, day = 1] = zonedTime(at.getTime(), zone)
    .date.split("-")
    .map(Number);
  return new Date(year, month - 1, day, 12);
}

/**
 * Compose works in days of UTC and hours of the device; `zone` may be neither, so a day goes in and
 * comes out as a day, a time as a time, and only the answer is a moment in `zone`.
 */
function MaterialDialog({
  value,
  zone,
  mode,
  minimumDate,
  maximumDate,
  onSelect,
  onClose,
}: Picker) {
  const { t, i18n } = useTranslation("common");
  const { colors, dark } = useTheme();
  const { date, minute } = zonedTime(
    Math.min(
      Math.max(value.getTime(), minimumDate?.getTime() ?? Number.NEGATIVE_INFINITY),
      maximumDate?.getTime() ?? Number.POSITIVE_INFINITY,
    ),
    zone,
  );
  const answer = (day: string, minutes: number) => {
    onSelect(new Date(zonedMoment(day, minutes, zone)));
    onClose();
  };
  const dialog = {
    confirmButtonLabel: t("actions.ok"),
    dismissButtonLabel: t("actions.cancel"),
    onDismissRequest: onClose,
  };
  return (
    <Host
      style={{ position: "absolute" }}
      colorScheme={dark ? "dark" : "light"}
      colorOverrides={materialRoles(colors)}
    >
      {mode === "date" ? (
        <DatePickerDialog
          {...dialog}
          initialDate={`${date}T00:00:00.000Z`}
          selectableDates={{
            start: minimumDate && boundary(minimumDate, zone),
            end: maximumDate && boundary(maximumDate, zone),
          }}
          onDateSelected={(picked) => answer(picked.toISOString().slice(0, 10), minute)}
        />
      ) : (
        <TimePickerDialog
          {...dialog}
          is24Hour={writes24Hours(i18n.language)}
          // Any day without a change of the clocks: only its hours are read.
          initialDate={new Date(2001, 0, 2, 0, minute).toISOString()}
          onDateSelected={(picked) => answer(date, picked.getHours() * 60 + picked.getMinutes())}
        />
      )}
    </Host>
  );
}

/** A day by the wheels: opened once, with what it was given then; it answers whoever is here when it closes. */
function WheelsDialog({
  value,
  zone,
  minimumDate,
  maximumDate,
  onSelect,
  onClose,
  wheels,
}: Picker & { wheels: DayWheels }) {
  const { t } = useTranslation("common");
  const { colors, dark } = useTheme();
  const told = useRef({ onSelect, onClose });
  told.current = { onSelect, onClose };
  const ask = useRef(async () => {
    const { date, minute } = zonedTime(value.getTime(), zone);
    const day = await wheels.ask({
      day: date,
      earliest: minimumDate && zonedDate(minimumDate.getTime(), zone),
      latest: maximumDate && zonedDate(maximumDate.getTime(), zone),
      confirm: t("actions.ok"),
      cancel: t("actions.cancel"),
      dark,
      surface: colors.surface,
      ink: colors.ink,
      brand: colors.brand,
    });
    return day === null ? null : new Date(zonedMoment(day, minute, zone));
  });
  useEffect(() => {
    let here = true;
    const answered = (day: Date | null) => {
      if (!here) return;
      if (day) told.current.onSelect(day);
      told.current.onClose();
    };
    ask.current().then(answered, () => answered(null));
    return () => {
      here = false;
      void wheels.dismiss();
    };
  }, [wheels]);
  return null;
}
