import { chat, create, media } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import type { Opened } from "./engine";
import { type DecryptedFile, type EvidenceSource, evidenceOf } from "./evidence";
import { type StoredBytes, streamOf } from "./files";
import { fileNameOf } from "./names";
import type { ExternalPart } from "./payload";

const discard = vi.fn();
const file = (id: string): DecryptedFile => ({
  content: { size: 1, stream: () => streamOf(new Uint8Array([1])), discard },
  part: { url: id, filename: `${id}.jpg`, contentType: "image/jpeg" } as ExternalPart,
});

const message = (ids: string[], encrypted = true) =>
  create(chat.MessageSchema, {
    id: "m",
    conversationId: "c",
    encrypted: encrypted ? {} : undefined,
    attachments: ids.map((assetId) => ({ assetId })),
  });

const opened = (files: string[] = []): Opened[] => [
  {
    messageId: "m",
    said: "{}",
    salt: new Uint8Array(16),
    files: files.map((assetId) => ({ assetId, key: new Uint8Array([1]) })),
  },
  { messageId: "edit", said: "{}", salt: new Uint8Array(16), files: [] },
];
/** A message of version 1 has no files the server can open. */
const talk = (readFile: EvidenceSource<StoredBytes>["readFile"], said = opened()) => ({
  opened: vi.fn(async () => said),
  readFile,
});

describe("what a report of a message brings", () => {
  it("is nothing where the server can look itself", () => {
    const never = vi.fn();
    expect(evidenceOf(message(["a"], false), talk(never), never)).toBeUndefined();
    expect(never).not.toHaveBeenCalled();
  });

  it("is what it says and what its edits say, without a file", async () => {
    const never = vi.fn();
    const evidence = evidenceOf(message([]), talk(never), never);
    expect(evidence?.count).toBe(0);
    expect(await evidence?.handIn(true)).toEqual({ opened: opened(), evidenceAssetIds: [] });
    expect(never).not.toHaveBeenCalled();
  });

  it("has the keys of its files when they are to be seen, and no key otherwise", async () => {
    const never = vi.fn();
    const evidence = evidenceOf(message(["a"]), talk(never, opened(["a"])), never)!;
    expect(evidence.count).toBe(1);
    expect(await evidence.handIn(true)).toEqual({ opened: opened(["a"]), evidenceAssetIds: [] });
    expect(await evidence.handIn(false)).toEqual({ opened: opened(), evidenceAssetIds: [] });
    // Nothing is uploaded: the server has the file.
    expect(never).not.toHaveBeenCalled();
  });
});

describe("the files of a message of version 1", () => {
  it("leave the device only when asked for, and once", async () => {
    const read = vi.fn(async ({ assetId }: { assetId: string }) => file(assetId));
    const send = vi.fn(async ({ part }: DecryptedFile, _purpose: media.AssetPurpose) => {
      if (part.url === "b" && send.mock.calls.length === 2) throw new Error("no network");
      return `up-${part.url}`;
    });
    const evidence = evidenceOf(message(["a", "b"]), talk(read), send)!;
    expect(evidence.count).toBe(2);
    expect((await evidence.handIn(false)).evidenceAssetIds).toEqual([]);
    expect(read).not.toHaveBeenCalled();
    await expect(evidence.handIn(true)).rejects.toThrow("no network");
    // The report is sent again: what is there is not uploaded again.
    const all = { opened: opened(), evidenceAssetIds: ["up-a", "up-b"] };
    expect(await evidence.handIn(true)).toEqual(all);
    expect(await evidence.handIn(true)).toEqual(all);
    expect(send.mock.calls.map(([{ part }]) => part.url)).toEqual(["a", "b", "b"]);
    expect(send.mock.calls[0]?.[1]).toBe(media.AssetPurpose.REPORT_EVIDENCE);
    // No decrypted copy stays, also of one that could not be sent.
    expect(discard).toHaveBeenCalledTimes(3);
  });

  it("go without one that is broken, but never as if they were there", async () => {
    const read = async ({ assetId }: { assetId: string }) =>
      assetId === "broken" ? undefined : file(assetId);
    const send = async ({ part }: DecryptedFile) => `up-${part.url}`;
    const some = evidenceOf(message(["broken", "b"]), talk(read), send);
    expect((await some?.handIn(true))?.evidenceAssetIds).toEqual(["up-b"]);
    await expect(evidenceOf(message(["broken"]), talk(read), send)?.handIn(true)).rejects.toThrow();
  });
});

it("a file that leaves the talk has a name another device can keep", () => {
  expect(fileNameOf({ filename: "", contentType: "image/jpeg" })).toBe("Tokuly.jpg");
  expect(fileNameOf({ filename: "../a/b?.pdf", contentType: "application/pdf" })).toBe("_a_b_.pdf");
});
