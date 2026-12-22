import { create, identity } from "@tokuly/api";
import type { ClientSource } from "../query";
import { audiencesOf, cardAudienceRef, cardAudienceValue, type ExtrasAudiences } from "./extras";

/**
 * Saving the プロフ帳. A form sends what was changed in it, never what it only remembers: the
 * account may have been edited on another device since the form was opened. The API takes the lists
 * whole, so a changed list is first put together with the one stored now (`mergeList`).
 */

type ListField = "oshi" | "qaCards" | "tags" | "links";

/** The parts of the プロフ帳 a form holds, as the API takes them. */
export type ExtrasPatch = Omit<
  Partial<identity.UpdateProfileExtrasRequest>,
  "visibility" | "$typeName" | "$unknown" | ListField
> & {
  oshi?: readonly ItemOf<"oshi">[];
  qaCards?: readonly ItemOf<"qaCards">[];
  tags?: readonly ItemOf<"tags">[];
  links?: readonly ItemOf<"links">[];
};

type Plain<T> = Omit<T, "$typeName" | "$unknown">;
type ItemOf<Field extends ListField> = Plain<
  NonNullable<identity.UpdateProfileExtrasRequest[Field]>["items"][number]
>;

interface ListRules<T> {
  /** What makes two rows the same one; "" for a row that is new. */
  key(item: T): string;
  /** What a row says, field by field; the others of a row are set only where they were changed. */
  fields: readonly (keyof T)[];
  /** A row added here and on the other device as well: the row to save in place of `mine`. */
  joined?(mine: T, added: readonly T[]): T;
  /** A row changed here that is gone on the other device, as a new one. */
  again?(mine: T): T;
}

/**
 * A list as it is saved: the changes made here (`base` → `mine`) on top of what is stored now
 * (`theirs`). A field changed here wins; one left alone is as stored. A row removed on either side
 * is gone, except one that was changed here. The order is the one chosen here, or the stored one
 * when none was.
 */
export function mergeList<T>(
  { key, fields, joined, again }: ListRules<T>,
  base: readonly T[],
  mine: readonly T[],
  theirs: readonly T[],
): T[] {
  const before = new Map(base.map((item) => [key(item), item]));
  const stored = new Map(theirs.map((item) => [key(item), item]));
  const added = theirs.filter((item) => !before.has(key(item)));
  const merged = mine.flatMap((item) => {
    const was = before.get(key(item));
    if (!was) return [joined?.(item, added) ?? item];
    const now = stored.get(key(item));
    if (!now) return isSame(fields, item, was) ? [] : [again?.(item) ?? item];
    const kept = fields.filter((field) => item[field] === was[field]);
    return [{ ...item, ...Object.fromEntries(kept.map((field) => [field, now[field]])) }];
  });
  const taken = new Set(merged.map(key));
  const all = [...merged, ...added.filter((item) => !taken.has(key(item)))];
  if (isReordered(key, base, mine)) return all;
  const places = new Map(theirs.map((item, index) => [key(item), index]));
  const place = (item: T) => places.get(key(item)) ?? theirs.length;
  return all.sort((a, b) => place(a) - place(b));
}

/** Whether `item` says what `was` does; a field `was` does not have was set in the form. */
function isSame<T>(fields: readonly (keyof T)[], item: T, was: T): boolean {
  const optional = (Object.keys(item as object) as (keyof T)[]).filter(
    (field) =>
      !fields.includes(field) && was[field] === undefined && !String(field).startsWith("$"),
  );
  return (
    fields.every((field) => item[field] === was[field]) &&
    optional.every((field) => item[field] === undefined)
  );
}

/** Whether the rows were moved here: what was added stands at the end by itself. */
function isReordered<T>(key: (item: T) => string, base: readonly T[], mine: readonly T[]) {
  const chosen = mine.map(key);
  const old = base.map(key).filter((each) => chosen.includes(each));
  return old.some((each, index) => chosen[index] !== each);
}

function isUnchanged<T>({ key, fields }: ListRules<T>, base: readonly T[], mine: readonly T[]) {
  return (
    base.length === mine.length &&
    mine.every((item, index) => {
      const was = base[index] as T;
      return key(item) === key(was) && isSame(fields, item, was);
    })
  );
}

