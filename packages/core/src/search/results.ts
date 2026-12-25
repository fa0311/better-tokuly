import type { search } from "@tokuly/api";
import { isKind, KINDS, type Kind } from "./kinds";

/** Results of one kind shown in its section of the "all" tab. */
export const SECTION_SIZE = 4;

export interface ResultSection {
  kind: Kind;
  /** The best of the kind, at most `SECTION_SIZE`. */
  hits: search.SearchHit[];
  /** How many there are in all; more than `hits` are in the kind's own tab. */
  count: number;
}

/** The "all" tab: the best of every kind, in the order the engine ranked each kind's best match. */
export function resultSections(
  hits: readonly search.SearchHit[],
  counts: ReadonlyMap<search.SearchKind, number>,
): {
  sections: ResultSection[];
  /** Kinds that match, but whose results rank below everything among `hits`. */
  elsewhere: Kind[];
} {
  const byKind = new Map<Kind, search.SearchHit[]>();
  for (const hit of hits)
    if (isKind(hit.kind)) byKind.set(hit.kind, [...(byKind.get(hit.kind) ?? []), hit]);
  return {
    sections: [...byKind].map(([kind, all]) => ({
      kind,
      hits: all.slice(0, SECTION_SIZE),
      count: Math.max(counts.get(kind) ?? 0, all.length),
    })),
    elsewhere: KINDS.filter((kind) => counts.has(kind) && !byKind.has(kind)),
  };
}

const onOneLine = (name: string) => name.trim().split(/\s+/).join(" ");

/**
 * A person among the results, titled with the name they have now (`name`, "" for nobody). The index
 * may still know an earlier one, which matched the words; then what matched is not marked.
 */
export function titledPerson<T extends Pick<search.SearchHit, "title" | "titleSegments">>(
  hit: T,
  name = "",
): Pick<search.SearchHit, "title" | "titleSegments"> {
  if (!name || onOneLine(name) === onOneLine(hit.title)) return hit;
  return { title: name, titleSegments: [] };
}
