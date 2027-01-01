import type { ColorName } from "@tokuly/core/tokens";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { INK_ON_BRIGHT, sticker, type Theme } from "#/lib/theme";

const FILLS = [
  "lime",
  "pink",
  "sky",
  "sun",
  "coral",
  "mint",
  "success",
] as const satisfies ColorName[];

/**
 * A small screen drawn in the theme being edited, whichever theme the app shows: the tokens are set
 * on this view, so everything inside uses them. It holds every kind of thing the tokens colour, as
 * on the web: the page, cards on their levels, the three inks, the brand's button and its soft
 * fill, the bright fills and the states.
 */
export function ThemePreview({ theme }: { theme: Theme }) {
  const { t } = useTranslation("themeEditor");
  const { colors, variables } = theme;
  return (
    <View
      testID="theme-preview"
      accessible
      accessibilityRole="image"
      accessibilityLabel={t("preview.title")}
      style={variables}
    >
      <View className="gap-3 rounded-card bg-bg p-3" style={sticker(colors)}>
        <View className="rounded-2xl bg-surface p-3" style={sticker(colors)}>
          <View className="flex-row items-center gap-3">
            <View className="size-11 items-center justify-center rounded-full border-2 border-ink bg-sky">
              <Text className="text-lg" style={{ color: INK_ON_BRIGHT }}>
                🐣
              </Text>
            </View>
            <View className="flex-1">
              <View className="flex-row items-center gap-1.5">
                <Text numberOfLines={1} className="shrink font-black text-ink">
                  {t("preview.name")}
                </Text>
                <View className="rounded-full bg-live px-1.5">
                  <Text className="text-[10px] font-black text-[#17122b]">{t("preview.live")}</Text>
                </View>
              </View>
              <Text numberOfLines={1} className="text-sm text-ink-soft">
                {t("preview.body")}
              </Text>
              <Text numberOfLines={1} className="text-xs text-ink-faint">
                {t("preview.hint")}
              </Text>
            </View>
          </View>
          <View className="mt-3 flex-row gap-2 border-t-2 border-line pt-3">
            <View
              className="h-8 flex-1 items-center justify-center rounded-full bg-brand"
              style={sticker(colors, "sm")}
            >
              <Text numberOfLines={1} className="text-sm font-bold text-on-brand">
                {t("preview.primary")}
              </Text>
            </View>
            <View
              className="h-8 items-center justify-center rounded-full bg-surface-2 px-3"
              style={sticker(colors, "sm")}
            >
              <Text numberOfLines={1} className="text-sm font-bold text-ink">
                {t("preview.secondary")}
              </Text>
            </View>
          </View>
        </View>
        <View className="flex-row items-center gap-2 rounded-2xl bg-surface-3 p-2">
          <View className="rounded-full bg-brand-soft px-2.5 py-1">
            <Text className="text-xs font-black text-brand">{t("preview.chip")}</Text>
          </View>
          <Text numberOfLines={1} className="flex-1 text-xs font-bold text-danger">
            {t("preview.danger")}
          </Text>
          <View className="flex-row gap-1">
            {FILLS.map((fill) => (
              <View
                key={fill}
                className="size-3.5 rounded-full border border-ink"
                style={{ backgroundColor: colors[fill] }}
              />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}