const OSHI: ListRules<ItemOf<"oshi">> = {
  key: ({ id }) => id,
  fields: ["id", "name", "url", "emoji"],
  again: (oshi) => ({ ...oshi, id: "" }),
};
const TAGS: ListRules<ItemOf<"tags">> = {
  key: ({ category, name }) => `${category}:${name}`,
  fields: ["category", "name"],
};
const LINKS: ListRules<ItemOf<"links">> = {
  key: ({ url }) => url,
  fields: ["url", "title"],
};
const cardRules = (base: identity.ProfileExtras): ListRules<ItemOf<"qaCards">> => ({
  key: ({ id }) => id,
  fields: ["id", "promptId", "question", "answer"],
  // A question of the bank is answered once.
  joined: (mine, added) => {
    const twin = mine.promptId && added.find(({ promptId }) => promptId === mine.promptId);
    return twin ? { ...mine, id: twin.id } : mine;
  },
  // The server has forgotten who saw it: as it was here.
  again: (card) => {
    const was = base.qaCards.find(({ id }) => id === card.id);
    return {
      ...card,
      id: "",
      hidden: card.hidden ?? was?.hidden,
      audience: card.audience ?? cardAudienceRef(cardAudienceValue(was?.audience)),
    };
  },
});

const oshiOf = (extras: identity.ProfileExtras): ItemOf<"oshi">[] =>
  extras.oshi.map(({ id, name, url, emoji }) => ({ id, name, url, emoji }));
const cardsOf = (extras: identity.ProfileExtras): ItemOf<"qaCards">[] =>
  extras.qaCards.map(({ id, promptId, question, answer }) => ({
    id,
    promptId,
    question: promptId ? "" : (question?.ja ?? ""),
    answer,
  }));
const tagsOf = (extras: identity.ProfileExtras): ItemOf<"tags">[] =>
  extras.tags.map(({ category, name }) => ({ category, name }));
const linksOf = (extras: identity.ProfileExtras): ItemOf<"links">[] =>
  extras.links.map(({ title, url }) => ({ title, url }));

/** The audiences of `draft` that differ from the ones it started from. */
export function changedAudiences(
  extras: identity.ProfileExtras | undefined,
  draft: Partial<ExtrasAudiences>,
): Partial<ExtrasAudiences> {
  const before = audiencesOf(extras);
  return Object.fromEntries(
    Object.entries(draft).filter(([field, value]) => value !== before[field as keyof typeof draft]),
  );
}

/**
 * Saves what a form changed of the プロフ帳. `base` is what the form was made from: parts, rows and
 * audiences that are still as in it are not sent, so what a form only remembers never undoes what
 * another device did, nor opens a part to more people again.
 */
export async function saveProfileExtras(
  client: ClientSource<typeof identity.AccountService>,
  base: identity.ProfileExtras,
  { oshi, qaCards, tags, links, mbti, bloodType, pronouns, longBio, theme }: ExtrasPatch,
  draft: Partial<ExtrasAudiences> = {},
): Promise<identity.UpdateProfileExtrasResponse> {
  const CARDS = cardRules(base);
  const changed = {
    oshi: oshi && !isUnchanged(OSHI, oshiOf(base), oshi) ? oshi : undefined,
    qaCards: qaCards && !isUnchanged(CARDS, cardsOf(base), qaCards) ? qaCards : undefined,
    tags: tags && !isUnchanged(TAGS, tagsOf(base), tags) ? tags : undefined,
    links: links && !isUnchanged(LINKS, linksOf(base), links) ? links : undefined,
  };
  const now = Object.values(changed).some(Boolean)
    ? ((await client().getMe({})).me?.extras ?? create(identity.ProfileExtrasSchema))
    : base;
  const audiences = changedAudiences(base, draft);
  const unlessSame = <T>(value: T | undefined, was: T) => (value === was ? undefined : value);
  return client().updateProfileExtras(
    create(identity.UpdateProfileExtrasRequestSchema, {
      mbti: unlessSame(mbti, base.mbti),
      bloodType: unlessSame(bloodType, base.bloodType),
      pronouns: unlessSame(pronouns, base.pronouns),
      longBio: unlessSame(longBio, base.longBio),
      theme:
        theme?.color === (base.theme?.color ?? "") && theme.style === (base.theme?.style ?? 0)
          ? undefined
          : theme,
      oshi: changed.oshi && { items: mergeList(OSHI, oshiOf(base), changed.oshi, oshiOf(now)) },
      qaCards: changed.qaCards && {
        items: mergeList(CARDS, cardsOf(base), changed.qaCards, cardsOf(now)),
      },
      tags: changed.tags && { items: mergeList(TAGS, tagsOf(base), changed.tags, tagsOf(now)) },
      links: changed.links && {
        items: mergeList(LINKS, linksOf(base), changed.links, linksOf(now)),
      },
      visibility: Object.keys(audiences).length === 0 ? undefined : audiences,
    }),
  );
}
