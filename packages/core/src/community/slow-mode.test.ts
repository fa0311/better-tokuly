import { Code, ConnectError, community, create, ERROR_REASON_HEADER } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { afterPost, secondsLeft } from "./slow-mode";

const channel = (slowModeSeconds: number, anonymous = false) =>
  create(community.ChannelSchema, { id: "ch", slowModeSeconds, anonymous });
const by = (...permissions: community.Permission[]) =>
  create(community.CommunitySchema, { viewer: { permissions } });
const member = by(community.Permission.POST);
const staff = by(community.Permission.POST, community.Permission.MODERATE_CONTENT);

const refused = (reason: string) =>
  new ConnectError("", Code.ResourceExhausted, { [ERROR_REASON_HEADER]: reason });
const tooSoon = refused("SLOW_MODE");

describe("slow mode in a channel", () => {
  it("holds a member after a post, and nobody where it is off", () => {
    expect(afterPost(member, channel(30), 1000)).toEqual({ ch: 31_000 });
    expect(afterPost(member, channel(0), 1000)).toEqual({});
    expect(afterPost(member, channel(0), 1000, tooSoon)).toEqual({});
  });

  it("lets the staff post on, except behind a pseudonym or when the server said no", () => {
    expect(afterPost(staff, channel(30), 1000)).toEqual({});
    expect(afterPost(staff, channel(30, true), 1000)).toEqual({ ch: 31_000 });
    expect(afterPost(staff, channel(30), 1000, tooSoon)).toEqual({ ch: 31_000 });
  });

  it("holds nobody after a refusal about something else", () => {
    expect(afterPost(member, channel(30), 1000, refused("REPLY_EMPTY"))).toEqual({});
  });

  it("counts whole seconds, the last one until it is over", () => {
    expect(secondsLeft(31_000, 1000)).toBe(30);
    expect(secondsLeft(31_000, 30_999)).toBe(1);
    expect(secondsLeft(31_000, 31_000)).toBe(0);
    expect(secondsLeft(undefined, 0)).toBe(0);
  });
});
