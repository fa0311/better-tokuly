import { common, create, identity } from "@tokuly/api";
import type { ClientSource } from "../query";

/**
 * The プロフ帳 (`ProfileExtras`): who sees each part of it, what a save sends, and what a visitor
 * reads first. The rules of its texts are in `./rules`.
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

/** The audiences of `draft` that differ from the ones it started from. */
export function changedAudiences(
  extras: identity.ProfileExtras | undefined,
  draft: Partial<ExtrasAudiences>,
): Partial<ExtrasAudiences> {
  const before = audiencesOf(extras);
  return Object.fromEntries(
    Object.entries(draft).filter(([field, value]) => value !== before[field as ExtrasField]),
  );
}

/**
 * The audiences someone may choose. Under 16 (`Me.publicPostingLimited`) what is stored as "everyone"
 * reaches only followers and friends, so it is not offered; one already chosen stays.
 */
export function offeredAudiences(
  publicPostingLimited: boolean,
  current: AudienceName | string,
): readonly AudienceName[] {
  return AUDIENCES.filter((name) => !publicPostingLimited || name !== "PUBLIC" || name === current);
}

/**
 * Saves parts of the プロフ帳, with only the audiences that were chosen (`changedAudiences`): the
 * server keeps the others, so what a form still remembers never opens a part to more people again.
 */
export function saveProfileExtras(
  client: ClientSource<typeof identity.AccountService>,
  patch: Omit<
    Partial<identity.UpdateProfileExtrasRequest>,
    "visibility" | "$typeName" | "$unknown"
  >,
  audiences: Partial<ExtrasAudiences> = {},
): Promise<identity.UpdateProfileExtrasResponse> {
  return client().updateProfileExtras(
    create(identity.UpdateProfileExtrasRequestSchema, {
      ...patch,
      visibility:
        Object.keys(audiences).length === 0
          ? undefined
          : create(identity.ProfileFieldVisibilitySchema, audiences),
    }),
  );
}

/** A question card's audience as one value of a select: an audience name, or `circle:<id>`. */
export function cardAudienceValue(audience: common.AudienceRef | undefined): string {
  return audience?.visibility === common.Visibility.CIRCLE && audience.circleId
    ? `circle:${audience.circleId}`
    : audienceName(audience?.visibility ?? PUBLIC);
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

/** A card just added; under 16 it starts with followers, as nothing goes to everyone. */
export function newCardDraft(promptId: string, publicPostingLimited: boolean): CardDraft {
  return {
    id: "",
    promptId,
    question: "",
    answer: "",
    audience: publicPostingLimited ? "FOLLOWERS" : "PUBLIC",
    hidden: false,
  };
}

/**
 * The cards as they are saved. The list is saved whole, so who sees a card is sent only where it was
 * changed: a card made private on another device since stays private.
 */
export function cardList(cards: readonly CardDraft[]): identity.ProfileQaCardList {
  return create(identity.ProfileQaCardListSchema, {
    items: cards.map(({ id, promptId, question, answer, audience, hidden, before }) => ({
      id,
      promptId,
      question,
      answer,
      hidden: hidden === before?.hidden ? undefined : hidden,
      audience: audience === before?.audience ? undefined : cardAudienceRef(audience),
    })),
  });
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
