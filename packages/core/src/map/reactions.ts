import { type common, social } from "@tokuly/api";
import type { ClientSource } from "../query";
import { mapKeys } from "./keys";

/** A recap plays at most this many reactions; the rest are only counted. */
export const RECAP_LIMIT = 12;
/** The first plays this long after its words, and each next one this long after the one before. */
export const RECAP_AFTER_MS = 600;
export const RECAP_APART_MS = 450;

/** What flies over the map for a reaction (with a stamp, its picture among the glyphs), and what it is called in words. */
export function reactionLook(reaction: social.MapReaction): {
  glyphs: readonly string[];
  stamp?: common.StampRef;
  label: string;
} {
  switch (reaction.kind) {
    case social.MapReactionKind.EYES:
      return { glyphs: ["👀"], label: "👀" };
    case social.MapReactionKind.DRINKS:
      return { glyphs: ["🍻", "🥤", "🧋"], label: "🍻" };
    case social.MapReactionKind.EMOJI: {
      const emoji = reaction.emoji || "✨";
      return { glyphs: [emoji], label: emoji };
    }
    case social.MapReactionKind.STAMP:
      return { glyphs: ["✨"], stamp: reaction.stamp, label: reaction.stamp?.name || "🖼️" };
    default:
      return { glyphs: ["❤️", "💖", "💗", "💕"], label: "❤️" };
  }
}

/** How hard it was thrown, 1 to 5. */
export const reactionForce = (reaction: social.MapReaction): number =>
  Math.min(5, Math.max(1, reaction.intensity));

/**
 * What arrived while nobody looked, told once: what of it plays, and the words for all of it (a key
 * of `map:reactions` and what it is filled with). `null` when all of it was `played` already.
 */
export function reactionRecap(
  pending: readonly social.MapReaction[],
  played: ReadonlySet<string>,
  nameOf: (user: common.UserSummary | undefined) => string,
) {
  const fresh = pending.filter(({ id }) => !played.has(id));
  if (fresh.length === 0) return null;
  const senders = new Map(fresh.flatMap(({ from }) => (from ? ([[from.id, from]] as const) : [])));
  const [first] = senders.values();
  const others = senders.size - 1;
  const values = { name: nameOf(first), count: fresh.length };
  return {
    fresh,
    plays: fresh.slice(-RECAP_LIMIT),
    from: first,
    words:
      others > 0
        ? ({ key: "reactions.recapMany", values: { ...values, others } } as const)
        : ({ key: "reactions.recap", values } as const),
  };
}

/** The reactions one tap away; `key` is the word's, under `map:react`. */
export const QUICK_REACTIONS = [
  { key: "hearts", kind: social.MapReactionKind.HEARTS, glyph: "❤️" },
  { key: "eyes", kind: social.MapReactionKind.EYES, glyph: "👀" },
  { key: "drinks", kind: social.MapReactionKind.DRINKS, glyph: "🍻" },
] as const;

/** Who looked at the viewer's pin in the last day. */
export const mapViewsQuery = (client: ClientSource<typeof social.InteractionService>) => ({
  queryKey: mapKeys.mapViews,
  queryFn: () => client().getMapViews({}),
  staleTime: 60_000,
});
