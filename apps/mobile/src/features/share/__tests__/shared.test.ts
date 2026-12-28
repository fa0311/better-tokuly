import type { ResolvedSharePayload } from "expo-sharing";
import { readShared, useHanded } from "../shared";

// The system names a copy it never made of a file it was not let read.
jest.mock("expo-file-system", () => ({
  File: class {
    exists: boolean;
    constructor(uri: string) {
      this.exists = !uri.includes("kept-back");
    }
  },
}));
jest.mock("expo-image-manipulator", () => ({
  ImageManipulator: {
    manipulate: (uri: string) => ({
      renderAsync: async () => {
        if (uri.includes("broken")) throw new Error("cannot decode");
        return { saveAsync: async () => ({ uri: "file:///converted.jpg" }) };
      },
    }),
  },
  SaveFormat: { JPEG: "jpeg" },
}));

const text = (value: string, shareType: "text" | "url" = "text"): ResolvedSharePayload =>
  shareType === "url"
    ? {
        value,
        shareType,
        contentUri: value,
        contentType: "website",
        contentMimeType: null,
        originalName: null,
        contentSize: null,
      }
    : {
        value,
        shareType,
        contentUri: null,
        contentType: "text",
        contentMimeType: null,
        originalName: null,
        contentSize: null,
      };

const file = (name: string, mime: string, size = 10): ResolvedSharePayload => ({
  value: `content://${name}`,
  shareType: "file",
  mimeType: mime,
  contentUri: `file:///cache/${name}`,
  contentType: "file",
  contentMimeType: mime,
  originalName: name,
  contentSize: size,
});

describe("what another app shared", () => {
  it("is one text, one line per text or link, and the files by what they are", async () => {
    const { shared, unreadable } = await readShared([
      text("見て！"),
      text("https://example.org/a", "url"),
      file("a.png", "image/png", 2048),
      file("b.mp4", "video/mp4"),
      file("c.pdf", "application/pdf"),
    ]);
    expect(shared.text).toBe("見て！\nhttps://example.org/a");
    expect(shared.files.map((one) => [one.kind, one.name])).toEqual([
      ["image", "a.png"],
      ["video", "b.mp4"],
      ["file", "c.pdf"],
    ]);
    expect(shared.files[0]).toMatchObject({ uri: "file:///cache/a.png", size: 2048 });
    expect(unreadable).toBe(0);
  });

  // A file would keep where the photo was taken: a photo is sent as a picture, or not at all.
  it("turns a photo the server cannot decode into a JPEG, and leaves out one it cannot read", async () => {
    const { shared, unreadable } = await readShared([
      file("IMG_1.heic", "image/heic"),
      file("broken.heic", "image/heic"),
    ]);
    expect(shared.files).toEqual([
      { kind: "image", uri: "file:///converted.jpg", name: "IMG_1.jpg", contentType: "image/jpeg" },
    ]);
    expect(unreadable).toBe(1);
  });

  it("leaves out every file whose sender did not let the app read it", async () => {
    const { shared, unreadable } = await readShared([
      file("kept-back.pdf", "application/pdf"),
      file("kept-back.png", "image/png"),
      file("b.mp4", "video/mp4"),
    ]);
    expect(shared.files.map((one) => one.name)).toEqual(["b.mp4"]);
    expect(unreadable).toBe(2);
  });

  it("names a file after its address when the sender gave no name", async () => {
    const payload = { ...file("x", "application/zip"), originalName: null };
    payload.contentUri = "file:///cache/%E3%81%97%E3%81%8A%E3%82%8A.zip";
    const { shared } = await readShared([payload]);
    expect(shared.files[0]?.name).toBe("しおり.zip");
  });
});

describe("what the chooser hands to a composer", () => {
  const shared = { text: "見て！", files: [] };
  beforeEach(() => useHanded.getState().clear());

  it("is taken once, by the composer it was handed to", () => {
    useHanded.getState().hand("chat:c1", shared);
    expect(useHanded.getState().take("chat:c2")).toBeNull();
    expect(useHanded.getState().take("note")).toBeNull();
    expect(useHanded.getState().take("chat:c1")).toBe(shared);
    expect(useHanded.getState().take("chat:c1")).toBeNull();
  });
});
