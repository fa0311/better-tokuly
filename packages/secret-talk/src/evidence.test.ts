import { chat, create, media } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { type DecryptedFile, evidenceOf } from "./evidence";
import { streamOf } from "./files";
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

describe("the files of a reported message", () => {
  it("are none where the server can look itself, or there is no file", () => {
    const never = vi.fn();
    expect(evidenceOf(message(["a"], false), never, never)).toBeUndefined();
    expect(evidenceOf(message([]), never, never)).toBeUndefined();
    expect(never).not.toHaveBeenCalled();
  });

  it("leave the device only when asked for, and once", async () => {
    const read = vi.fn(async ({ assetId }: { assetId: string }) => file(assetId));
    const send = vi.fn(async ({ part }: DecryptedFile, _purpose: media.AssetPurpose) => {
      if (part.url === "b" && send.mock.calls.length === 2) throw new Error("no network");
      return `up-${part.url}`;
    });
    const evidence = evidenceOf(message(["a", "b"]), read, send)!;
    expect(evidence.count).toBe(2);
    expect(read).not.toHaveBeenCalled();
    await expect(evidence.upload()).rejects.toThrow("no network");
    // The report is sent again: what is there is not uploaded again.
    expect(await evidence.upload()).toEqual(["up-a", "up-b"]);
    expect(await evidence.upload()).toEqual(["up-a", "up-b"]);
    expect(send.mock.calls.map(([{ part }]) => part.url)).toEqual(["a", "b", "b"]);
    expect(send.mock.calls[0]?.[1]).toBe(media.AssetPurpose.REPORT_EVIDENCE);
    // No decrypted copy stays, also of one that could not be sent.
    expect(discard).toHaveBeenCalledTimes(3);
  });

  it("go without one that is broken, but never as if they were there", async () => {
    const read = async ({ assetId }: { assetId: string }) =>
      assetId === "broken" ? undefined : file(assetId);
    const send = async ({ part }: DecryptedFile) => `up-${part.url}`;
    expect(await evidenceOf(message(["broken", "b"]), read, send)?.upload()).toEqual(["up-b"]);
    await expect(evidenceOf(message(["broken"]), read, send)?.upload()).rejects.toThrow();
  });
});

it("a file that leaves the talk has a name another device can keep", () => {
  expect(fileNameOf({ filename: "", contentType: "image/jpeg" })).toBe("Tokuly.jpg");
  expect(fileNameOf({ filename: "../a/b?.pdf", contentType: "application/pdf" })).toBe("_a_b_.pdf");
});
