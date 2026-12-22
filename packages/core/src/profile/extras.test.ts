import { common, create, identity } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import {
  audiencesOf,
  cardAudienceRef,
  cardAudienceValue,
  cardDraftOf,
  cardList,
  changedAudiences,
  newCardDraft,
  offeredAudiences,
  saveProfileExtras,
} from "./extras";

const { UNSPECIFIED, PUBLIC, FRIENDS, PRIVATE, CIRCLE } = common.Visibility;
const extras = (visibility: Partial<Record<string, common.Visibility>>) =>
  create(identity.ProfileExtrasSchema, {
    visibility: { ...audiencesOf(undefined), ...visibility },
  });

describe("the audiences of the profile book", () => {
  it("everyone sees a part unless told otherwise, the zodiac only the owner", () => {
    expect(audiencesOf(undefined)).toMatchObject({ mbti: PUBLIC, zodiac: PRIVATE });
  });

  it("a save sends only the audiences changed in the form; the server keeps the others", async () => {
    const updateProfileExtras = vi.fn(async (_: identity.UpdateProfileExtrasRequest) => ({}));
    await saveProfileExtras(
      () => ({ updateProfileExtras }) as never,
      { mbti: "ENFP" },
      changedAudiences(extras({}), { mbti: FRIENDS, bloodType: PUBLIC }),
    );
    const sent = updateProfileExtras.mock.calls[0]?.[0];
    expect(sent?.mbti).toBe("ENFP");
    expect(sent?.visibility).toMatchObject({
      mbti: FRIENDS,
      bloodType: UNSPECIFIED,
      tags: UNSPECIFIED,
    });
  });

  it("a save without a changed audience sends none", async () => {
    const updateProfileExtras = vi.fn(async (_: identity.UpdateProfileExtrasRequest) => ({}));
    await saveProfileExtras(() => ({ updateProfileExtras }) as never, { mbti: "ENFP" });
    expect(updateProfileExtras.mock.calls[0]?.[0].visibility).toBeUndefined();
  });

  it("under 16 everyone is not offered, unless it is what is stored", () => {
    expect(offeredAudiences(false, "FRIENDS")).toContain("PUBLIC");
    expect(offeredAudiences(true, "FRIENDS")).not.toContain("PUBLIC");
    expect(offeredAudiences(true, "PUBLIC")).toContain("PUBLIC");
    expect(newCardDraft("", true).audience).toBe("FOLLOWERS");
    expect(newCardDraft("", false).audience).toBe("PUBLIC");
  });

  it("the cards say who sees them only where that was changed", () => {
    const stored = cardDraftOf(
      create(identity.ProfileQaCardSchema, { id: "c1", audience: { visibility: PUBLIC } }),
    );
    const { items } = cardList([
      { ...stored, answer: "edited" },
      { ...stored, audience: "FRIENDS", hidden: true },
      newCardDraft("dream", false),
    ]);
    expect(items[0]).toMatchObject({ id: "c1", answer: "edited" });
    expect(items[0]?.audience).toBeUndefined();
    expect(items[0]?.hidden).toBeUndefined();
    expect(items[1]).toMatchObject({ audience: { visibility: FRIENDS }, hidden: true });
    expect(items[2]).toMatchObject({ audience: { visibility: PUBLIC }, hidden: false });
  });

  it("a card's audience survives the select, a circle included", () => {
    for (const value of ["FRIENDS", "PRIVATE", "circle:c1"])
      expect(cardAudienceValue(cardAudienceRef(value))).toBe(value);
    expect(
      cardAudienceValue(create(common.AudienceRefSchema, { visibility: CIRCLE })),
      "a circle that is not named reads as the narrowest",
    ).toBe("PRIVATE");
  });
});
