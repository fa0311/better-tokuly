import type { common } from "@tokuly/api";
import i18n from "#/lib/i18n";

/** The parts of a person the identity components read. */
export type PersonLike = Partial<
  Pick<
    common.UserSummary,
    "id" | "handle" | "displayName" | "avatar" | "verified" | "bot" | "deleted"
  >
>;

/** The parts of a channel the identity components read. */
export type ChannelLike = Partial<
  Pick<common.ChannelSummary, "id" | "handle" | "name" | "icon" | "verified">
>;

/**
 * Who is shown: a person, a channel, or an author (the channel it acted as, else the person). The
 * components take one of the three.
 */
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
  bot: boolean;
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

/** Where a tap on the face or the name goes; none for a deleted account. */
export function profileHref(identity: Identity | undefined) {
  if (!identity || identity.deleted || !identity.handle) return undefined;
  return identity.kind === "channel"
    ? ({ pathname: "/c/[handle]", params: { handle: identity.handle } } as const)
    : ({ pathname: "/u/[handle]", params: { handle: identity.handle } } as const);
}

/**
 * The name as plain text, for where a component cannot go: a sentence (「〇〇さんがリノート」), an
 * accessibility label, an alert. A deleted account is named as one.
 */
export function nameOf(who: IdentityProps | undefined): string {
  const identity = who && identityOf(who);
  if (!identity) return "";
  if (identity.deleted) return i18n.t("common:identity.deleted");
  return identity.name;
}
