import { create, engagement } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { commentParts, deletionLead } from "./index";

const comment = (text: string, ...handles: string[]) =>
  create(engagement.CommentSchema, {
    text,
    mentions: handles.map((handle) => ({ id: handle, handle })),
  });

describe("commentParts", () => {
  it("marks who the server found, addresses, and times only on a video", () => {
    const said = comment("@Yui 1:15 と a@yui.jp を https://example.com で @who", "yui");
    const kinds = (video: boolean) =>
      commentParts(said, video)
        .parts.filter((part) => part.kind !== "text")
        .map((part) => [part.kind, part.text]);
    expect(kinds(true)).toEqual([
      ["mention", "@Yui"],
      ["time", "1:15"],
      ["link", "https://example.com"],
    ]);
    expect(kinds(false).map(([kind]) => kind)).toEqual(["mention", "link"]);
    expect(commentParts(comment("1:75"), true).parts).toEqual([{ kind: "text", text: "1:75" }]);
  });

  it("folds many characters and many lines", () => {
    expect(commentParts(comment("あ".repeat(360)), false).long).toBe(false);
    expect(commentParts(comment("あ".repeat(361)), false).long).toBe(true);
    expect(commentParts(comment("あ\n".repeat(6)), false).long).toBe(true);
  });
});

it("says before a comment is deleted that the replies under it go too", () => {
  const t = ((key: string, values?: object) => `${key} ${JSON.stringify(values ?? {})}`) as never;
  expect(deletionLead(t, 2)).toBe('confirm.deleteWithReplies {"count":2}');
  expect(deletionLead(t, 0)).toBe("confirm.deleteBody {}");
  expect(deletionLead(t, undefined)).toBe("confirm.deleteBody {}");
});
