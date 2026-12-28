import type { social } from "@tokuly/api";

/**
 * A person's own groups of people, managed on one page with the kinds as chips
 * (docs/develop/ui.md): the lists that decide who sees a thing (親しいともだち among them), the
 * lists whose notes one reads, and 親友, whom the server ranks. None is another, and each keeps
 * its meaning and its storage; only the page is one.
 */
export const GROUP_KINDS = ["circles", "noteLists", "bestFriends"] as const;

export type GroupKind = (typeof GROUP_KINDS)[number];

/** What each kind is called, wherever it is named. */
export const GROUP_LABELS = {
  circles: "circles:tile",
  noteLists: "notelists:tile",
  bestFriends: "audience:who.bestFriends.label",
} as const satisfies Record<GroupKind, string>;

/** `?kind=` of the page: which chip is chosen. Without it, or with another word, the address's own kind. */
export function groupKind(kind: unknown): GroupKind | undefined {
  return GROUP_KINDS.find((known) => known === kind);
}

/** One of the person's own lists in a field that chooses one: its emoji and its name. */
export const circleLabel = (circle: Pick<social.Circle, "emoji" | "name">): string =>
  `${circle.emoji} ${circle.name}`.trim();
