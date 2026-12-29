import { create, identity } from "@tokuly/api";
import { expect, it } from "vitest";
import { profileChanges } from "./profile";

const me = create(identity.MeSchema, {
  user: { id: "me", handle: "neko", displayName: "ねこ" },
  bio: "にゃー",
});
const saved = { displayName: "ねこ", handle: "neko", bio: "にゃー", schoolName: "" };

it("names only what differs from the saved profile, trimmed", () => {
  expect(profileChanges({ ...saved, displayName: " ねこ ", bio: "わん " }, me, "", false)).toEqual({
    bio: "わん",
  });
});

it("leaves a school that was not edited alone, though the saved one came after the form", () => {
  expect(profileChanges(saved, me, "第一高校", false)).toEqual({});
  expect(profileChanges(saved, me, "第一高校", true)).toEqual({ schoolName: "" });
});
