import { community, create } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { secondsLeft, slowUntil } from "./slow-mode";

const channel = (slowModeSeconds: number, anonymous = false) =>
  create(community.ChannelSchema, { id: "ch", slowModeSeconds, anonymous });
const by = (...permissions: community.Permission[]) =>
  create(community.CommunitySchema, { viewer: { permissions } });
const member = by(community.Permission.POST);
const staff = by(community.Permission.POST, community.Permission.MODERATE_CONTENT);

describe("slow mode in a channel", () => {
  it("holds a member after a post, and nobody where it is off", () => {
    expect(slowUntil(member, channel(30), "posted", 1000)).toBe(31_000);
    expect(slowUntil(member, channel(0), "posted", 1000)).toBeUndefined();
    expect(slowUntil(member, channel(0), "refused", 1000)).toBeUndefined();
  });

  it("lets the staff post on, except behind a pseudonym or when the server said no", () => {
    expect(slowUntil(staff, channel(30), "posted", 1000)).toBeUndefined();
    expect(slowUntil(staff, channel(30, true), "posted", 1000)).toBe(31_000);
    expect(slowUntil(staff, channel(30), "refused", 1000)).toBe(31_000);
  });

  it("counts whole seconds, the last one until it is over", () => {
    expect(secondsLeft(31_000, 1000)).toBe(30);
    expect(secondsLeft(31_000, 30_999)).toBe(1);
    expect(secondsLeft(31_000, 31_000)).toBe(0);
    expect(secondsLeft(undefined, 0)).toBe(0);
  });
});
