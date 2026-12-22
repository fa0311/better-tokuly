import type { live } from "@tokuly/api";

/**
 * The parts of live streaming only the web has that are plain arithmetic:
 * the CSS of a gift tier, where a clip may start, an overlay's alert text.
 * The rules every app shares (gifts, chat, polls, masked secrets) are
 * `@tokuly/core/live`. No React, no network.
 */

/** CSS for a tier's highlight: its flat colour, or the gradient of the top tier. */
export function tierStyle(tier: live.GiftTier | undefined): { background: string; color: string } {
  if (!tier) return { background: "var(--surface-3)", color: "var(--ink)" };
  const background =
    tier.gradientColors.length > 1
      ? `linear-gradient(100deg, ${tier.gradientColors.join(", ")})`
      : tier.backgroundColor;
  return { background, color: tier.textColor };
}

// ───────────────────────────── Overlay alerts ─────────────────────────────

/** Fills the placeholders of an alert text: `{name}`, `{coins}`, `{message}`, `{count}`. */
export function fillAlertTemplate(
  template: string,
  values: { name: string; coins: string; message: string; count: string },
): string {
  return template.replace(/\{(name|coins|message|count)\}/g, (_, key: keyof typeof values) => {
    return values[key];
  });
}
