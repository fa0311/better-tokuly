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
 * Saves parts of the プロフ帳, with the audiences that were changed (`changedAudiences`). The
 * server takes all nine audiences as one value, so the others are read from it right before: what
 * a form or another device still remembers must not open a part to more people again.
 */
export async function saveProfileExtras(
  client: ClientSource<typeof identity.AccountService>,
  patch: Omit<
    Partial<identity.UpdateProfileExtrasRequest>,
    "visibility" | "$typeName" | "$unknown"
  >,
  audiences: Partial<ExtrasAudiences> = {},
): Promise<identity.UpdateProfileExtrasResponse> {
  const service = client();
  const visibility =
    Object.keys(audiences).length === 0
      ? undefined
      : create(identity.ProfileFieldVisibilitySchema, {
          ...audiencesOf((await service.getMe({})).me?.extras),
          ...audiences,
        });
  return service.updateProfileExtras(
    create(identity.UpdateProfileExtrasRequestSchema, { ...patch, visibility }),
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
