import { type AccountColors, contrastProblems, type ThemeName } from "@tokuly/core/theme";
import { editColor, typedColor } from "@tokuly/core/theme/edit";
import type { ColorName } from "@tokuly/core/tokens";
import { RotateCcw } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import ColorPicker, {
  BrightnessSlider,
  HueSlider,
  SaturationSlider,
} from "reanimated-color-picker";
import { Button } from "#/components/button";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { TextField } from "#/components/text-field";
import { accountThemes, useTheme } from "#/lib/theme";
import { LowContrast } from "./low-contrast";
import { ThemePreview } from "./theme-preview";

/**
 * One token of the theme editor: its colour on three sliders and as a code to type, and the way
 * back to the theme's own. The preview follows the finger; the colour counts once it is lifted, or
 * once a typed code is whole.
 */
export function ThemeColorSheet({
  look,
  editing,
  name,
  onChange,
  onClose,
}: {
  look: AccountColors;
  editing: ThemeName;
  name: ColorName;
  /** The colour chosen; none for the theme's own. */
  onChange(color: string | undefined): void;
  onClose(): void;
}) {
  const { t } = useTranslation("themeEditor");
  const { colors } = useTheme();
  /** Under the finger, not chosen yet. */
  const [held, setHeld] = useState<string>();
  // What is being typed, until it leaves the field.
  const [typed, setTyped] = useState<string>();
  const shown = held ? { ...look, custom: editColor(look, editing, name, held) } : look;
  const theme = accountThemes(shown)[editing];
  const color = theme.colors[name];
  const label = t(`tokens.${name}`);
  const low = contrastProblems(theme.colors).some(({ text, on }) => text === name || on === name);
  const choose = (next: string | undefined) => {
    setHeld(undefined);
    onChange(next);
  };

  return (
    <Sheet
      visible
      onClose={() => {
        // A drag the system took away (a call, another app) ends without its last word.
        if (held) onChange(held);
        onClose();
      }}
      testID="theme-color-sheet"
    >
      <FormScrollView contentContainerClassName="gap-4 px-2 pb-2">
        <View className="flex-row items-center gap-3">
          <View
            testID="theme-color-shown"
            className="size-10 rounded-full border-2 border-ink"
            style={{ backgroundColor: color }}
          />
          <View className="flex-1">
            <Text accessibilityRole="header" className="text-lg font-black text-ink">
              {label}
            </Text>
            <View className="flex-row flex-wrap items-center gap-x-2">
              <Text className="font-mono text-xs text-ink-soft">--{name}</Text>
              {low && <LowContrast />}
            </View>
          </View>
        </View>
        <ThemePreview theme={theme} />
        <ColorPicker
          value={color}
          onChangeJS={({ hex }) => setHeld(typedColor(hex))}
          onCompleteJS={({ hex }) => {
            setTyped(undefined);
            choose(typedColor(hex));
          }}
          colorAnnouncementFormat="hex"
          sliderThickness={28}
          thumbSize={32}
          boundedThumb
          adaptSpectrum
        >
          <View className="gap-3">
            <Labelled label={t("picker.hue")}>
              <HueSlider accessibilityLabel={t("picker.hue")} style={{ borderRadius: 14 }} />
            </Labelled>
            <Labelled label={t("picker.saturation")}>
              <SaturationSlider
                accessibilityLabel={t("picker.saturation")}
                style={{ borderRadius: 14 }}
              />
            </Labelled>
            <Labelled label={t("picker.brightness")}>
              <BrightnessSlider
                accessibilityLabel={t("picker.brightness")}
                style={{ borderRadius: 14 }}
              />
            </Labelled>
          </View>
        </ColorPicker>
        <TextField
          testID="theme-color-hex"
          label={t("hex", { name: label })}
          // Whole, it counts at once: nothing is lost when the sheet closes.
          passing
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="off"
          spellCheck={false}
          maxLength={7}
          value={typed ?? color}
          onChangeText={(text) => {
            setTyped(text);
            const hex = typedColor(text);
            if (hex) choose(hex);
          }}
          onBlur={() => setTyped(undefined)}
        />
        <Button
          testID="theme-color-reset"
          variant="secondary"
          block
          icon={<RotateCcw size={18} color={colors.ink} />}
          disabled={shown.custom[editing][name] === undefined}
          onPress={() => {
            setTyped(undefined);
            choose(undefined);
          }}
        >
          {t("resetToken", { name: label })}
        </Button>
      </FormScrollView>
    </Sheet>
  );
}

function Labelled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View className="gap-1">
      {/* The slider says it itself. */}
      <Text
        accessibilityElementsHidden
        importantForAccessibility="no"
        className="px-1 text-sm font-bold text-ink-soft"
      >
        {label}
      </Text>
      {children}
    </View>
  );
}
