import { community, create, identity } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  communityVisibilityLimited,
  draftFields,
  draftProblems,
  draftTags,
  emptyDraft,
  offeredCommunityVisibilities,
} from "./draft";

describe("a community draft", () => {
  it("becomes the request's fields, the school only for a school or a club", () => {
    const draft = {
      ...emptyDraft(),
      name: " 2年B組 ",
      handle: "Class2B",
      tags: "#文化祭 #体育祭",
      schoolName: "さくら高校",
    };
    expect(draftFields(draft)).toMatchObject({
      name: "2年B組",
      handle: "class2b",
      category: community.CommunityCategory.CLUB,
      schoolName: "さくら高校",
    });
    expect(draftTags(draft)).toEqual(["文化祭", "体育祭"]);
    expect(draftFields({ ...draft, category: community.CommunityCategory.GAME }).schoolName).toBe(
      "",
    );
  });

  it("names what is wrong before it is sent", () => {
    expect(draftProblems({ ...emptyDraft(), name: "ゲーム部" })).toEqual({});
    expect(draftProblems(emptyDraft())).toEqual({ name: "NAME_INVALID" });
    expect(draftProblems({ ...emptyDraft(), name: "x".repeat(51) }).name).toBe("NAME_INVALID");
    expect(
      draftProblems({
        ...emptyDraft(),
        name: "a",
        tags: Array.from({ length: 11 }, (_, i) => `#t${i}`).join(" "),
      }).tags,
    ).toBe("TOO_MANY_TAGS");
  });

  it("under 16 is hidden and offers nothing wider", () => {
    const V = community.CommunityVisibility;
    expect(emptyDraft(true).visibility).toBe(V.HIDDEN);
    expect(offeredCommunityVisibilities(true)).toEqual([V.HIDDEN]);
    expect(emptyDraft().visibility).toBe(V.PUBLIC);
    expect(offeredCommunityVisibilities(false)).toEqual([V.PUBLIC, V.RESTRICTED, V.HIDDEN]);
  });

  it("is limited by the age of its owner, not of the staff who edits it", () => {
    // `publicPostingLimited` is what the server says of an account under 16 or without a birthdate.
    const young = create(identity.MeSchema, { user: { id: "me" }, publicPostingLimited: true });
    const older = create(identity.MeSchema, { user: { id: "me" } });
    const ownedBy = (id: string) => create(community.CommunitySchema, { owner: { id } });
    expect(communityVisibilityLimited(young)).toBe(true);
    expect(communityVisibilityLimited(young, ownedBy("me"))).toBe(true);
    expect(communityVisibilityLimited(young, ownedBy("aoi"))).toBe(false);
    expect(communityVisibilityLimited(older)).toBe(false);
    expect(communityVisibilityLimited(older, ownedBy("me"))).toBe(false);
    expect(communityVisibilityLimited(undefined)).toBe(false);
  });
});
