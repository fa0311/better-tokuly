import { identity } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { friendState, relationLabel, relationLabels } from "./relation";

const key = (name: string) => name;

describe("the words of a tie", () => {
  it("names each state, and the other side's first step", () => {
    expect(relationLabel(key, "friend", "none")).toBe("relation.friend.none");
    expect(relationLabel(key, "friend", "none", true)).toBe("relation.friend.reverse");
    expect(relationLabel(key, "join", "none", true)).toBe("relation.join.ask");
    expect(relationLabel(key, "follow", "requested")).toBe("relation.follow.requested");
    expect(relationLabel(key, "follow", "mutual")).toBe("relation.follow.mutual");
  });

  it("has no waiting or mutual words where there is no such state", () => {
    expect(relationLabel(key, "subscribe", "requested")).toBe("relation.subscribe.active");
    expect(relationLabel(key, "friend", "mutual")).toBe("relation.friend.active");
  });
});

describe("every text a tie's button may carry", () => {
  it("holds each state's words, the held one opening the controls", () => {
    expect(relationLabels(key, "follow")).toEqual([
      { text: "relation.follow.none", opens: false },
      { text: "relation.follow.requested", opens: false },
      { text: "relation.follow.active", opens: true },
    ]);
    expect(relationLabels(key, "follow", true).map((label) => label.text)).toEqual([
      "relation.follow.reverse",
      "relation.follow.requested",
      "relation.follow.mutual",
    ]);
    expect(relationLabels(key, "subscribe").map((label) => label.text)).toEqual([
      "relation.subscribe.none",
      "relation.subscribe.active",
    ]);
  });
});

describe("a friendship as the button's state", () => {
  it("offers nothing to oneself or across a block", () => {
    expect(friendState(identity.Relationship.FRIENDS)).toBe("active");
    expect(friendState(identity.Relationship.REQUEST_SENT)).toBe("requested");
    expect(friendState(identity.Relationship.REQUEST_RECEIVED)).toBe("none");
    expect(friendState(identity.Relationship.SELF)).toBeUndefined();
    expect(friendState(identity.Relationship.BLOCKED)).toBeUndefined();
  });
});
