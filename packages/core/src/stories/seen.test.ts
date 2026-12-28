import { QueryClient } from "@tanstack/query-core";
import { create, moments, notes } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { momentKeys, vlogKeys } from "../moments/keys";
import { storyKeys } from "./keys";
import { seenMarker } from "./seen";
import type { DaySegment } from "./segments";

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const story = (id: string, viewed = false): DaySegment => {
  const value = create(notes.StorySchema, { id, viewed, items: [{}] });
  return { key: id, kind: "story", story: value, item: value.items[0]! };
};
const moment = (locked = false): DaySegment => ({
  key: "m",
  kind: "moment",
  moment: create(moments.MomentSchema, { id: "m", locked }),
});
const vlog: DaySegment = { key: "v", kind: "vlog", vlog: create(moments.VlogSchema, { id: "v" }) };

function setUp() {
  const queryClient = new QueryClient();
  const calls = {
    markStoryViewed: vi.fn(async () => ({})),
    markMomentViewed: vi.fn(async () => ({})),
    markVlogViewed: vi.fn(async () => ({})),
  };
  const client = () => calls as never;
  const mark = seenMarker(queryClient, { stories: client, moments: client, vlogs: client });
  return { queryClient, calls, mark };
}

describe("what was watched", () => {
  it("is told to the post's own domain once, and every list says so", async () => {
    const { queryClient, calls, mark } = setUp();
    queryClient.setQueryData(storyKeys.tray, [
      create(notes.StoryReelSchema, {
        user: { id: "friend" },
        stories: [{ id: "s", items: [{}], owner: { id: "friend" } }],
        hasUnseen: true,
      }),
    ]);
    const list = (key: "moments" | "vlogs", id: string) => ({
      pages: [{ [key]: [{ id }] }],
      pageParams: [""],
    });
    queryClient.setQueryData(momentKeys.friends, list("moments", "m"));
    queryClient.setQueryData(vlogKeys.friends, list("vlogs", "v"));
    for (const segment of [story("s"), story("s"), moment(), vlog]) mark(segment, false);
    await flush();
    expect(calls.markStoryViewed.mock.calls).toEqual([[{ storyId: "s" }]]);
    expect(calls.markMomentViewed.mock.calls).toEqual([[{ momentId: "m" }]]);
    expect(calls.markVlogViewed.mock.calls).toEqual([[{ vlogId: "v" }]]);
    expect(queryClient.getQueryData<notes.StoryReel[]>(storyKeys.tray)?.[0]?.hasUnseen).toBe(false);
    expect(queryClient.getQueryData(momentKeys.friends)).toMatchObject({
      pages: [{ moments: [{ viewed: true }] }],
    });
    expect(queryClient.getQueryData(vlogKeys.friends)).toMatchObject({
      pages: [{ vlogs: [{ viewed: true }] }],
    });
  });

  it("is never the viewer's own, one already watched, or a moment that is locked", async () => {
    const { calls, mark } = setUp();
    mark(story("mine"), true);
    mark(story("old", true), false);
    mark(moment(true), false);
    await flush();
    expect(calls.markStoryViewed).not.toHaveBeenCalled();
    expect(calls.markMomentViewed).not.toHaveBeenCalled();
  });

  it("is told again the next time it is shown when that failed", async () => {
    const { calls, mark } = setUp();
    calls.markStoryViewed.mockRejectedValueOnce(new Error("offline"));
    mark(story("s"), false);
    await flush();
    mark(story("s"), false);
    await flush();
    expect(calls.markStoryViewed).toHaveBeenCalledTimes(2);
  });
});
