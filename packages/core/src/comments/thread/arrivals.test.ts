import { common, create, engagement } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { letIn, NONE_WAITING, type Standing, shownOf, showsAtOnce, withWaiting } from "./arrivals";

const by = (id: string) => create(engagement.CommentSchema, { id: "c", author: { user: { id } } });
const standing: Standing = { writing: false, myId: "me", empty: false, below: false };

describe("a comment that arrives", () => {
  it("waits where showing it would move what is on screen", () => {
    expect(showsAtOnce(by("yui"), "", standing)).toBe(false);
  });

  it("shows at once in an empty thread, and in one that starts below the screen", () => {
    expect(showsAtOnce(by("yui"), "", { ...standing, empty: true })).toBe(true);
    expect(showsAtOnce(by("yui"), "", { ...standing, below: true })).toBe(true);
  });

  it("waits as a reply, wherever the list starts: what it answers may be on screen", () => {
    expect(showsAtOnce(by("yui"), "c1", { ...standing, below: true })).toBe(false);
  });

  it("shows at once when it is the reader's own, sent from here", () => {
    const writing = { ...standing, writing: true };
    expect(showsAtOnce(by("me"), "c1", writing)).toBe(true);
    expect(showsAtOnce(by("yui"), "", writing)).toBe(false);
    const asChannel = create(engagement.CommentSchema, {
      author: create(common.AuthorSchema, { channel: { id: "ch" } }),
    });
    expect(showsAtOnce(asChannel, "", writing)).toBe(true);
    // Nobody signed in, and an author who is gone: not the same person.
    const gone = create(engagement.CommentSchema, { id: "c" });
    expect(showsAtOnce(gone, "", { ...writing, myId: undefined })).toBe(false);
  });
});

describe("what waits", () => {
  const waiting = withWaiting(withWaiting(NONE_WAITING, "c2", ""), "r1", "c1");

  it("is counted, not shown", () => {
    const listed = [{ id: "c2" }, { id: "c1" }];
    expect(shownOf(listed, waiting)).toEqual({ shown: [{ id: "c1" }], arrived: 1 });
  });

  it("is let in where it was asked for, the rest goes on waiting", () => {
    expect([...letIn(waiting, "").keys()]).toEqual(["r1"]);
    expect([...letIn(waiting, "c1").keys()]).toEqual(["c2"]);
    expect(letIn(waiting, "c9")).toBe(waiting);
  });
});
