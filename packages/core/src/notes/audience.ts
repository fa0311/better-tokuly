import { common } from "@tokuly/api";

/** Who a note is shared with: a visibility, the circle of a CIRCLE note, the people of a direct note. */
export interface Audience {
  visibility: common.Visibility;
  circleId?: string;
  /** A direct note (PRIVATE naming people). */
  directUserIds?: string[];
  /** Chosen as a direct note, even before anyone is picked. */
  direct?: boolean;
}

export type AudienceKey =
  "public" | "followers" | "friends" | "closeFriends" | "circle" | "direct" | "private";

export interface AudienceOption {
  key: AudienceKey;
  value: common.Visibility;
  /** Widest first; a reply cannot pick a smaller rank than the note it answers. */
  rank: number;
}

/** Who a note can be shown to, widest first. */
export const AUDIENCE_OPTIONS: readonly AudienceOption[] = [
  { key: "public", value: common.Visibility.PUBLIC, rank: 0 },
  { key: "followers", value: common.Visibility.FOLLOWERS, rank: 1 },
  { key: "friends", value: common.Visibility.FRIENDS, rank: 2 },
  { key: "closeFriends", value: common.Visibility.CLOSE_FRIENDS, rank: 3 },
  { key: "circle", value: common.Visibility.CIRCLE, rank: 3 },
  { key: "direct", value: common.Visibility.PRIVATE, rank: 3 },
  { key: "private", value: common.Visibility.PRIVATE, rank: 4 },
];

/**
 * The audiences someone may choose: under 16 (`Me.publicPostingLimited`) a
 * note reaches followers at most, so "public" is not offered.
 */
export function audienceOptionsFor(publicPostingLimited: boolean): readonly AudienceOption[] {
  return publicPostingLimited
    ? AUDIENCE_OPTIONS.filter((candidate) => candidate.key !== "public")
    : AUDIENCE_OPTIONS;
}

/**
 * Whether a note may carry a place tag: under 18 (`Me.minor`) a note everyone sees carries none
 * (the server refuses it). Under 16 a public note is posted for followers, so it keeps the place.
 * `me` unknown yet counts as a minor.
 */
export function placeOffered(
  me: { minor: boolean; publicPostingLimited: boolean } | null | undefined,
  publicNote: boolean,
): boolean {
  return !publicNote || (me ? !me.minor || me.publicPostingLimited : false);
}

/**
 * Whether what is written goes into a channel, where every note is public and the audience chosen
 * does not apply: posted from the channel, or answering a note in one (the server keeps the reply there).
 */
export function postsIntoChannel(
  channelId: string | undefined,
  replyTo: { channel?: unknown } | undefined,
): boolean {
  return Boolean(channelId || replyTo?.channel);
}

function option(key: AudienceKey): AudienceOption {
  return AUDIENCE_OPTIONS.find((candidate) => candidate.key === key)!;
}

/** The option an audience is shown as. A value this app does not know reads as the narrowest, never as public. */
export function audienceOption(audience: Audience): AudienceOption {
  if (audience.visibility === common.Visibility.PRIVATE)
    return option(audience.direct || audience.directUserIds?.length ? "direct" : "private");
  return (
    AUDIENCE_OPTIONS.find((candidate) => candidate.value === audience.visibility) ??
    option("private")
  );
}

/** The audience a note has, as the viewer is told. */
export function noteAudience(note: {
  visibility: common.Visibility;
  circleId?: string;
  directRecipients?: { id: string }[];
}): Audience {
  return {
    visibility: note.visibility,
    circleId: note.circleId || undefined,
    directUserIds: note.directRecipients?.map((user) => user.id),
  };
}

/** Whether people the author did not choose see it: anyone, or whoever follows. */
export function isOpenAudience(option: AudienceOption): boolean {
  return option.key === "public" || option.key === "followers";
}

export function visibilityOption(visibility: common.Visibility): AudienceOption {
  return audienceOption({ visibility });
}

export function sameAudience(a: Audience, b: Audience): boolean {
  const people = (audience: Audience) => [...(audience.directUserIds ?? [])].sort().join(",");
  return (
    a.visibility === b.visibility &&
    (a.circleId ?? "") === (b.circleId ?? "") &&
    people(a) === people(b)
  );
}

/**
 * The audience a new note is shown as: the one wanted, except that a reply
 * is never wider than the note it answers — and a reply to close friends, a
 * circle or named people goes back directly.
 */
export function replyAudience(wanted: Audience, replyTo: Audience | undefined): AudienceOption {
  const chosen = audienceOption(wanted);
  if (!replyTo) return chosen;
  const ceiling = audienceOption(replyTo);
  if (ceiling.rank <= chosen.rank) return chosen;
  return ceiling.rank >= 3 ? option("direct") : ceiling;
}

/** What CreateNote / SaveDraft take for an audience. `undefined` leaves it to the account's default. */
export function audienceFields(audience: Audience | undefined): {
  visibility: common.Visibility;
  circleId: string;
  directUserIds: string[];
} {
  return {
    visibility: audience?.visibility ?? common.Visibility.UNSPECIFIED,
    circleId: audience?.circleId ?? "",
    directUserIds: audience?.directUserIds ?? [],
  };
}
