import { shorts } from "@tokuly/api";
import { expect, it } from "vitest";
import { reasonOf } from "./reason";

const { FeedReason } = shorts;

it("says that a short is shown again before anything else, and nothing where nothing is known", () => {
  expect(reasonOf({ repeat: true, reason: FeedReason.NEW })).toEqual({ key: "repeat" });
  expect(reasonOf({ reason: FeedReason.TRENDING })).toEqual({ key: "trending" });
  expect(reasonOf({ reason: FeedReason.HASHTAG, hashtag: "海" })).toEqual({ hashtag: "海" });
  expect(reasonOf({ reason: FeedReason.HASHTAG })).toBeUndefined();
  expect(reasonOf({})).toBeUndefined();
});
