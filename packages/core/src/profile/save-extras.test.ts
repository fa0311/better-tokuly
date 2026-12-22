import { common, create, identity } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { audiencesOf, cardDraftOf, cardList, newCardDraft } from "./extras";
import { changedAudiences, type ExtrasPatch, mergeList, saveProfileExtras } from "./save-extras";

const { UNSPECIFIED, PUBLIC, FRIENDS, PRIVATE } = common.Visibility;
type Init = Parameters<typeof create<typeof identity.ProfileExtrasSchema>>[1];
const extrasOf = (init: Init) => create(identity.ProfileExtrasSchema, init);

/** Saves `patch`, made from `base`, while the server has `stored`; what was sent. */
async function sent(
  base: identity.ProfileExtras,
  patch: ExtrasPatch,
  stored = base,
  audiences?: Parameters<typeof saveProfileExtras>[3],
) {
  const updateProfileExtras = vi.fn(async (_: identity.UpdateProfileExtrasRequest) => ({}));
  const getMe = vi.fn(async () => ({ me: { extras: stored } }));
  await saveProfileExtras(() => ({ updateProfileExtras, getMe }) as never, base, patch, audiences);
  const request = updateProfileExtras.mock.calls[0]?.[0];
  if (!request) throw new Error("nothing was sent");
  return { request, getMe };
}

describe("what a save of the profile book sends", () => {
  it("only the audiences changed in the form; the server keeps the others", async () => {
    const base = extrasOf({ visibility: { ...audiencesOf(undefined) } });
    const { request } = await sent(base, { mbti: "ENFP" }, base, {
      mbti: FRIENDS,
      bloodType: PUBLIC,
    });
    expect(request.mbti).toBe("ENFP");
    expect(request.visibility).toMatchObject({
      mbti: FRIENDS,
      bloodType: UNSPECIFIED,
      tags: UNSPECIFIED,
    });
    expect(changedAudiences(base, { mbti: PUBLIC })).toEqual({});
    expect((await sent(base, { mbti: "ENFP" })).request.visibility).toBeUndefined();
  });

  it("only the texts changed in the form", async () => {
    const base = extrasOf({ mbti: "ENFP", longBio: "hi", theme: { color: "#ffffff" } });
    const { request, getMe } = await sent(base, {
      mbti: "ENFP",
      longBio: "",
      theme: create(identity.ProfileThemeSchema, { color: "#ffffff" }),
    });
    expect(request.longBio).toBe("");
    expect(request.mbti).toBeUndefined();
    expect(request.theme).toBeUndefined();
    expect(getMe, "no list to put together").not.toHaveBeenCalled();
  });

  it("no list that was left alone, whatever the server has by now", async () => {
    const base = extrasOf({ tags: [{ category: 1, name: "a" }] });
    const { request } = await sent(base, { tags: [{ category: 1, name: "a" }] }, extrasOf({}));
    expect(request.tags).toBeUndefined();
  });

  it("a card with what another device wrote in the others", async () => {
    const card = (id: string, answer: string) => ({
      id,
      question: { ja: `${id}?` },
      answer,
      audience: { visibility: PRIVATE },
    });
    const base = extrasOf({ qaCards: [card("c1", "one"), card("c2", "two"), card("c3", "3")] });
    const [first, second, third] = base.qaCards.map(cardDraftOf);
    if (!first || !second || !third) throw new Error("no cards");
    const { request } = await sent(
      base,
      { qaCards: cardList([{ ...first, answer: "ONE" }, second, { ...third, answer: "THREE" }]) },
      // The second was rewritten, the third removed, a fourth added.
      extrasOf({ qaCards: [card("c1", "one"), card("c2", "TWO"), card("c4", "four")] }),
    );
    expect(request.qaCards?.items).toMatchObject([
      { id: "c1", answer: "ONE" },
      { id: "c2", answer: "TWO" },
      { id: "c4", answer: "four" },
      // Changed here, so it is not lost, and nobody sees it who did not before.
      { id: "", answer: "THREE", audience: { visibility: PRIVATE } },
    ]);
  });

  it("one card for a question of the bank answered on both devices", async () => {
    const draft = { ...newCardDraft("dream", false), answer: "mine" };
    const { request } = await sent(
      extrasOf({}),
      { qaCards: cardList([draft]) },
      extrasOf({ qaCards: [{ id: "c9", promptId: "dream", answer: "theirs" }] }),
    );
    expect(request.qaCards?.items).toMatchObject([{ id: "c9", answer: "mine" }]);
  });

  it("a new picture alone is a change of its oshi", async () => {
    const base = extrasOf({ oshi: [{ id: "o1", name: "Mio" }] });
    const oshi = { id: "o1", name: "Mio", url: "", emoji: "" };
    expect((await sent(base, { oshi: [oshi] })).request.oshi).toBeUndefined();
    const { request } = await sent(base, { oshi: [{ ...oshi, imageAssetId: "a1" }] });
    expect(request.oshi?.items).toMatchObject([{ id: "o1", imageAssetId: "a1" }]);
  });
});

describe("a list changed on two devices", () => {
  const rules = { key: ({ id }: { id: string }) => id, fields: ["id" as const] };
  const rows = (ids: string) => [...ids].map((id) => ({ id }));
  const merge = (base: string, mine: string, theirs: string) =>
    mergeList(rules, rows(base), rows(mine), rows(theirs))
      .map(({ id }) => id)
      .join("");

  it("keeps what each added and drops what each removed", () => {
    expect(merge("abc", "abcx", "abcy")).toBe("abcyx");
    expect(merge("abc", "ab", "bc")).toBe("b");
    expect(merge("", "x", "x")).toBe("x");
  });

  it("is in the order chosen here, or else in the stored one", () => {
    expect(merge("abc", "cab", "abcy")).toBe("caby");
    expect(merge("abc", "abcx", "cba")).toBe("cbax");
    expect(merge("abc", "xabc", "abc")).toBe("xabc");
  });
});
