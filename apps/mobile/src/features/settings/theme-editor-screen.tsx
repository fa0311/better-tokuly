import type { identity } from "@tokuly/api";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import {
  accountColors,
  type ContrastProblem,
  contrastProblems,
  hasCustomColors,
  NO_CUSTOM_COLORS,
  type ThemeColors,
  type ThemeName,
  TOKEN_GROUPS,
} from "@tokuly/core/theme";
import { customColorsMessage, editColor } from "@tokuly/core/theme/edit";
import { themeFile } from "@tokuly/core/theme/file";
import type { ColorName } from "@tokuly/core/tokens";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { CircleCheck, Download, RotateCcw, TriangleAlert, Upload } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { LoadFailed, Page, Section, Skeleton } from "#/components/page";
import { Tabs } from "#/components/tabs";
import { toast } from "#/components/toast";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { accountThemes, INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { useChangeSettings, useSettings } from "./data";
import { LowContrast } from "./low-contrast";
import { ThemeColorSheet } from "./theme-color-sheet";
import { ThemeImportSheet } from "./theme-import-sheet";
import { ThemePreview } from "./theme-preview";

/**
 * Recolours the design tokens one by one (`@tokuly/core/theme`), per theme, as on the web: each
 * colour chosen shows in the whole app and is saved to the account at once. A readability check
 * warns about text below WCAG AA; a theme travels as a JSON file.
 */
export function ThemeEditorScreen() {
  const { t } = useTranslation("themeEditor");
  const settings = useSettings();
  const appearance = settings.data?.appearance;
  return (
    <Page testID="theme-editor-screen">
      <Text className="px-1 text-sm leading-relaxed text-ink-soft">{t("lead")}</Text>
      {appearance ? (
        <Editor appearance={appearance} />
      ) : settings.isLoadingError ? (
        <LoadFailed error={settings.error} retry={() => void settings.refetch()} />
      ) : (
        <Skeleton className="h-96 w-full rounded-3xl" />
      )}
    </Page>
  );
}

/** Hands the colours to the system's share sheet as a theme file, to save or to send on. */
async function shareTheme(custom: ThemeColors): Promise<void> {
  const file = new File(Paths.cache, "tokuly-theme.json");
  if (file.exists) file.delete();
  file.create();
  file.write(themeFile(custom));
  await Sharing.shareAsync(file.uri, { mimeType: "application/json", UTI: "public.json" });
}

function Editor({ appearance }: { appearance: identity.AppearanceSettings }) {
  const { t } = useTranslation("themeEditor");
  const { colors, dark } = useTheme();
  const changeSettings = useChangeSettings();
  // The theme the app shows now is the one edited first.
  const [editing, setEditing] = useState<ThemeName>(dark ? "dark" : "light");
  const [picking, setPicking] = useState<ColorName>();
  const [importing, setImporting] = useState(false);

  // The account's own are what is edited: the settings show a change before it is saved.
  const look = accountColors(appearance);
  const theme = accountThemes(look)[editing];
  const problems = contrastProblems(theme.colors);
  const change = (custom: ThemeColors) =>
    changeSettings("appearance", { customColors: customColorsMessage(custom) });

  const reset = async () => {
    const yes = await confirm({
      title: t("reset.title"),
      description: t("reset.description"),
      confirmLabel: t("reset.confirm"),
      danger: true,
    });
    if (!yes) return;
    change(NO_CUSTOM_COLORS);
    say(SETTINGS_ANSWERS, "themeEditor:reset.done");
  };

  return (
    <>
      <Tabs<ThemeName>
        testID="theme-editor-tabs"
        items={(["light", "dark"] as const).map((value) => ({
          value,
          label: t(`themes.${value}`),
        }))}
        value={editing}
        onChange={setEditing}
      />
      <ThemePreview theme={theme} />
      <ContrastReport problems={problems} />
      <View className="flex-row flex-wrap gap-2">
        <Button
          testID="theme-export"
          size="sm"
          variant="secondary"
          icon={<Download size={16} color={colors.ink} />}
          onPress={() =>
            void shareTheme(look.custom).catch((error: unknown) => {
              toast.error(errorMessage(error));
            })
          }
        >
          {t("actions.export")}
        </Button>
        <Button
          testID="theme-import"
          size="sm"
          variant="secondary"
          icon={<Upload size={16} color={colors.ink} />}
          onPress={() => setImporting(true)}
        >
          {t("actions.import")}
        </Button>
        <Button
          testID="theme-reset"
          size="sm"
          variant="ghost"
          icon={<RotateCcw size={16} color={colors.ink} />}
          disabled={!hasCustomColors(look.custom)}
          onPress={() => void reset()}
        >
          {t("actions.reset")}
        </Button>
      </View>

      {TOKEN_GROUPS.map(({ group, tokens }) => (
        <Section
          key={group}
          title={t(`groups.${group}`)}
          lead={group === "brand" ? t("brandHint") : undefined}
        >
          {tokens.map((name) => (
            <TokenRow
              key={name}
              name={name}
              color={theme.colors[name]}
              changed={look.custom[editing][name] !== undefined}
              lowContrast={problems.some(({ text, on }) => text === name || on === name)}
              onPress={() => setPicking(name)}
            />
          ))}
        </Section>
      ))}

      {picking && (
        <ThemeColorSheet
          key={`${editing}:${picking}`}
          look={look}
          editing={editing}
          name={picking}
          onChange={(color) => change(editColor(look, editing, picking, color))}
          onClose={() => setPicking(undefined)}
        />
      )}
      {importing && <ThemeImportSheet onImport={change} onClose={() => setImporting(false)} />}
    </>
  );
}

/** What the readability check found for the theme being edited; read out as it changes. */
function ContrastReport({ problems }: { problems: ContrastProblem[] }) {
  const { t } = useTranslation("themeEditor");
  const { colors } = useTheme();
  const name = (token: ColorName) => t(`tokens.${token}`);
  const wrong = problems.length > 0;
  const ink = wrong ? INK_ON_BRIGHT : colors.ink;
  return (
    <View
      testID="contrast-report"
      className={`gap-1.5 rounded-2xl border-2 px-4 py-3 ${wrong ? "border-ink bg-sun" : "border-line bg-surface"}`}
    >
      <View accessibilityLiveRegion="polite" className="flex-row items-center gap-2">
        {wrong ? (
          <TriangleAlert size={16} color={ink} />
        ) : (
          <CircleCheck size={16} color={colors.success} />
        )}
        <Text className="flex-1 text-sm font-black" style={{ color: ink }}>
          {wrong ? t("contrast.problems", { count: problems.length }) : t("contrast.ok")}
        </Text>
      </View>
      {problems.map((problem) => (
        <Text
          key={`${problem.text}/${problem.on}`}
          className="pl-6 text-xs leading-relaxed font-bold"
          style={{ color: ink }}
        >
          {t("contrast.problem", {
            text: name(problem.text),
            on: name(problem.on),
            ratio: problem.ratio.toFixed(2),
            min: problem.min,
          })}
        </Text>
      ))}
    </View>
  );
}

/** One token: its colour and code, whether it was changed; tapped, its colour is chosen. */
function TokenRow({
  name,
  color,
  changed,
  lowContrast,
  onPress,
}: {
  name: ColorName;
  color: string;
  changed: boolean;
  lowContrast: boolean;
  onPress(): void;
}) {
  const { t } = useTranslation("themeEditor");
  const label = t(`tokens.${name}`);
  return (
    <Pressable
      testID={`theme-token-${name}`}
      accessibilityRole="button"
      accessibilityLabel={[
        t("pick", { name: label }),
        color,
        changed && t("changed"),
        lowContrast && t("contrast.low"),
      ]
        .filter(Boolean)
        .join(" ")}
      onPress={onPress}
      className="min-h-14 flex-row items-center gap-3 border-b border-line px-4 py-3 active:bg-surface-2"
    >
      <View
        className="size-10 rounded-full border-2 border-ink"
        style={{ backgroundColor: color }}
      />
      <View className="flex-1">
        <Text className="text-base font-bold text-ink">{label}</Text>
        <View className="flex-row flex-wrap items-center gap-x-2">
          <Text className="font-mono text-xs text-ink-soft">--{name}</Text>
          {changed && <Text className="text-xs font-bold text-brand">{t("changed")}</Text>}
          {lowContrast && <LowContrast />}
        </View>
      </View>
      <Text className="font-mono text-sm text-ink-soft">{color}</Text>
    </Pressable>
  );
}
