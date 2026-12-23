import { create } from "@bufbuild/protobuf";
import { common } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { imageUrl } from "./image";

describe("the rendition of a picture", () => {
  it("is the smallest that covers the box on this screen, else the largest", () => {
    const image = create(common.ImageSchema, {
      url: "/m/full.webp",
      variants: [
        { size: 512, url: "/m/512.webp" },
        { size: 96, url: "/m/96.webp" },
        { size: 192, url: "/m/192.webp" },
      ],
    });
    expect(imageUrl(image, 44)).toBe("/m/96.webp");
    expect(imageUrl(image, 44, 3)).toBe("/m/192.webp");
    expect(imageUrl(image, 96, 6)).toBe("/m/full.webp");
    expect(imageUrl(undefined, 44)).toBeUndefined();
    expect(imageUrl(create(common.ImageSchema, {}), 44)).toBeUndefined();
  });
});
