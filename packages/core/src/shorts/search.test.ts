import { describe, expect, it } from "vitest";
import { validateCreateSearch } from "./search";

describe("validateCreateSearch", () => {
  it("keeps what a link asks for, and a remix defaults to a remix, not a duet", () => {
    expect(validateCreateSearch({ remix: "s", kind: "duet", tag: "ねこ", junk: 1 })).toEqual({
      remix: "s",
      kind: "duet",
      tag: "ねこ",
    });
    expect(validateCreateSearch({ remix: "s" })).toEqual({ remix: "s", kind: "remix" });
    expect(validateCreateSearch({ sound: "", clip: 3 })).toEqual({});
  });
});
