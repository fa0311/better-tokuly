import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { BlobWriter, blobDesk, blobOf } from "./blobs";

const bytes = (text: string) => new TextEncoder().encode(text);

describe("a file in a browser", () => {
  it("is written in any order, over what is there and beyond it", async () => {
    const writer = new BlobWriter();
    writer.write(bytes("....mdat"));
    writer.write(bytes("sound"));
    writer.write(bytes("size"), 0);
    writer.write(bytes("!"));
    expect(await writer.blob().text()).toBe("sizemdatsound!");
    writer.write(bytes("d and more"), 12);
    writer.write(bytes("x"), 24);
    expect(await writer.blob().text()).toBe("sizemdatsound and more\0\0x");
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
