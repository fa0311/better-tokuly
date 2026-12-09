import type { common } from "@tokuly/api";

/**
 * Who a name, a face or a row shows: a person, a channel, or an author (the channel it acted as,
 * else the person). Every app's identity components draw from `identityOf`, so the verified and
 * bot marks, the deleted look and where the name leads are decided once.
 */

/** The parts of a person the identity components read; a full `UserSummary` fits. */
export type PersonLike = Partial<
  Pick<
    common.UserSummary,
    "id" | "handle" | "displayName" | "avatar" | "verified" | "bot" | "deleted"
  >
>;

/** The parts of a channel the identity components read; a full `ChannelSummary` fits. */
export type ChannelLike = Partial<
  Pick<common.ChannelSummary, "id" | "handle" | "name" | "icon" | "verified">
>;

/** Who is shown: the components take one of the three. */
export interface IdentityProps {
  user?: PersonLike | null;
  channel?: ChannelLike | null;
  author?: { user?: PersonLike | null; channel?: ChannelLike | null } | null;
}

/** What every identity component draws from, whichever of the three it was given. */
export interface Identity {
  kind: "user" | "channel";
  id: string;
  handle: string;
  /** The name as written, with its `:shortcode:`s; empty for a deleted account. */
  name: string;
  image?: common.Image;
  verified: boolean;
  /** A bot account (only people are bots). */
  bot: boolean;
  /** A deleted account: no name, no picture, no page. */
  deleted: boolean;
}

export function identityOf({ user, channel, author }: IdentityProps): Identity | undefined {
  const asChannel = channel ?? author?.channel;
  if (asChannel?.handle || asChannel?.name)
    return {
      kind: "channel",
      id: asChannel.id ?? asChannel.handle ?? "",
      handle: asChannel.handle ?? "",
      name: asChannel.name || asChannel.handle || "",
      image: asChannel.icon,
      verified: Boolean(asChannel.verified),
      bot: false,
      deleted: false,
    };
  const person = user ?? author?.user;
  if (!person) return undefined;
  const deleted = Boolean(person.deleted);
  return {
    kind: "user",
    id: person.id ?? person.handle ?? "",
    handle: person.handle ?? "",
    name: deleted ? "" : person.displayName || person.handle || "",
    image: deleted ? undefined : person.avatar,
    verified: !deleted && Boolean(person.verified),
    bot: !deleted && Boolean(person.bot),
    deleted,
  };
}

/** Whether two authors are the same public identity: the same channel, or the same person as themselves. */
export function sameAuthor(a: IdentityProps["author"], b: IdentityProps["author"]): boolean {
  const left = a ? identityOf({ author: a }) : undefined;
  const right = b ? identityOf({ author: b }) : undefined;
  return Boolean(left && right && left.kind === right.kind && left.id === right.id);
}

/**
 * Which of `count` fallback colours a face without a picture takes: picked from the ID, so a
 * person keeps theirs on every screen of every app.
 */
export function faceTint(seed: string, count: number): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return hash % count;
}

/**
 * The picture for a face drawn `pixels` wide on a screen of `density`: the smallest stored
 * variant that still covers it, else the original. As the server gave it (a path or a URL).
 */
export function faceUrl(
  image: common.Image | undefined,
  pixels: number,
  density: number,
): string | undefined {
  if (!image) return undefined;
  const wanted = pixels * density;
  const fitting = image.variants.filter((v) => v.size >= wanted).sort((a, b) => a.size - b.size)[0];
  return fitting?.url || image.url || undefined;
}
