import type { common } from "@tokuly/api";
import * as v from "valibot";
import { describe, expect, it } from "vitest";
import { createGroupRequest, newGroupDraft, newGroupMembersRule } from "./group-form";

const mio = { id: "mio" } as common.UserSummary;

describe("the form of a group", () => {
  it("starts a たまり場 with every switch on, and a plain group with none", () => {
    const request = (together: boolean) =>
      createGroupRequest({ ...newGroupDraft(together, [mio]), name: " いつメン " }, "a1");
    expect(request(true)).toEqual({
      name: "いつメン",
      emoji: "🛋️",
      memberIds: ["mio"],
      iconAssetId: "a1",
      membersCanInvite: true,
      asksFirst: true,
      linksForFriends: true,
      ownerCanClose: true,
    });
    expect(request(false)).toMatchObject({
      emoji: "",
      membersCanInvite: false,
      asksFirst: false,
      linksForFriends: false,
      ownerCanClose: false,
    });
  });

  it("needs somebody to start with, unless the group asks first", () => {
    const takes = (asksFirst: boolean, people: common.UserSummary[]) =>
      v.safeParse(newGroupMembersRule(1, asksFirst), people).success;
    expect(takes(false, [])).toBe(false);
    expect(takes(true, [])).toBe(true);
    expect(takes(true, [mio, mio])).toBe(false);
  });
});
