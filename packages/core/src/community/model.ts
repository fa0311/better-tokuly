import { community } from "@tokuly/api";
import type { PersonRole } from "../identity";
import type { CategoryKey } from "./categories";

/**
 * Pure rules of the community screens: what a viewer may do (always read
 * from the server's `viewer` blocks, never from a copy of the permission
 * table), the addresses of community pages in the apps, and small helpers for
 * forms.
 */

const P = community.Permission;
const S = community.MembershipStatus;

export function isMember(c: Pick<community.Community, "viewer"> | undefined): boolean {
  return c?.viewer?.status === S.MEMBER;
}

/** Whether the server granted the caller a permission in this community. */
export function can(
  c: Pick<community.Community, "viewer"> | undefined,
  permission: community.Permission,
): boolean {
  return c?.viewer?.permissions.includes(permission) ?? false;
}

/** The permissions that open one of the staff pages. */
export const STAFF_PERMISSIONS = [
  P.MODERATE_CONTENT,
  P.MANAGE_MEMBERS,
  P.VIEW_MODERATION_LOG,
  P.MANAGE_SAFETY,
  P.MANAGE_CHANNELS,
  P.MANAGE_COMMUNITY,
] as const;

export function isStaff(c: Pick<community.Community, "viewer"> | undefined): boolean {
  return STAFF_PERMISSIONS.some((permission) => can(c, permission));
}

/**
 * Whether the account's site-wide roles let it read every community (the
 * server's rule: `admin` and `moderator` handle reports anywhere).
 */
export function isSiteModerator(roles: readonly string[] | undefined): boolean {
  return roles?.some((role) => role === "admin" || role === "moderator") ?? false;
}

/**
 * Whether the community's boards, events and members can be read by the
 * caller: anyone in a public community, its members, and site moderation.
 */
export function canRead(c: community.Community | undefined, roles?: readonly string[]): boolean {
  return !!c && (isFollowable(c) || isSiteModerator(roles));
}

/**
 * Whether what happens in the community arrives by itself: its topic is open to
 * anyone of a public community and to members, not to site moderation, whose
 * every look is one they ask for.
 */
export function isFollowable(c: community.Community | null | undefined): boolean {
  return !!c && (c.visibility === community.CommunityVisibility.PUBLIC || isMember(c));
}

/** The caller is timed out until this moment (epoch ms), or 0. */
export function timeoutUntilMs(
  viewer: Pick<community.CommunityViewer, "timeoutUntil"> | undefined,
  nowMs: number,
): number {
  const until = viewer?.timeoutUntil;
  if (!until) return 0;
  const ms = Number(until.seconds) * 1000;
  return ms > nowMs ? ms : 0;
}

// ───────────── Addresses ─────────────
//
// Communities live under `/g/<handle>` and invites under `/join/<code>`: the addresses the server
// publishes too (`tokuly_core::pages`). `/c/<handle>` is a video channel.

const segment = encodeURIComponent;

export const communityHref = (handle: string): string => `/g/${segment(handle)}`;
export const threadHref = (handle: string, threadId: string): string =>
  `${communityHref(handle)}/t/${segment(threadId)}`;
export const eventHref = (handle: string, eventId: string): string =>
  `${communityHref(handle)}/events/${segment(eventId)}`;
export const inviteHref = (code: string): string => `/join/${segment(code)}`;

/** The code inside whatever someone pasted: a bare code, or an invite link of either shape. */
export function inviteCodeOf(input: string): string {
  const text = input.trim();
  const match = /\/join\/([A-Za-z0-9]+)(?:[/?#].*)?$/.exec(text);
  return match?.[1] ?? text;
}

// ───────────── Categories and visibility ─────────────

const C = community.CommunityCategory;

/** The categories people choose from, in display order, with the emoji that stands for each. */
export const CATEGORIES: { value: community.CommunityCategory; key: CategoryKey; emoji: string }[] =
  [
    { value: C.SCHOOL, key: "school", emoji: "🏫" },
    { value: C.CLUB, key: "club", emoji: "🎽" },
    { value: C.GAME, key: "game", emoji: "🎮" },
    { value: C.OSHI, key: "oshi", emoji: "💖" },
    { value: C.LOCAL, key: "local", emoji: "🏘️" },
    { value: C.STUDY, key: "study", emoji: "📚" },
    { value: C.TECH, key: "tech", emoji: "💻" },
    { value: C.OTHER, key: "other", emoji: "✨" },
  ];

export function categoryOf(value: community.CommunityCategory) {
  return CATEGORIES.find((category) => category.value === value) ?? CATEGORIES[7]!;
}

const V = community.CommunityVisibility;
export const VISIBILITY_KEYS: Record<community.CommunityVisibility, string> = {
  [V.UNSPECIFIED]: "public",
  [V.PUBLIC]: "public",
  [V.RESTRICTED]: "restricted",
  [V.HIDDEN]: "hidden",
};

// ───────────── Roles ─────────────

const R = community.MemberRole;

export const ROLE_KEYS: Record<community.MemberRole, PersonRole> = {
  [R.UNSPECIFIED]: "member",
  [R.MEMBER]: "member",
  [R.MODERATOR]: "moderator",
  [R.ADMIN]: "admin",
  [R.OWNER]: "owner",
};

/**
 * The roles the caller could give a member, as far as a client can know
 * before asking: admins appoint and dismiss moderators, the owner also
 * admins, and nobody acts on a member of their own role or above. The
 * server decides; this only keeps impossible entries out of a menu.
 */
export function assignableRoles(
  viewerRole: community.MemberRole,
  targetRole: community.MemberRole,
): community.MemberRole[] {
  if (viewerRole <= targetRole) return [];
  const all =
    viewerRole === R.OWNER
      ? [R.MEMBER, R.MODERATOR, R.ADMIN]
      : viewerRole === R.ADMIN
        ? [R.MEMBER, R.MODERATOR]
        : [];
  return all.filter((role) => role !== targetRole);
}

// ───────────── Posts ─────────────

/** The name a pseudonym is shown by: "あおいペンギン #k3f9". */
export function pseudonymName(pseudonym: community.Pseudonym, language: string): string {
  const name = (language.startsWith("ja") ? pseudonym.name?.ja : pseudonym.name?.en) || "";
  const shown = name || pseudonym.name?.ja || pseudonym.name?.en || "";
  return pseudonym.tag ? `${shown} #${pseudonym.tag}` : shown;
}

/** A `#rrggbb` colour, or nothing when the value is anything else (it goes into a style). */
export function safeColor(color: string): string | undefined {
  return /^#[0-9a-fA-F]{6}$/.test(color) ? color : undefined;
}

/** A hot list repeats threads across pages while scores move: keep the first of each. */
export function uniqueById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    if (seen.has(item.id)) return false;
    seen.add(item.id);
    return true;
  });
}

