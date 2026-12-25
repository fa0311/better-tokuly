import { QueryClient } from "@tanstack/query-core";
import { common, create, live, notes } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { HeldReader, holdDrawn, holdNamed, newestIn, newestOf } from "./held";

const user = (version: bigint, displayName: string, id = "u") =>
  create(common.UserSummarySchema, { id, handle: id, displayName, version });
const timelineOf = (author: common.UserSummary) =>
  create(notes.GetHomeTimelineResponseSchema, { entries: [{ note: { author } }] });
const answered = (queryClient: QueryClient, author: common.UserSummary) =>
  holdNamed(queryClient, notes.GetHomeTimelineResponseSchema, timelineOf(author));

describe("an account, held once", () => {
  it("is the newest copy any answer or event brought, of accounts and channels apart", () => {
    const queryClient = new QueryClient();
    const [old, now] = [user(1n, "old"), user(2n, "now")];
    expect(newestOf(queryClient, "user", old)).toBe(old);
    answered(queryClient, now);
    answered(queryClient, old);
    expect(newestOf(queryClient, "user", old)?.displayName).toBe("now");
    const channel = create(common.ChannelSummarySchema, { id: "u", name: "ch", version: 1n });
    expect(newestOf(queryClient, "channel", channel)).toBe(channel);
    const event = create(live.LiveEventSchema, {
      event: {
        case: "chatMessage",
        value: { author: { channel: { id: "u", name: "ch now", version: 2n } } },
      },
    });
    holdNamed(queryClient, live.LiveEventSchema, event);
    expect(newestIn(queryClient)({ author: { channel } }).author?.channel?.name).toBe("ch now");
  });

  it("leaves what has no version as it was given: somebody not shown, or not of here", () => {
    const queryClient = new QueryClient();
    answered(queryClient, user(5n, "their name"));
    const placeholder = user(0n, "");
    expect(newestOf(queryClient, "user", placeholder)).toBe(placeholder);
    holdDrawn(queryClient, "user", placeholder);
    expect(newestOf(queryClient, "user", user(1n, "x"))?.displayName).toBe("their name");
  });

  it("goes with the cache of who was signed in", () => {
    const queryClient = new QueryClient();
    answered(queryClient, user(2n, "now"));
    queryClient.clear();
    expect(newestOf(queryClient, "user", user(1n, "old"))?.displayName).toBe("old");
  });
});

describe("who reads several", () => {
  it("is told only of a newer copy of somebody it asked for, with another function to ask", () => {
    const queryClient = new QueryClient();
    const reader = new HeldReader(queryClient);
    const changed = vi.fn();
    const stop = reader.subscribe(changed);
    const first = reader.current();
    expect(first({ user: user(1n, "old") }).user?.displayName).toBe("old");
    reader.settle();
    answered(queryClient, user(9n, "somebody else", "v"));
    answered(queryClient, user(1n, "old"));
    expect(changed).not.toHaveBeenCalled();
    answered(queryClient, user(2n, "now"));
    expect(changed).toHaveBeenCalledTimes(1);
    expect(reader.current()).not.toBe(first);
    expect(reader.current()({ user: user(1n, "old") }).user?.displayName).toBe("now");
    reader.settle();
    stop();
    answered(queryClient, user(3n, "later"));
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it("stops watching whom it no longer names", () => {
    const queryClient = new QueryClient();
    const reader = new HeldReader(queryClient);
    const changed = vi.fn();
    reader.subscribe(changed);
    reader.current()({ user: user(1n, "u") });
    reader.settle();
    answered(queryClient, user(2n, "u2"));
    reader.current()({ user: user(1n, "v", "v") });
    reader.settle();
    changed.mockClear();
    answered(queryClient, user(3n, "u3"));
    expect(changed).not.toHaveBeenCalled();
    answered(queryClient, user(2n, "v2", "v"));
    expect(changed).toHaveBeenCalledTimes(1);
  });
});
