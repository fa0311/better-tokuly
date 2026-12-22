import { common, create, identity } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  audiencesOf,
  cardAudienceRef,
  cardAudienceValue,
  cardDraftOf,
  cardList,
  newCardDraft,
  offeredAudiences,
} from "./extras";

const { PUBLIC, FRIENDS, PRIVATE, CIRCLE } = common.Visibility;
describe("the audiences of the profile book", () => {
  it("everyone sees a part unless told otherwise, the zodiac only the owner", () => {
    expect(audiencesOf(undefined)).toMatchObject({ mbti: PUBLIC, zodiac: PRIVATE });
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
    const items = cardList([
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
