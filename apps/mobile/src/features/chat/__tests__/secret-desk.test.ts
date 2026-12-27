import { UnreadableFile } from "@tokuly/secret-talk/files";
import { File } from "expo-file-system";
import { deleteFile, slicePart } from "#/platform/transfer";
import { crossed, disk } from "#/testing/disk";
import { diskDesk, download } from "../secret/desk";
import { DiskFile } from "../secret/disk-file";

/** Files that are larger than the app's memory pass through it a piece at a time. */

jest.mock("expo-file-system", () => require("#/testing/disk").fileSystem);
jest.mock("expo-crypto", () => ({ randomUUID: () => require("node:crypto").randomUUID() }));
jest.mock("react-native-quick-crypto", () => ({
  createHash: (name: string) => require("node:crypto").createHash(name),
}));
jest.mock("@tokuly/secret-talk/clean", () => ({}));

const MIB = 1024 * 1024;
const LARGE = Uint8Array.from({ length: 5 * MIB + 3 }, (_, at) => (at * 31) % 251);
/** Said as a yes or no: a failed comparison of this many bytes would be printed whole. */
const same = (uri: string, bytes: Uint8Array) => {
  const held = disk.get(uri.replace("file:///", ""));
  return held?.length === bytes.length && held.every((byte, at) => byte === bytes[at]);
};
const large = "file:///cache/large.mp4";

beforeEach(() => {
  disk.clear();
  disk.set("cache/large.mp4", LARGE);
  crossed.length = 0;
});

test("a file is copied from the disk to the disk without being in memory as a whole", async () => {
  const stored = await diskDesk.store(new DiskFile(large).stream());
  expect(stored.size).toBe(LARGE.length);
  expect(same(stored.uri, LARGE)).toBe(true);
  expect(Math.max(...crossed)).toBeLessThanOrEqual(MIB);
  stored.discard();
  expect([...disk.keys()]).toEqual(["cache/large.mp4"]);
});

test("a stream that breaks off leaves nothing on the disk", async () => {
  let sent = 0;
  const broken = new ReadableStream<Uint8Array>({
    pull(controller) {
      sent += 1;
      if (sent > 2) throw new UnreadableFile("damaged");
      controller.enqueue(new Uint8Array(10));
    },
  });
  await expect(diskDesk.store(broken)).rejects.toThrow(UnreadableFile);
  expect([...disk.keys()]).toEqual(["cache/large.mp4"]);
});

test("a part of an upload is cut out of a file the same way", async () => {
  const part = await slicePart(large, MIB + 1, 3 * MIB + 5);
  expect(same(part, LARGE.subarray(MIB + 1, 4 * MIB + 6))).toBe(true);
  expect(Math.max(...crossed)).toBeLessThanOrEqual(MIB);
  deleteFile(part);

  await expect(slicePart(large, 5 * MIB, MIB)).rejects.toThrow("ended early");
  expect([...disk.keys()]).toEqual(["cache/large.mp4"]);
});

test("a file the server no longer has is gone; one that did not come is tried again", async () => {
  jest.mocked(File.downloadFileAsync).mockRejectedValueOnce(new Error("response has status: 404"));
  await expect(download("https://store.invalid/a")).rejects.toMatchObject({ why: "gone" });
  jest.mocked(File.downloadFileAsync).mockRejectedValueOnce(new Error("no route"));
  await expect(download("https://store.invalid/a")).rejects.not.toBeInstanceOf(UnreadableFile);
  expect([...disk.keys()]).toEqual(["cache/large.mp4"]);
});
