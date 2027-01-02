import { create, notes } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { editChanges, editOf, editRequest } from "./edit";

const note = create(notes.NoteSchema, {
  id: "n1",
  text: "おはよう",
  contentWarning: true,
  contentWarningText: "ネタバレ",
  attachmentDetails: [{ assetId: "a1", altText: "ねこ", sensitive: false }],
});

describe("editing a note", () => {
  it("sends the new words with the attachments as they are", () => {
    expect(
      editRequest(note, { text: "こんにちは", warning: "ネタバレ", adultsOnly: false }),
    ).toEqual({
      noteId: "n1",
      text: "こんにちは",
      contentWarning: true,
      contentWarningText: "ネタバレ",
      attachmentDetails: [{ assetId: "a1", altText: "ねこ", sensitive: false }],
    });
  });

  it("changes something only when the words or the warning do", () => {
    expect(
      editChanges(editOf(note), { text: "おはよう", warning: "ネタバレ", adultsOnly: false }),
    ).toBe(false);
    expect(
      editChanges(editOf(note), { text: "おはよう！", warning: "ネタバレ", adultsOnly: false }),
    ).toBe(true);
    expect(
      editChanges(editOf(note), { text: "おはよう", warning: "ネタバレ", adultsOnly: true }),
    ).toBe(true);
    expect(editChanges(editOf(note), { text: "おはよう", warning: "", adultsOnly: false })).toBe(
      true,
    );
  });
});
