import { create } from "@bufbuild/protobuf";
import { media } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { plainLink } from "./link-preview";

const preview = (fields: Partial<Omit<media.LinkPreview, "$typeName" | "$unknown">>) =>
  create(media.LinkPreviewSchema, { url: "https://www.example.com/a/b?c=1", ...fields });

describe("a link no preview could be made of", () => {
  it("shows its host and its address", () => {
    expect(plainLink(preview({ siteName: "example.com" }))).toEqual({
      host: "example.com",
      address: "www.example.com/a/b?c=1",
    });
    expect(plainLink(preview({ url: "http://example.com/" }))).toEqual({
      host: "example.com",
      address: "example.com",
    });
    const wire = "https://www.xn--y8j6b9ett.xn--w8j2f.com/a";
    expect(plainLink(preview({ url: wire, siteName: "xn--y8j6b9ett.xn--w8j2f.com" }))).toEqual({
      host: "とくりー.ゆき.com",
      address: "www.とくりー.ゆき.com/a",
    });
  });

  it("is told from a preview with anything to show", () => {
    for (const fields of [
      { title: "T" },
      { description: "D" },
      { imageUrl: "/i.webp" },
      { embedProvider: "youtube", embedId: "x" },
    ])
      expect(plainLink(preview(fields))).toBeUndefined();
  });
});
