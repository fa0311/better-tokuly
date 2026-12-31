import { buildMapStyle } from "@tokuly/core/map";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { usePreferredMapStyle } from "#/features/settings/preferences";
import { TILE_CONFIG } from "#/lib/config";
import { useTheme } from "#/lib/theme";

/** Of the look the app has now: a list with several places in it does not build it for each. */
let built: { look: string; style: string } | undefined;

/**
 * The basemap for MapLibre Native: the same as the web's, without the globe
 * and the sky (GL JS only). It is long (150 KB as JSON), so it is built and
 * serialized once per style, theme and language, not on every render of a screen
 * that renders again with every pin and every answer that comes in.
 */
export function useMapStyle(): string {
  const { dark } = useTheme();
  const { i18n } = useTranslation();
  const preferred = usePreferredMapStyle();
  return useMemo(() => {
    const look = `${preferred} ${dark} ${i18n.language}`;
    if (built?.look === look) return built.style;
    const {
      sky: _sky,
      projection: _projection,
      ...style
    } = buildMapStyle(preferred, dark, i18n.language, TILE_CONFIG);
    built = { look, style: JSON.stringify(style) };
    return built.style;
  }, [preferred, dark, i18n.language]);
}
