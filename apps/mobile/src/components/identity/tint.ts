import { faceTint } from "@tokuly/core/identity";
import { type Colors, inkOnBright } from "@tokuly/core/tokens";

/** The colours of a face without a picture, picked from the ID so a person keeps theirs (as on the web). */
const TINTS = [
  { fill: "brand", ink: null },
  { fill: "lime", ink: inkOnBright },
  { fill: "pink", ink: inkOnBright },
  { fill: "sky", ink: inkOnBright },
  { fill: "sun", ink: inkOnBright },
  { fill: "coral", ink: inkOnBright },
  { fill: "mint", ink: inkOnBright },
] as const;

export function initialColors(id: string, colors: Colors): { fill: string; ink: string } {
  const tint = TINTS[faceTint(id, TINTS.length)] ?? TINTS[0];
  return { fill: colors[tint.fill], ink: tint.ink ?? colors["on-brand"] };
}

/** What a face without a picture says. */
export const initialOf = (name: string): string => Array.from(name || "?")[0]?.toUpperCase() ?? "?";

/** The corners of a face `size` wide: a rounded square. */
export const faceRadius = (size: number): number => Math.round(size * 0.27);
