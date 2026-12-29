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

/** The colours a word is said in, as Tailwind classes. */
export const TEXT_CLASS = {
  brand: "text-brand",
  soft: "text-ink-soft",
  success: "text-success",
  danger: "text-danger",
} as const;
