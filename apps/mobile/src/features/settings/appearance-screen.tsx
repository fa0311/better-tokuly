import { create, identity } from "@tokuly/api";
import {
  ACCENTS,
  type AccountColors,
  accentTokens,
  accountColors,
  isHexColor,
  overridesBrand,
  type ThemeName,
  themeColors,
  withoutBrand,
} from "@tokuly/core/theme";
import { router, useFocusEffect } from "expo-router";
import { Check, Palette } from "lucide-react-native";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { LoadFailed, Page, Row, Section, Skeleton } from "#/components/page";
import { webScreenHref } from "#/features/web/web-href";
import { sticker, useTheme } from "#/lib/theme";
import { useChangeSettings, useSettings } from "./data";
import { MAP_STYLES, mapStyleOf } from "./preferences";

const THEMES = ["system", "light", "dark"] as const;
type ThemeSetting = (typeof THEMES)[number];
type DistanceUnit = "km" | "mi";

/**
 * How Tokuly looks and feels, as on the web (`settings/appearance`): what is chosen here is the
 * account's, on every phone it is signed in on. The web's ドパガキ度, sound effects and video
 * autoplay are not offered: nothing in the app bounces, sounds or plays by itself, and a switch
 * that does nothing is worse than none.
 */
export function AppearanceScreen() {
  const { t } = useTranslation("settings");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const settings = useSettings();
  const change = useChangeSettings();
  const appearance = settings.data?.appearance;
  const save = (patch: Parameters<typeof change<"appearance">>[1]) => change("appearance", patch);

  // Back from the theme editor (a web screen), the colours are the ones made there.
  const { refetch } = settings;
  useFocusEffect(
    useCallback(() => {
      void refetch();
    }, [refetch]),
  );

  if (!appearance)
    return (
      <Page testID="appearance-screen">
        {settings.isLoadingError ? (
          <LoadFailed error={settings.error} retry={() => void settings.refetch()} />
        ) : (
          <>
            <Skeleton className="h-40 w-full rounded-3xl" />
            <Skeleton className="h-32 w-full rounded-3xl" />
            <Skeleton className="h-40 w-full rounded-3xl" />
          </>
        )}
      </Page>
    );

  const look = accountColors(appearance);
  const theme = THEMES.find((name) => name === appearance.theme) ?? "system";
  return (
    <Page testID="appearance-screen">
      <Section title={t("appearance.theme.title")}>
        <View className="gap-3 p-4">
          <ThemePicker value={theme} look={look} onChange={(next) => save({ theme: next })} />
          <Text className="text-sm text-ink-soft">{t(`appearance.theme.hints.${theme}`)}</Text>
        </View>
      </Section>

      <Section title={t("appearance.accent.title")} lead={t("appearance.accent.lead")}>
        <AccentPicker
          value={appearance.accentColor}
          overridden={overridesBrand(look.custom)}
          // The brand tokens follow the new accent, also where the theme editor had changed them;
          // what else was made there is the server's, not what this screen last read.
          onChange={(accentColor) =>
            save((now) => ({
              accentColor,
              customColors: create(
                identity.ThemeColorsSchema,
                withoutBrand(accountColors(now).custom) as Record<
                  ThemeName,
                  Record<string, string>
                >,
              ),
            }))
          }
        />
        <Row
          testID="appearance-theme-editor"
          icon={<Palette size={20} color={colors.ink} />}
          label={tm("appearance.themeEditor")}
          hint={tm("appearance.themeEditorHint")}
          onPress={() => router.push(webScreenHref("/settings/appearance/theme") as never)}
        />
      </Section>

      <Section title={t("appearance.map.title")}>
        <SelectField
          testID="appearance-map-style"
          label={t("appearance.map.style")}
          value={mapStyleOf(appearance.mapStyle)}
          onChange={(mapStyle) => save({ mapStyle })}
          options={MAP_STYLES.map((style) => ({
            value: style,
            label: t(`appearance.map.styles.${style}.label`),
            hint: t(`appearance.map.styles.${style}.hint`),
          }))}
        />
        <SelectField<DistanceUnit>
          testID="appearance-distance-unit"
          label={t("appearance.map.unit")}
          value={appearance.distanceUnit === "mi" ? "mi" : "km"}
          onChange={(distanceUnit) => save({ distanceUnit })}
          options={[
            { value: "km", label: t("appearance.map.units.km") },
            { value: "mi", label: t("appearance.map.units.mi") },
          ]}
        />
      </Section>

      <Section title={t("appearance.feel.title")}>
        <SwitchRow
          testID="appearance-haptics"
          label={t("appearance.feel.haptics.label")}
          hint={tm("appearance.hapticsHint")}
          value={appearance.haptics}
          onChange={(haptics) => save({ haptics })}
        />
      </Section>
    </Page>
  );
}

