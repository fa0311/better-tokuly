import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { blobDesk, blobOf, writeBlob } from "./blobs";

const bytes = (text: string) => new TextEncoder().encode(text);

describe("a file in a browser", () => {
  it("is written in its order, with what comes later over what is there", async () => {
    const { written, blob } = writeBlob();
    const writer = written.getWriter();
    await writer.write({ data: bytes("....mdat"), position: 0 });
    await writer.write({ data: bytes("sound"), position: 8 });
    await writer.write({ data: bytes("size"), position: 0 });
    await writer.write({ data: bytes("D and more"), position: 12 });
    await writer.write({ data: bytes("S"), position: 8 });
    await writer.close();
    expect(await (await blob()).text()).toBe("sizemdatSounD and more");
  });

  it("is never one with a hole", async () => {
    const writer = writeBlob().written.getWriter();
    await writer.write({ data: bytes("a"), position: 0 });
    await expect(writer.write({ data: bytes("b"), position: 5 })).rejects.toThrow("missing");
  });

  it("is there only when all of it came", async () => {
    const breaks = new ReadableStream<Uint8Array>({
      pull(controller) {
        controller.enqueue(bytes("a"));
        controller.error(new Error("broke off"));
      },
    });
    await expect(blobOf(breaks)).rejects.toThrow("broke off");
    expect(await (await blobOf(new Blob(["one ", "two"]).stream())).text()).toBe("one two");
  });

  it("is hashed in pieces as in one", () => {
    const hash = blobDesk.sha256();
    hash.update(bytes("one "));
    hash.update(bytes("two"));
    expect(Buffer.from(hash.digest())).toEqual(createHash("sha256").update("one two").digest());
  });
});
