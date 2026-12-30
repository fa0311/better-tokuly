import { common, create, media } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import { drawnFile, fileOf, itemOf, previewOf, withPicture } from "./drawn";
import type { MediaItem } from "./payload";
import { noSecrets } from "./state";

const part = (url: string) => ({ url }) as MediaItem["file"];
const photo: MediaItem = { kind: "image", file: part("a1") };
const video: MediaItem = { kind: "video", file: part("a2"), preview: part("p2") };
const sealed = { conversationId: "c1", id: "m1" };
const state = {
  ...noSecrets(),
  plain: {
    c1: {
      m1: { kind: "message", payload: { t: "media", text: "", items: [photo, video] } } as never,
      m2: { kind: "message", payload: { t: "text", text: "hi" } } as never,
    },
  },
  files: { "m1/a1": { state: "shown", address: "blob:1" } as const },
};

describe("a file of a secret talk's message", () => {
  it("is found by its upload", () => {
    expect(itemOf(state, sealed, "a2")).toBe(video);
    expect(itemOf(state, sealed, "other")).toBeUndefined();
    expect(itemOf(state, { ...sealed, id: "m2" }, "a1")).toBeUndefined();
    expect(fileOf(state, sealed, "a1")).toEqual({ state: "shown", address: "blob:1" });
    expect(fileOf(state, sealed, undefined)).toBeUndefined();
  });

  it("is shown by its preview, a photo without one by itself", () => {
    expect(previewOf(video)).toBe("p2");
    expect(previewOf(photo)).toBe("a1");
    expect(previewOf({ kind: "video", file: part("a3") })).toBeUndefined();
  });

  it("has its picture where this device opened it, in the room it takes", () => {
    const image = create(common.ImageSchema, { width: 4, height: 3 });
    const still = create(media.AttachmentSchema, { image });
    expect(withPicture(still, "blob:1").image).toMatchObject({ url: "blob:1", width: 4 });
    expect(withPicture(still, "")).toBe(still);
    const moving = create(media.AttachmentSchema, { video: { width: 16, height: 9 } });
    expect(withPicture(moving, "blob:2").video?.poster).toMatchObject({
      url: "blob:2",
      width: 16,
      height: 9,
    });
    const file = create(media.AttachmentSchema, {});
    expect(withPicture(file, "blob:3")).toBe(file);
  });

  it("says why it is not there, and can be tried again only where that may help", () => {
    expect(drawnFile(undefined, false)).toMatchObject({ address: "", busy: false });
    expect(drawnFile(undefined, true).busy).toBe(true);
    expect(drawnFile({ state: "loading" }, true).problem).toBeUndefined();
    expect(drawnFile({ state: "shown", address: "x" }, true)).toMatchObject({
      address: "x",
      busy: false,
    });
    expect(drawnFile({ state: "failed" }, true)).toMatchObject({
      problem: "secret.fileFailed",
      mayRetry: true,
      busy: false,
    });
    expect(drawnFile({ state: "failed", trying: true }, true)).toMatchObject({
      problem: "secret.fileFailed",
      mayRetry: true,
      busy: true,
    });
    for (const state of ["damaged", "gone"] as const) {
      expect(drawnFile({ state }, true).mayRetry).toBe(false);
      expect(drawnFile({ state }, true).problem).toBeDefined();
    }
  });
});
