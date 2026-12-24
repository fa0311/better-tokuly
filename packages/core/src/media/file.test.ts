import { create } from "@bufbuild/protobuf";
import { media } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { mediaFile } from "./file";

const { AssetKind, AssetStatus } = media;
const shown = (init: Parameters<typeof create<typeof media.AttachmentSchema>>[1]) =>
  create(media.AttachmentSchema, { status: AssetStatus.READY, ...init });

describe("mediaFile", () => {
  it("is the largest picture, by the ending its address has", () => {
    expect(mediaFile(shown({ kind: AssetKind.IMAGE, url: "/media/a/2048.webp?v=1" }))).toEqual({
      url: "/media/a/2048.webp?v=1",
      video: false,
      extension: "webp",
    });
    expect(
      mediaFile(shown({ kind: AssetKind.ANIMATION, url: "https://m.example/a/b.GIF" }))?.extension,
    ).toBe("gif");
    expect(mediaFile(shown({ kind: AssetKind.IMAGE, url: "/media/a" }))?.extension).toBe("webp");
  });

  it("is a video's MP4, never its stream", () => {
    const urls = { hlsUrl: "/media/v/master.m3u8", mp4Url: "/media/v/clip.mp4" };
    expect(
      mediaFile(shown({ kind: AssetKind.VIDEO, url: urls.mp4Url, video: urls })),
    ).toMatchObject({ url: urls.mp4Url, video: true, extension: "mp4" });
    expect(
      mediaFile(shown({ kind: AssetKind.VIDEO, url: urls.hlsUrl, video: { hlsUrl: urls.hlsUrl } })),
    ).toBeUndefined();
  });

  it("is nothing for what is not there yet, and for what is no photo or video", () => {
    const { PROCESSING, FAILED, PLAYABLE } = AssetStatus;
    for (const status of [PROCESSING, FAILED, PLAYABLE])
      expect(
        mediaFile(shown({ kind: AssetKind.IMAGE, url: "/media/a.webp", status })),
      ).toBeUndefined();
    expect(mediaFile(shown({ kind: AssetKind.AUDIO, url: "/media/a.m4a" }))).toBeUndefined();
    expect(mediaFile(shown({ kind: AssetKind.IMAGE }))).toBeUndefined();
    expect(mediaFile(undefined)).toBeUndefined();
  });
});
