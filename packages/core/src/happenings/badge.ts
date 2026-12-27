import type { Happening } from "./model";

/** The colours a badge can have: tokens both clients have. */
export type BadgeTone = "danger" | "mint" | "lime" | "pink" | "sun" | "sky" | "coral" | "surface";

/** How a small badge says what it stands for. */
export interface BadgeLook {
  tone: BadgeTone;
  /**
   * `round`: it goes on by itself (a stream, a call, a plan) or is news. `card`: somebody made it,
   * and it can be opened and looked at.
   */
  shape: "round" | "card";
  glyph: string;
  /** Fills a card, with the glyph small on its corner. */
  picture?: string;
}

const POST_TONES: Partial<Record<string, BadgeTone>> = {
  note: "sun",
  video: "sky",
  short: "sky",
  moment: "coral",
  vlog: "coral",
  story: "pink",
};

/**
 * What a badge looks like, the same in both clients: its shape and its colour tell the kinds apart
 * where a glyph is too small to, and never one of the two alone. No two kinds share both the shape
 * and the glyph, for who does not see the colours. A bubble without a picture has the same glyph.
 */
export function badgeLook({ kind, post, emoji, picture }: Happening): BadgeLook {
  if (kind === "live") return { tone: "danger", shape: "round", glyph: "📡" };
  if (kind === "together" || kind === "room") return { tone: "mint", shape: "round", glyph: emoji };
  if (kind === "plan") return { tone: "lime", shape: "round", glyph: emoji };
  if (kind === "music") return { tone: "sky", shape: "round", glyph: emoji };
  if (kind === "other") return { tone: "surface", shape: "round", glyph: emoji };
  if (kind === "drop") return { tone: "lime", shape: "card", glyph: emoji };
  const tone = kind === "story" ? "pink" : (POST_TONES[post?.kind ?? ""] ?? "sun");
  return { tone, shape: "card", glyph: emoji, picture };
}
