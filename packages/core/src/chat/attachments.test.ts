import { create, media } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { ATTACHMENT_PURPOSE, classifyAttachment, needsConversion, visualBox } from "./attachments";

describe("classifyAttachment", () => {
  it("sends every photo as an image, the ones the server cannot decode too", () => {
    expect(classifyAttachment("image/jpeg")).toBe("image");
    expect(classifyAttachment("image/heic")).toBe("image");
    expect(needsConversion("image/heic")).toBe(true);
    expect(needsConversion("image/png")).toBe(false);
  });

  it("sends a drawing the server does not process as a file", () => {
    expect(classifyAttachment("image/svg+xml")).toBe("file");
  });

  it("names videos, sound and everything else", () => {
    expect(classifyAttachment("video/mp4")).toBe("video");
    expect(classifyAttachment("audio/mp4")).toBe("audio");
    expect(classifyAttachment("application/pdf")).toBe("file");
    expect(classifyAttachment("")).toBe("file");
    expect(ATTACHMENT_PURPOSE.file).toBe(media.AssetPurpose.CHAT_FILE);
  });
});

describe("visualBox", () => {
  const box = (init: Parameters<typeof create<typeof media.AttachmentSchema>>[1]) =>
    visualBox(create(media.AttachmentSchema, init));
  const { IMAGE, VIDEO } = media.AssetKind;

  it("has the shape of the picture, cropped where it is very tall or very wide", () => {
    expect(box({ kind: IMAGE, image: { width: 900, height: 600 } })).toEqual({
      width: 260,
      ratio: 1.5,
    });
    expect(box({ kind: IMAGE, image: { width: 100, height: 1000 } })).toEqual({
      width: 180,
      ratio: 0.6,
    });
    expect(box({ kind: IMAGE, image: { width: 1000, height: 100 } }).ratio).toBe(1.91);
  });

  it("gives a film its poster's shape, and its own until there is one", () => {
    const own = { width: 640, height: 360 };
    expect(box({ kind: VIDEO, video: { ...own, poster: { width: 300, height: 600 } } }).ratio).toBe(
      0.6,
    );
    expect(box({ kind: VIDEO, video: own }).ratio).toBeCloseTo(16 / 9);
    expect(box({ kind: VIDEO })).toEqual({ width: 260, ratio: 1 });
  });
});
