import type { common } from "@tokuly/api";
import type { i18n as I18n } from "i18next";

export { type PersonRole, ROLE_TONE } from "./roles";

/**
 * Who a name, a face or a row shows: a person, a channel, or an author (the channel it acted as,
 * else the person). Every app's identity components draw from `identityOf`, so the verified and
 * bot marks, the deleted look and where the name leads are decided once.
 */

/** The parts of a person the identity components read; a full `UserSummary` fits. */
export type PersonLike = Partial<
  Pick<
    common.UserSummary,
    "id" | "handle" | "displayName" | "avatar" | "verified" | "bot" | "deleted" | "version"
  >
> & {
  /** Who somebody is in an anonymous group (`../chat/shown`), and no account. */
  persona?: PersonaLook;
};

/** What a persona is drawn as: an emoji on a colour. */
export interface PersonaLook {
  emoji: string;
  color: number;
}

/** The parts of a channel the identity components read; a full `ChannelSummary` fits. */
export type ChannelLike = Partial<
  Pick<common.ChannelSummary, "id" | "handle" | "name" | "icon" | "verified" | "version">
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
  /** Who somebody is in an anonymous group: this emoji on this colour, no handle and no page. */
  persona?: PersonaLook;
}

/** Which of what was given is shown: the channel, else the person. */
export function shownOf({
  user,
  channel,
  author,
}: IdentityProps):
  | { kind: "user"; summary: PersonLike }
  | { kind: "channel"; summary: ChannelLike }
  | undefined {
  const asChannel = channel ?? author?.channel;
  if (asChannel?.handle || asChannel?.name) return { kind: "channel", summary: asChannel };
  const person = user ?? author?.user;
  return person ? { kind: "user", summary: person } : undefined;
}

/**
 * What to draw of who was given, as given. What is on screen draws the newest copy known of them
 * instead: a screen asks `useIdentity` or `useNameOf` of its app's `components/identity`.
 */
export function identityOf(who: IdentityProps): Identity | undefined {
  const shown = shownOf(who);
  if (!shown) return undefined;
  if (shown.kind === "channel") {
    const asChannel = shown.summary;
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
  }
  const person = shown.summary;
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
    persona: deleted ? undefined : person.persona,
  };
}

/** The colours a persona can have, by `Persona.color`; the emoji on them needs no contrast. */
export const PERSONA_COLORS = [
  "#ffd6e0",
  "#ffc9a8",
  "#ffe08a",
  "#dff29a",
  "#b5ecc0",
  "#a5e8de",
  "#a8dcfa",
  "#b9c8ff",
  "#d5c1ff",
  "#f3bdf2",
  "#e3d5c4",
  "#cfd6e2",
] as const;

/** The colour behind a persona's emoji. */
export function personaColor(color: number): string {
  return PERSONA_COLORS[color] ?? PERSONA_COLORS[0];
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

/** Somebody's name as plain text, in the app's words for a deleted account; empty for nobody. */
export function nameText(i18n: I18n, identity: Identity | undefined): string {
  if (!identity) return "";
  return identity.deleted ? i18n.t("identity.deleted", { ns: "common" }) : identity.name;
}

/** `@handle` as plain text; empty for a deleted account or one without a handle. */
export const handleText = (identity: Identity | undefined): string =>
  identity && !identity.deleted && identity.handle ? `@${identity.handle}` : "";