/** Share of the votes an option holds, 0-100. */
export function votePercent(option: community.PollOption, poll: community.Poll): number {
  const total = poll.options.reduce((sum, each) => sum + each.voteCount, 0);
  return total > 0 ? Math.round((option.voteCount / total) * 100) : 0;
}

/** Tags as typed ("#a, b　c") → normalized, unique, at most `max`. */
export function parseTags(input: string, max: number): string[] {
  const tags = input
    .split(/[\s,、，]+/)
    .map((tag) => tag.replace(/^[#＃]+/, "").toLowerCase())
    .filter(Boolean);
  return [...new Set(tags)].slice(0, max);
}

/** Splits a body into plain text and the `@handle`s the server recognised as members. */
export function splitMentions(
  body: string,
  mentions: Pick<community.Mention, "handle">[],
): { text: string; handle?: string }[] {
  if (mentions.length === 0) return [{ text: body }];
  const known = new Set(mentions.map((mention) => mention.handle.toLowerCase()));
  const parts: { text: string; handle?: string }[] = [];
  let last = 0;
  for (const match of body.matchAll(/@([A-Za-z0-9_]+)/g)) {
    const handle = match[1] ?? "";
    if (!known.has(handle.toLowerCase())) continue;
    const start = match.index ?? 0;
    if (start > last) parts.push({ text: body.slice(last, start) });
    parts.push({ text: match[0], handle });
    last = start + match[0].length;
  }
  if (last < body.length) parts.push({ text: body.slice(last) });
  return parts;
}

// ───────────── Events ─────────────

export type EventPhase = "upcoming" | "running" | "over";

export function eventPhase(
  event: Pick<community.CalendarEvent, "startsAt" | "endsAt">,
  nowMs: number,
): EventPhase {
  const start = Number(event.startsAt?.seconds ?? 0n) * 1000;
  const end = Number(event.endsAt?.seconds ?? 0n) * 1000;
  if (nowMs < start) return "upcoming";
  return nowMs <= end ? "running" : "over";
}

/** Check-in opens an hour before the start and closes six hours after the end. */
export function checkInOpen(
  event: Pick<community.CalendarEvent, "startsAt" | "endsAt" | "cancelled">,
  nowMs: number,
): boolean {
  if (event.cancelled) return false;
  const start = Number(event.startsAt?.seconds ?? 0n) * 1000;
  const end = Number(event.endsAt?.seconds ?? 0n) * 1000;
  return nowMs >= start - 3_600_000 && nowMs <= end + 6 * 3_600_000;
}

/** Places left, or `undefined` when the event has no limit. */
export function placesLeft(event: Pick<community.CalendarEvent, "placesLeft">): number | undefined {
  return event.placesLeft;
}

/** The community handle inside a path the server published (`/g/<handle>/…`); empty when there is none. */
export function handleOfPath(published: string): string {
  const match = /^\/g\/([^/?#]+)/.exec(published.trim());
  return match?.[1] ? decodeURIComponent(match[1]) : "";
}

/** What is said once someone has answered an event, by what the server made of the answer. */
export function attendanceAnswer(status: community.AttendanceStatus | undefined) {
  switch (status) {
    case community.AttendanceStatus.WAITLISTED:
      return "event.toast.waitlisted";
    case community.AttendanceStatus.GOING:
      return "event.toast.going";
    case community.AttendanceStatus.INTERESTED:
      return "event.toast.interested";
    default:
      return "event.toast.notGoing";
  }
}
