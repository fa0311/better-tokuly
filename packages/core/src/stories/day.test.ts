import { common, create, moments, notes } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { type DayReel, dayReels, inPlace } from "./day";
import { daySegments, postOf, reelStart } from "./segments";

const user = (id: string) => create(common.UserSummarySchema, { id });
const at = (minute: number) => ({ seconds: BigInt(minute * 60) });
const story = (id: string, minute: number, viewed = false) =>
  create(notes.StorySchema, { id, viewed, createdAt: at(minute), items: [{ caption: id }] });
const reel = (who: string, ...stories: notes.Story[]) =>
  create(notes.StoryReelSchema, { user: user(who), stories });
const moment = (
  id: string,
  who: string,
  minute: number,
  more: { viewed?: boolean; locked?: boolean } = {},
) => create(moments.MomentSchema, { id, author: user(who), postedAt: at(minute), ...more });
const vlog = (id: string, who: string, minute: number, viewed = false) =>
  create(moments.VlogSchema, { id, author: user(who), postedAt: at(minute), viewed });

describe("the row of today", () => {
  it("puts a person's story, moment and vlogs under one ring, in the order they were posted", () => {
    const [aoi, ...rest] = dayReels(
      {
        stories: [reel("aoi", story("s", 2))],
        moments: { pages: [{ moments: [moment("m", "aoi", 3)] }] },
        vlogs: { pages: [{ vlogs: [vlog("v2", "aoi", 4), vlog("v1", "aoi", 1)] }] },
      },
      "me",
    );
    expect(rest).toEqual([]);
    expect(daySegments(aoi!.posts).map((each) => postOf(each).id)).toEqual(["v1", "s", "m", "v2"]);
    expect(aoi!.unseen).toBe(true);
  });

  it("has the viewer first, then who has something unseen, then the rest, the latest first", () => {
    const row = dayReels(
      {
        stories: [reel("seen", story("a", 9, true)), reel("older", story("b", 1))],
        moments: { pages: [{ moments: [moment("c", "newer", 5)] }] },
        vlogs: { pages: [{ vlogs: [vlog("d", "me", 0)] }] },
      },
      "me",
    );
    expect(row.map((each) => [each.user.id, each.unseen])).toEqual([
      ["me", false],
      ["newer", true],
      ["older", true],
      ["seen", false],
    ]);
  });

  it("does not colour the ring for a moment that is locked, and starts after what was watched", () => {
    const [locked] = dayReels(
      { moments: { pages: [{ moments: [moment("m", "aoi", 1, { locked: true })] }] } },
      "me",
    );
    expect(locked!.unseen).toBe(false);
    const [aoi] = dayReels(
      {
        moments: { pages: [{ moments: [moment("m", "aoi", 1, { viewed: true })] }] },
        vlogs: { pages: [{ vlogs: [vlog("v", "aoi", 2)] }] },
      },
      "me",
    );
    expect(reelStart(aoi!.posts)).toBe(1);
  });

  it("has nobody whose story has nothing left in it, and nobody without a name", () => {
    const empty = create(notes.StorySchema, { id: "e" });
    expect(
      dayReels(
        {
          stories: [reel("aoi", empty)],
          moments: { pages: [{ moments: [create(moments.MomentSchema, { id: "x" })] }] },
        },
        "me",
      ),
    ).toEqual([]);
  });
});

describe("the row while it is looked at", () => {
  const row = (...ids: string[]) =>
    ids.map((id): DayReel => ({ user: user(id), posts: [], unseen: false }));
  const after = (before: string[], ...now: string[]) =>
    inPlace(row(...now), before.join(), "me").map((each) => each.user.id);

  it("keeps everybody in their place, and has who comes in at its end", () => {
    expect(after(["me", "aoi", "mio"], "me", "ren", "mio", "sora", "aoi")).toEqual([
      "me",
      "aoi",
      "mio",
      "ren",
      "sora",
    ]);
  });

  it("closes up where somebody left, and has the viewer's own at its start", () => {
    expect(after(["aoi", "mio", "ren"], "me", "ren", "aoi")).toEqual(["me", "aoi", "ren"]);
  });
});
