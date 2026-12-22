import { common, create, identity } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import {
  audiencesOf,
  cardAudienceRef,
  cardAudienceValue,
  changedAudiences,
  saveProfileExtras,
} from "./extras";

const { PUBLIC, FRIENDS, PRIVATE, CIRCLE } = common.Visibility;
const extras = (visibility: Partial<Record<string, common.Visibility>>) =>
  create(identity.ProfileExtrasSchema, {
    visibility: { ...audiencesOf(undefined), ...visibility },
  });

describe("the audiences of the profile book", () => {
  it("everyone sees a part unless told otherwise, the zodiac only the owner", () => {
    expect(audiencesOf(undefined)).toMatchObject({ mbti: PUBLIC, zodiac: PRIVATE });
  });

  it("a save changes only the audiences changed in the form, over what the server has now", async () => {
    // The form was opened while the tags were public; another device made them private since.
    const opened = extras({});
    const onServer = extras({ tags: PRIVATE });
    const updateProfileExtras = vi.fn(async () => ({}));
    const client = () =>
      ({ getMe: async () => ({ me: { extras: onServer } }), updateProfileExtras }) as never;

    await saveProfileExtras(
      client,
      { mbti: "ENFP" },
      changedAudiences(opened, { mbti: FRIENDS, bloodType: PUBLIC }),
    );
    expect(updateProfileExtras).toHaveBeenCalledWith(
      expect.objectContaining({
        mbti: "ENFP",
        visibility: expect.objectContaining({ mbti: FRIENDS, bloodType: PUBLIC, tags: PRIVATE }),
      }),
    );
  });

  it("a save without a changed audience sends none", async () => {
    const getMe = vi.fn();
    const updateProfileExtras = vi.fn(async () => ({}));
    await saveProfileExtras(() => ({ getMe, updateProfileExtras }) as never, { mbti: "ENFP" });
    expect(getMe).not.toHaveBeenCalled();
    expect(updateProfileExtras).toHaveBeenCalledWith(
      expect.not.objectContaining({ visibility: expect.anything() }),
    );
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
