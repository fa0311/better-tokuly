import { create } from "@bufbuild/protobuf";
import { common, notes } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { audienceOfDraft, picturesOfDraft, placeOfDraft } from "./saved-draft";

const content = (init: Parameters<typeof create<typeof notes.DraftContentSchema>>[1]) =>
  create(notes.DraftContentSchema, init);

describe("a draft gone on with", () => {
  it("leaves the audience to the account where none was chosen", () => {
    expect(audienceOfDraft(undefined)).toBeUndefined();
    expect(audienceOfDraft(content({ text: "a" }))).toBeUndefined();
    expect(
      audienceOfDraft(content({ visibility: common.Visibility.CIRCLE, circleId: "c" })),
    ).toEqual({ visibility: common.Visibility.CIRCLE, circleId: "c", directUserIds: undefined });
  });

  it("brings its place back, one of Tokuly's places with its ID", () => {
    expect(placeOfDraft(content({}))).toBeUndefined();
    expect(
      placeOfDraft(content({ place: { name: "渋谷", location: { lat: 1, lng: 2 }, placeId: "" } })),
    ).toEqual({ name: "渋谷", lat: 1, lng: 2, placeId: undefined });
  });

  it("brings what was said about each picture back, by its asset", () => {
    expect(
      picturesOfDraft(
        content({ attachmentDetails: [{ assetId: "x", altText: "海", sensitive: true }] }),
      ),
    ).toEqual({ x: { alt: "海", sensitive: true } });
  });
});
