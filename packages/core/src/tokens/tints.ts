/**
 * The bright fills, and the colours of words, as Tailwind classes, the same names in both apps. Tailwind collects the class
 * names each app writes, and this file's: `apps/web/src/styles.css`, `apps/mobile/tailwind.config.js`.
 */

/** A bright fill for an icon bubble, with ink on it (`@tokuly/core/tokens`). */
export type Tint = "lime" | "pink" | "sky" | "sun" | "coral" | "mint";

export const TINT_CLASS: Record<Tint | "brand", string> = {
  brand: "bg-brand",
  lime: "bg-lime",
  pink: "bg-pink",
  sky: "bg-sky",
  sun: "bg-sun",
  coral: "bg-coral",
  mint: "bg-mint",
};

/** What a small icon may stand on: a bright fill, the brand, live's red, or a quiet grey. */
export type Fill = Tint | "brand" | "live" | "quiet";

export const FILL_CLASS: Record<Fill, string> = {
  ...TINT_CLASS,
  live: "bg-live",
  quiet: "bg-surface-3",
};

/** The colour of an icon on each fill, as a token of the theme, or the ink that is dark in both. */
export const ON_FILL: Record<Fill, "ink-on-bright" | "on-brand" | "ink"> = {
  brand: "on-brand",
  lime: "ink-on-bright",
  pink: "ink-on-bright",
  sky: "ink-on-bright",
  sun: "ink-on-bright",
  coral: "ink-on-bright",
  mint: "ink-on-bright",
  live: "ink-on-bright",
  quiet: "ink",
};

/** The colours a word is said in, as Tailwind classes. */
export const TEXT_CLASS = {
  brand: "text-brand",
  soft: "text-ink-soft",
  success: "text-success",
  danger: "text-danger",
} as const;