/** A tiny screen in one theme, in the account's colours: a card with two lines and a button. */
function Miniature({ look, theme }: { look: AccountColors; theme: ThemeName }) {
  const colors = themeColors(look, theme);
  return (
    <View className="flex-1 justify-end gap-1.5 p-2" style={{ backgroundColor: colors.bg }}>
      <View
        className="gap-1 rounded-lg p-1.5"
        style={[sticker(colors, "sm"), { backgroundColor: colors.surface }]}
      >
        <View className="h-1.5 w-3/4 rounded-full" style={{ backgroundColor: colors.ink }} />
        <View
          className="h-1.5 w-1/2 rounded-full"
          style={{ backgroundColor: colors["surface-3"] }}
        />
      </View>
      <View
        className="h-3.5 w-7 self-end rounded-full"
        style={[sticker(colors, "sm"), { backgroundColor: colors.brand }]}
      />
    </View>
  );
}

/** Following the device, always light or always dark, each shown in the account's colours. */
function ThemePicker({
  value,
  look,
  onChange,
}: {
  value: ThemeSetting;
  look: AccountColors;
  onChange(theme: ThemeSetting): void;
}) {
  const { t } = useTranslation("settings");
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={t("appearance.theme.title")}
      className="flex-row gap-2"
    >
      {THEMES.map((theme) => {
        const selected = theme === value;
        const label = t(`appearance.theme.options.${theme}`);
        return (
          <Pressable
            key={theme}
            testID={`appearance-theme-${theme}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={label}
            onPress={() => {
              if (!selected) onChange(theme);
            }}
            className={`flex-1 gap-2 rounded-2xl border-2 p-2 ${selected ? "border-ink bg-brand-soft" : "border-line active:bg-surface-2"}`}
          >
            <View className="aspect-[4/3] w-full flex-row overflow-hidden rounded-xl border-2 border-ink">
              {/* The device decides: half of each. */}
              {theme !== "dark" && <Miniature look={look} theme="light" />}
              {theme !== "light" && <Miniature look={look} theme="dark" />}
            </View>
            <View className="flex-row items-center gap-1 px-1">
              <Text numberOfLines={1} className="flex-1 text-sm font-black text-ink">
                {label}
              </Text>
              {selected && <Check size={16} color={colors.brand} />}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Swatches of the offered accent colours; a colour set elsewhere shows as an extra swatch. */
function AccentPicker({
  value,
  overridden,
  onChange,
}: {
  value: string;
  /** The theme editor's brand is on screen: no swatch is, and each one takes the brand back. */
  overridden: boolean;
  onChange(color: string): void;
}) {
  const { t } = useTranslation("settings");
  const current = value.toLowerCase();
  const offered: { id: string; color: string }[] = [...ACCENTS];
  if (isHexColor(current) && !offered.some((accent) => accent.color === current))
    offered.push({ id: "custom", color: current });
  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel={t("appearance.accent.title")}
      className="flex-row flex-wrap gap-3 border-b border-line p-4"
    >
      {offered.map((accent) => {
        const selected = !overridden && accent.color === current;
        const tokens = accentTokens(accent.color).light;
        return (
          <Pressable
            key={accent.id}
            testID={`appearance-accent-${accent.id}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={t(`appearance.accent.colors.${accent.id}`)}
            onPress={() => {
              if (!selected) onChange(accent.color);
            }}
            className="size-12 items-center justify-center rounded-full border-2 border-ink active:opacity-80"
            style={{ backgroundColor: tokens.brand }}
          >
            {selected && <Check size={22} strokeWidth={3} color={tokens.onBrand} />}
          </Pressable>
        );
      })}
    </View>
  );
}
