import { preparePhoto } from "../prepare";

const mockManipulate = jest.fn();
const mockSave = jest.fn(async (_options: { format: string; compress: number }) => ({
  uri: "file:///converted",
  width: 4096,
  height: 3072,
}));
jest.mock("expo-image-manipulator", () => ({
  ImageManipulator: {
    manipulate: (...args: unknown[]) => {
      mockManipulate(...args);
      return { renderAsync: async () => ({ saveAsync: mockSave }) };
    },
  },
  SaveFormat: { JPEG: "jpeg", PNG: "png" },
}));

const photo = {
  uri: "file:///IMG_1.jpg",
  name: "IMG_1.jpg",
  contentType: "image/jpeg",
  width: 4032,
  height: 3024,
  size: 4_000_000,
};

beforeEach(() => jest.clearAllMocks());

describe("a photo before it is uploaded", () => {
  it("goes as it is when the server takes it", async () => {
    expect(await preparePhoto(photo)).toBe(photo);
    const gif = { ...photo, contentType: "image/gif", size: 40_000_000 };
    expect(await preparePhoto(gif)).toBe(gif);
    expect(mockManipulate).not.toHaveBeenCalled();
  });

  it("becomes a JPEG in full size when the server cannot decode it", async () => {
    const heic = { ...photo, name: "IMG_1.HEIC", contentType: "image/heic" };
    expect(await preparePhoto(heic)).toMatchObject({
      uri: "file:///converted",
      name: "IMG_1.jpg",
      contentType: "image/jpeg",
    });
    expect(mockManipulate).toHaveBeenCalledWith(photo.uri, {});
    expect(mockSave).toHaveBeenCalledWith({ format: "jpeg", compress: 0.95 });
  });

  it("is scaled down when it is too large, or shown small", async () => {
    await preparePhoto({ ...photo, width: 16_320, height: 12_240 });
    expect(mockManipulate).toHaveBeenLastCalledWith(photo.uri, { maxWidth: 4096, maxHeight: 4096 });
    await preparePhoto({ ...photo, contentType: "image/png", size: 30_000_000 });
    expect(mockSave).toHaveBeenLastCalledWith(expect.objectContaining({ format: "png" }));
    await preparePhoto(photo, { edge: 1024 });
    expect(mockManipulate).toHaveBeenLastCalledWith(photo.uri, { maxWidth: 1024, maxHeight: 1024 });
  });
});
