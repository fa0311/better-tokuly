/**
 * Tokuly's design tokens ("sticker pop"), as data: rounded shapes outlined
 * in ink with a hard drop shadow, lavender paper, a purple brand with lime,
 * pink, sky and sun next to it. The web's stylesheet is generated from them
 * (`apps/web/src/tokens.css`), the phone's theme reads them
 * (`apps/mobile/src/lib/theme.ts`). Colours are `#rrggbb`; sizes are pixels.
 */
const light = {
  bg: "#f4f1ff",
  surface: "#ffffff",
  "surface-2": "#f0ecfb",
  "surface-3": "#e4def5",
  ink: "#17122b",
  "ink-soft": "#5d5778",
  // The faintest text (times, counts, hints): 4.5:1 on the page, cards and fields.
  "ink-faint": "#6a6384",
  line: "#ddd6ee",
  shadow: "#17122b",
  // Deep enough for white text on it (4.5:1).
  brand: "#7859f7",
  "brand-strong": "#5f3df0",
  "brand-soft": "#e9e3ff",
  "on-brand": "#ffffff",
  lime: "#c6f24e",
  pink: "#ff5c9d",
  sky: "#4fc3ff",
  sun: "#ffd23f",
  coral: "#ff7a59",
  mint: "#3ddc97",
  cobalt: "#2f63e0",
  danger: "#f0425f",
  success: "#1fb57a",
  live: "#ff2d55",
};

export type ColorName = keyof typeof light;
export type Colors = Record<ColorName, string>;

/** The dark theme: the surfaces, the ink and the brand change; the bright fills stay. */
const dark: Colors = {
  ...light,
  bg: "#0d0b14",
  surface: "#17132a",
  "surface-2": "#211c3a",
  "surface-3": "#2d274c",
  ink: "#f6f3ff",
  "ink-soft": "#b4adcf",
  "ink-faint": "#928cac",
  line: "#322b52",
  shadow: "#000000",
  brand: "#9a82ff",
  "brand-strong": "#b7a5ff",
  "brand-soft": "#2a2152",
  "on-brand": "#120c2b",
};

export const colors: { readonly light: Colors; readonly dark: Colors } = { light, dark };

/** The colours that are also words and bare icons on a surface. */
export const WORD_COLORS = [
  "brand",
  "lime",
  "pink",
  "sky",
  "sun",
  "coral",
  "mint",
  "cobalt",
  "danger",
  "success",
  "live",
] as const satisfies readonly ColorName[];
export type WordColor = (typeof WORD_COLORS)[number];

/**
 * The shade each of those colours has as a word or a bare icon, readable on every surface of its theme. What
 * `text-pink` is; `bg-pink` stays the fill. `wordShades` (`@tokuly/core/theme`) is the rule these follow.
 */
export type WordShades = Record<`word-${WordColor}`, string>;
/** A theme as it is drawn: its colours, and their shades as words. */
export type Palette = Colors & WordShades;

const WORDS: { light: WordShades; dark: WordShades } = {
  light: {
    "word-brand": "#664cd2",
    "word-lime": "#576a22",
    "word-pink": "#a63c66",
    "word-sky": "#2b698a",
    "word-sun": "#75611d",
    "word-coral": "#9e4c37",
    "word-mint": "#1f704d",
    "word-cobalt": "#2957c5",
    "word-danger": "#af3045",
    "word-success": "#14724d",
    "word-live": "#b5203c",
  },
  dark: {
    "word-brand": "#9a82ff",
    "word-lime": "#c6f24e",
    "word-pink": "#ff5c9d",
    "word-sky": "#4fc3ff",
    "word-sun": "#ffd23f",
    "word-coral": "#ff7a59",
    "word-mint": "#3ddc97",
    "word-cobalt": "#6b90e9",
    "word-danger": "#f3647c",
    "word-success": "#1fb57a",
    "word-live": "#ff5575",
  },
};

export const palettes: { readonly light: Palette; readonly dark: Palette } = {
  light: { ...light, ...WORDS.light },
  dark: { ...dark, ...WORDS.dark },
};

/** What lies over the page behind a dialog: the ink of the theme (light) or black (dark), see-through. */
export const overlay = {
  light: { color: light.ink, opacity: 0.45 },
  dark: { color: "#000000", opacity: 0.6 },
} as const;

/** Corner radii: a card, a control (buttons, fields). */
export const radius = { card: 24, control: 16 } as const;

/** How far the hard shadow of a sticker drops. */
export const popDepth = { sm: 2, md: 4, lg: 6 } as const;

/**
 * What stands on every fill that is the same in both themes, in both: the bright ones (lime, pink, sky, sun, coral,
 * mint), and the red and green of `danger`, `live` and `success`. White on them is too pale to read.
 */
export const inkOnBright = light.ink;
