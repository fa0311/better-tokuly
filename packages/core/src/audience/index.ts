/**
 * Who a thing is shown to, as every screen asks it: `AudienceField` of the web and of the app. A
 * place says which of these it offers and by what value of its own; the order and the words
 * (the `audience` namespace) are the same everywhere (docs/develop/ui.md).
 */

/** Every choice there is, from the widest to the narrowest. */
export const AUDIENCES = [
  "public",
  "noFeed",
  "unlisted",
  "followers",
  "friendsOfFriends",
  "friends",
  "bestFriends",
  /** Always the list kept in ともだち. */
  "closeFriends",
  /** One of the person's own lists. */
  "circle",
  "group",
  "invited",
  /** The people named for this one thing. */
  "chosen",
  /** Whoever asked the question it answers. */
  "asker",
  "private",
] as const;

export type AudienceKey = (typeof AUDIENCES)[number];

/** The choices a place offers, each with the value the place knows it by. */
export type AudienceOffer<T> = Readonly<Partial<Record<AudienceKey, T>>>;

/** What a place offers, from the widest to the narrowest however it was written down. */
export function offeredAudiences<O extends AudienceOffer<unknown>>(
  offer: O,
): Extract<keyof O, AudienceKey>[] {
  return AUDIENCES.filter((key): key is Extract<keyof O, AudienceKey> => key in offer);
}

/**
 * The choice `value` is; the narrowest one offered for a value that is not offered, never a wider
 * one than what is stored.
 */
export function audienceOf<T>(offer: AudienceOffer<T>, value: T): AudienceKey {
  const offered = offeredAudiences(offer);
  return offered.find((key) => offer[key] === value) ?? offered.at(-1) ?? "private";
}

export * from "./offers";
