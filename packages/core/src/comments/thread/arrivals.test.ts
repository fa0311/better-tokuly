import { common, create, engagement } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { isOwnArriving } from "./arrivals";

const by = (id: string) => create(engagement.CommentSchema, { id: "c", author: { user: { id } } });

describe("a comment that arrives", () => {
  it("is the reader's own while one is on its way from here", () => {
    const writing = { writing: true, myId: "me" };
    expect(isOwnArriving(by("me"), writing)).toBe(true);
    expect(isOwnArriving(by("me"), { ...writing, writing: false })).toBe(false);
    expect(isOwnArriving(by("yui"), writing)).toBe(false);
    const asChannel = create(engagement.CommentSchema, {
      author: create(common.AuthorSchema, { channel: { id: "ch" } }),
    });
    expect(isOwnArriving(asChannel, writing)).toBe(true);
    // Nobody signed in, and an author who is gone: not the same person.
    const gone = create(engagement.CommentSchema, { id: "c" });
    expect(isOwnArriving(gone, { ...writing, myId: undefined })).toBe(false);
  });
});
