import { common, create, type identity } from "@tokuly/api";

/**
 * The プロフ帳 (`ProfileExtras`): who sees each part of it, its question cards while they are
 * edited, and what a visitor reads first. Saving is in `./save-extras`, the rules of its texts in
 * `./rules`.
 */

export type AudienceName = "PUBLIC" | "FOLLOWERS" | "FRIENDS" | "CLOSE_FRIENDS" | "PRIVATE";

/** The audiences of the social graph, widest first (a locked account's "public" is its followers). */
export const AUDIENCES: readonly AudienceName[] = [
  "PUBLIC",
  "FOLLOWERS",
  "FRIENDS",
  "CLOSE_FRIENDS",
  "PRIVATE",
];

/** The name of a stored audience; anything not offered here reads as the narrowest. */
export function audienceName(value: common.Visibility): AudienceName {
  const name = common.Visibility[value] as AudienceName | undefined;
  return name && AUDIENCES.includes(name) ? name : "PRIVATE";
}

/** What the profile book's choices offer, in order; `profileBook:` has a word for each. */
export const BLOOD_TYPES = ["UNSPECIFIED", "A", "B", "O", "AB"] as const;
export const PROFILE_STYLES = ["UNSPECIFIED", "POP", "PASTEL", "NEON", "MONO", "NIGHT"] as const;
export const TAG_CATEGORIES = [
  "MUSIC",
  "GAMES",
  "FOOD",
  "ANIME_MANGA",
  "SPORTS",
  "MOVIES_TV",
  "BOOKS",
  "FASHION",
  "OTHER",
] as const;

/** A part of the プロフ帳 with an audience of its own. */
export type ExtrasField = keyof Omit<identity.ProfileFieldVisibility, "$typeName" | "$unknown">;
export type ExtrasAudiences = Record<ExtrasField, common.Visibility>;

const { PUBLIC, PRIVATE } = common.Visibility;
const DEFAULT_AUDIENCES: ExtrasAudiences = {
  mbti: PUBLIC,
  bloodType: PUBLIC,
  pronouns: PUBLIC,
  zodiac: PRIVATE,
  oshi: PUBLIC,
  tags: PUBLIC,
  links: PUBLIC,
  longBio: PUBLIC,
  pinnedSong: PUBLIC,
};

/** Who sees each part, as the owner's own view says, or the defaults. */
export function audiencesOf(extras: identity.ProfileExtras | undefined): ExtrasAudiences {
  const stored = extras?.visibility;
  if (!stored) return DEFAULT_AUDIENCES;
  return Object.fromEntries(
    Object.entries(DEFAULT_AUDIENCES).map(([field, fallback]) => [
      field,
      stored[field as ExtrasField] || fallback,
    ]),
  ) as ExtrasAudiences;
}

/** A question card's audience as one value of a select: an audience name, or `circle:<id>`. */
export function cardAudienceValue(
  audience: Pick<common.AudienceRef, "visibility" | "circleId"> | undefined,
): string {
  return audience?.visibility === common.Visibility.CIRCLE && audience.circleId
    ? `circle:${audience.circleId}`
    : audienceName(audience?.visibility ?? PUBLIC);
}

/** The same once `visibility` is chosen in the form: a list that is still to be picked included. */
export function chosenCardAudience(visibility: common.Visibility, circleId: string): string {
  return visibility === common.Visibility.CIRCLE
    ? `circle:${circleId}`
    : cardAudienceValue({ visibility, circleId });
}

export function cardAudienceRef(value: string): common.AudienceRef {
  return value.startsWith("circle:")
    ? create(common.AudienceRefSchema, {
        visibility: common.Visibility.CIRCLE,
        circleId: value.slice("circle:".length),
      })
    : create(common.AudienceRefSchema, { visibility: common.Visibility[value as AudienceName] });
}

/** A question card while it is edited. */
export interface CardDraft {
  id: string;
  promptId: string;
  question: string;
  answer: string;
  /** An audience name or `circle:<id>`. */
  audience: string;
  hidden: boolean;
  /** Who saw it when the draft was made; a new card has none. */
  before?: { audience: string; hidden: boolean };
}

export function cardDraftOf(card: identity.ProfileQaCard): CardDraft {
  const shown = { audience: cardAudienceValue(card.audience), hidden: card.hidden };
  return {
    id: card.id,
    promptId: card.promptId,
    question: card.promptId ? "" : (card.question?.ja ?? ""),
    answer: card.answer,
    ...shown,
    before: shown,
  };
}

/** A card just added. */
export function newCardDraft(promptId: string): CardDraft {
  return {
    id: "",
    promptId,
    question: "",
    answer: "",
    audience: "PUBLIC",
    hidden: false,
  };
}

/**
 * The cards as they are saved: who sees a card is sent only where it was changed, so a card made
 * private on another device since stays private.
 */
export function cardList(cards: readonly CardDraft[]) {
  return cards.map(({ id, promptId, question, answer, audience, hidden, before }) => ({
    id,
    promptId,
    question: question.trim(),
    answer: answer.trim(),
    hidden: hidden === before?.hidden ? undefined : hidden,
    audience: audience === before?.audience ? undefined : cardAudienceRef(audience),
  }));
}

/** Whether a visitor would find anything in the プロフ帳: what the server sent is already cut to them. */
export function hasProfileBook({
  extras,
  birthday,
}: Pick<identity.Profile, "extras" | "birthday">): boolean {
  if (!extras) return false;
  return Boolean(
    extras.mbti ||
      extras.bloodType ||
      extras.zodiac ||
      birthday?.month ||
      extras.longBio ||
      extras.oshi.length ||
      extras.tags.length ||
      extras.links.length ||
      extras.qaCards.length ||
      extras.pinnedSong?.title,
  );
}

/** Only http(s) links leave the app from a profile. */
export function profileLinkUrl(url: string): string | undefined {
  return /^https?:\/\//i.test(url) ? url : undefined;
}
