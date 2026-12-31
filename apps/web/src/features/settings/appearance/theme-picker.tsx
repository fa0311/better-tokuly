import { type AccountColors, type ThemeName, themeColors } from "@tokuly/core/theme";
import { Check } from "lucide-react";
import type { CSSProperties } from "react";
import { Choice, ChoiceGroup } from "#/components/ui/choice-chips";
import { FitText } from "#/components/ui/fit-text";
import type { ThemeSetting } from "#/lib/appearance";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";

/**
 * The colours a miniature of a theme draws with, as the account sees that
 * theme. The live tokens only ever hold the active theme, so the miniature
 * overrides the same variables with the other theme's colours.
 */
function miniatureColors(look: AccountColors, theme: ThemeName): CSSProperties {
  const colors = themeColors(look, theme);
  return Object.fromEntries(
    (["bg", "surface", "surface-3", "ink", "shadow", "brand"] as const).map((name) => [
      `--${name}`,
      colors[name],
    ]),
  ) as CSSProperties;
}

/** A tiny screen in one theme: a card with two lines and a button. */
function Miniature({
  look,
  theme,
  className,
}: {
  look: AccountColors;
  theme: ThemeName;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      data-testid={`miniature-${theme}`}
      style={miniatureColors(look, theme)}
      className={cn("absolute inset-0 flex flex-col justify-end gap-1.5 bg-bg p-2.5", className)}
    >
      <span className="sticker-sm flex flex-col gap-1 rounded-lg bg-surface p-1.5">
        <span className="h-1.5 w-3/4 rounded-full bg-ink" />
        <span className="h-1.5 w-1/2 rounded-full bg-surface-3" />
      </span>
      <span className="sticker-sm h-3.5 w-10 self-end rounded-full bg-brand" />
    </span>
  );
}

const THEMES: ThemeSetting[] = ["system", "light", "dark"];

/** Chooses between following the device, always light and always dark, each shown in the account's colours. */
export function ThemePicker({
  value,
  look,
  onChange,
}: {
  value: ThemeSetting;
  look: AccountColors;
  onChange(theme: ThemeSetting): void;
}) {
  const { t } = useTranslation("settings");
  return (
    <ChoiceGroup
      label={t("appearance.theme.title")}
      value={value}
      onChange={onChange}
      className="grid grid-cols-3 gap-3"
    >
      {THEMES.map((theme) => {
        const selected = theme === value;
        return (
          // Drawn by hand: a choice that shows what it looks like.
          <Choice
            key={theme}
            value={theme}
            className={cn(
              "pressable flex flex-col gap-2 rounded-2xl border-[2.5px] p-2 text-left",
              selected
                ? "border-ink bg-brand-soft shadow-pop-sm"
                : "border-line hover:border-ink-faint",
            )}
          >
            <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-xl border-2 border-ink">
              {theme === "system" ? (
                <>
                  <Miniature look={look} theme="light" />
                  {/* The device decides: half of each. */}
                  <Miniature
                    look={look}
                    theme="dark"
                    className="[clip-path:polygon(100%_0,100%_100%,0_100%)]"
                  />
                </>
              ) : (
                <Miniature look={look} theme={theme} />
              )}
            </span>
            <span className="flex items-center gap-1 px-1 text-sm font-black">
              <FitText as="span" smallest={9} className="flex-1">
                {t(`appearance.theme.options.${theme}`)}
              </FitText>
              {/* Its place is kept: the word has the same size chosen or not. */}
              <Check className={cn("size-4 shrink-0 text-brand", !selected && "invisible")} />
            </span>
          </Choice>
        );
      })}
    </ChoiceGroup>
  );
}
