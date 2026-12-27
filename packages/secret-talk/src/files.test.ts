import { createCipheriv, createHash, hkdfSync, randomBytes } from "node:crypto";
import { createReadStream } from "node:fs";
import { mkdtemp, open, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { decrypt, encodings, encrypt } from "@apeleghq/rfc8188";
import { RECORD_BYTES } from "@tokuly/core/chat/sealed";
import * as ece from "http_ece";
import { describe, expect, it } from "vitest";
import {
  type FileDesk,
  followed,
  openFile,
  type StoredBytes,
  seal,
  sealFile,
  streamOf,
} from "./files";
import type { ExternalPart, PiecedPart, WholePart } from "./payload";
import { bytesOf, desk } from "./testing/stores";

const TYPE = { contentType: "text/plain" };
const HEADER = 21;
const blob = (bytes: Uint8Array) => new Blob([bytes as Uint8Array<ArrayBuffer>]);
const placed = (part: Omit<PiecedPart, "url">): PiecedPart => ({ ...part, url: "" });
const opened = (part: ExternalPart, bytes: Uint8Array) =>
  bytesOf(openFile(part, blob(bytes), desk));
/** `part` as if `bytes` were what was sent: only the records themselves can say no. */
const vouched = (part: PiecedPart, bytes: Uint8Array, size = part.size): PiecedPart => ({
  ...part,
  size,
  contentHash: createHash("sha256").update(bytes).digest("base64"),
});

async function sealed(content: Uint8Array) {
  const { bytes, part } = await seal(blob(content), TYPE, desk);
  return { stored: await bytesOf(bytes.stream()), part: placed(part) };
}

describe("a file in records", () => {
  const full = RECORD_BYTES - 17;

  it.each([0, 1, full - 1, full, full + 1, 2 * full, 2 * full + 12345])(
    "of %i bytes comes out as it went in",
    async (size) => {
      const content = randomBytes(size);
      const { stored, part } = await sealed(content);
      expect(part).toMatchObject({ size, contentEncoding: "aes128gcm" });
      expect(Buffer.compare(await opened(part, stored), content)).toBe(0);
    },
  );

  it("is what another implementation of RFC 8188 reads and writes", async () => {
    const content = randomBytes(2 * full + 99);
    const { stored, part } = await sealed(content);
    const key = Buffer.from(part.key, "base64");
    const read = ece.decrypt(Buffer.from(stored), { version: "aes128gcm", key });
    expect(Buffer.compare(read, content)).toBe(0);
    const theirs = ece.encrypt(content, { version: "aes128gcm", key, rs: RECORD_BYTES });
    expect(Buffer.compare(await opened(vouched(part, theirs), theirs), content)).toBe(0);
  });

  it.each([
    [
      "3.1",
      "yqdlZ-tYemfogSmv7Ws5PQ",
      "I1BsxtFttlv3u_Oo94xnmwAAEAAA-NAVub2qFgBEuQKRapoZu-IxkIva3MEB1PD-ly8Thjg",
    ],
    [
      "3.2",
      "BO3ZVPxUlnLORbVGMpbT1Q",
      "uNCkWiNYzKTnBN9ji3-qWAAAABkCYTHOG8chz_gnvgOqdGYovxyjuqRyJFjEDyoF1Fvkj6hQPdPHI51OEUKEpgz3SsLWIqS_uA",
    ],
  ])("is read as the RFC's example %s has it", async (_, key, body) => {
    const stream = streamOf(Buffer.from(body, "base64url")) as ReadableStream<
      Uint8Array<ArrayBuffer>
    >;
    const content = decrypt(encodings.aes128gcm, stream, () => Buffer.from(key, "base64url"));
    let text = "";
    for await (const piece of content as AsyncIterable<ArrayBuffer>)
      text += Buffer.from(piece).toString();
    expect(text).toBe("I am the walrus");
  });

  it("is written as the RFC's example 3.1 has it", async () => {
    const body = Buffer.from(
      "I1BsxtFttlv3u_Oo94xnmwAAEAAA-NAVub2qFgBEuQKRapoZu-IxkIva3MEB1PD-ly8Thjg",
      "base64url",
    );
    const written = await encrypt(
      encodings.aes128gcm,
      streamOf(Buffer.from("I am the walrus")) as ReadableStream<Uint8Array<ArrayBuffer>>,
      4096,
      new Uint8Array(),
      Buffer.from("yqdlZ-tYemfogSmv7Ws5PQ", "base64url"),
      new Uint8Array(body.subarray(0, 16)),
    );
    const pieces: Buffer[] = [];
    for await (const piece of written as unknown as AsyncIterable<ArrayBuffer>)
      pieces.push(Buffer.from(piece));
    expect(Buffer.concat(pieces).toString("base64url")).toBe(body.toString("base64url"));
  });

  it.each([0, 5, full, 2 * full, 2 * full + 9])(
    "of %i bytes is stored to the byte as sections 2.1 to 2.3 of the RFC compute it",
    async (size) => {
      const content = randomBytes(size);
      const { stored, part } = await sealed(content);
      const salt = stored.subarray(0, 16);
      const derived = (info: string, length: number) =>
        Buffer.from(hkdfSync("sha256", Buffer.from(part.key, "base64"), salt, info, length));
      const key = derived("Content-Encoding: aes128gcm\0", 16);
      const base = derived("Content-Encoding: nonce\0", 12);
      const about = Buffer.alloc(5);
      about.writeUInt32BE(RECORD_BYTES);
      const pieces = [salt, about];
      const last = Math.floor(size / full);
      for (let record = 0; record <= last; record++) {
        const nonce = Buffer.from(base);
        nonce.writeUInt32BE((nonce.readUInt32BE(8) ^ record) >>> 0, 8);
        const cipher = createCipheriv("aes-128-gcm", key, nonce);
        pieces.push(
          cipher.update(content.subarray(record * full, (record + 1) * full)),
          cipher.update(Buffer.from([record === last ? 2 : 1])),
          cipher.final(),
          cipher.getAuthTag(),
        );
      }
      expect(Buffer.compare(Buffer.concat(pieces), stored)).toBe(0);
    },
  );

  it("has a key and a salt of its own, also when it is sent again", async () => {
    const content = randomBytes(100);
    const [one, two] = [await sealed(content), await sealed(content)];
    expect(one.part.key).not.toBe(two.part.key);
    expect(Buffer.compare(one.stored.subarray(0, 16), two.stored.subarray(0, 16))).not.toBe(0);
  });
});

describe("a file that is not the one that was sent", () => {
  const full = RECORD_BYTES - 17;
  const at = (record: number) => HEADER + record * RECORD_BYTES;

  /** Four records, the last one short, and another file of the same size. */
  async function setUp() {
    const file = await sealed(randomBytes(3 * full + 500));
    const other = await sealed(randomBytes(3 * full + 500));
    const cut = (from: number, to?: number) => file.stored.subarray(from, to);
    const joined = (...pieces: Uint8Array[]) => new Uint8Array(Buffer.concat(pieces));
    const changed = file.stored.slice();
    changed[at(1) + 7] = (changed[at(1) + 7] ?? 0) ^ 1;
    const wrong: Array<[string, Uint8Array, size?: number]> = [
      ["cut off within a record", cut(0, at(2) + 1000), 2 * full + 983],
      ["without its last record", cut(0, at(3)), 3 * full - 1],
      ["nothing but the header", cut(0, HEADER), 0],
      [
        "two records the other way round",
        joined(cut(0, at(1)), cut(at(2), at(3)), cut(at(1), at(2)), cut(at(3))),
      ],
      ["a record twice", joined(cut(0, at(2)), cut(at(1), at(2)), cut(at(3)))],
      ["a record left out", joined(cut(0, at(1)), cut(at(2))), 2 * full + 500],
      [
        "a record of another file",
        joined(cut(0, at(1)), other.stored.subarray(at(1), at(2)), cut(at(2))),
      ],
      ["a byte changed", changed],
      ["another file", other.stored],
      ["the header of another file", joined(other.stored.subarray(0, HEADER), cut(HEADER))],
      ["something behind the end", joined(cut(0), new Uint8Array(50)), 3 * full + 550],
    ];
    return { ...file, other, wrong };
  }

  it("is refused by its size and hash, and by its records alone", async () => {
    const { part, wrong } = await setUp();
    for (const [what, bytes, size] of wrong) {
      const how = async (said: PiecedPart) =>
        opened(said, bytes).then(
          () => "opened",
          (error) => error.why,
        );
      expect([what, await how(part)]).toEqual([what, "damaged"]);
      // As if the message named these very bytes and their size.
      expect([what, await how(vouched(part, bytes, size))]).toEqual([what, "damaged"]);
    }
  });

  it("is refused when its header says another record size", async () => {
    const { stored, part } = await sealed(randomBytes(2 * full + 9));
    for (const size of [0, 17, 18, 4096, RECORD_BYTES - 1, RECORD_BYTES + 1, 0xffffffff]) {
      const wrong = Buffer.from(stored);
      wrong.writeUInt32BE(size, 16);
      await expect(opened(vouched(part, wrong), wrong)).rejects.toMatchObject({ why: "damaged" });
    }
  });

  it("is refused with another key, and when the message says another hash or size", async () => {
    const { stored, part, other } = await setUp();
    for (const change of [
      { key: other.part.key },
      { contentHash: other.part.contentHash },
      { size: part.size - 1 },
    ])
      await expect(opened({ ...part, ...change }, stored)).rejects.toMatchObject({
        why: "damaged",
      });
    expect(await opened(part, stored)).toHaveLength(part.size);
  });

  it("is never one that merely could not be read", async () => {
    const { stored, part } = await setUp();
    const failing: StoredBytes = {
      size: stored.length,
      stream: () => {
        let sent = false;
        return new ReadableStream({
          pull(controller) {
            if (sent) throw new Error("the disk says no");
            sent = true;
            controller.enqueue(stored.subarray(0, at(2)));
          },
        });
      },
    };
    await expect(bytesOf(openFile(part, failing, desk))).rejects.toThrow("the disk says no");
  });
});

describe("a phone whose disk is full", () => {
  it("lets go of what it downloaded when the decrypted file cannot be written", async () => {
    let [ended, over] = [0, 0];
    const content = followed(
      new ReadableStream({ pull: (controller) => controller.enqueue(new Uint8Array(10)) }),
      async () => void ended++,
      () => void over++,
    );
    const reader = content.getReader();
    await reader.read();
    await reader.cancel(new Error("no room"));
    expect([ended, over]).toEqual([0, 1]);
  });

  it("lets go of the encrypted file when there is no room for its preview", async () => {
    const held = new Set<StoredBytes>();
    let stored = 0;
    const small: FileDesk = {
      ...desk,
      async store(content) {
        stored += 1;
        if (stored === 2) throw new Error("no room");
        const bytes = await bytesOf(content);
        const file: StoredBytes = {
          size: bytes.length,
          stream: () => streamOf(bytes),
          discard: () => void held.delete(file),
        };
        held.add(file);
        return file;
      },
    };
    const clip = {
      kind: "video" as const,
      content: blob(randomBytes(9)),
      contentType: "video/mp4",
      preview: randomBytes(5),
    };
    await expect(sealFile(clip, small, 1000)).rejects.toThrow("no room");
    expect(stored).toBe(2);
    expect(held.size).toBe(0);
  });
});

describe("a file from before they went in records", () => {
  it("still opens, and is refused when it is damaged", async () => {
    const content = randomBytes(3 * RECORD_BYTES);
    const [key, nonce] = [randomBytes(16), randomBytes(12)];
    const cipher = createCipheriv("aes-128-gcm", key, nonce);
    const stored = Buffer.concat([cipher.update(content), cipher.final(), cipher.getAuthTag()]);
    const part: WholePart = {
      contentType: "video/mp4",
      url: "",
      expires: 0,
      size: content.length,
      encAlg: 1,
      key: key.toString("base64"),
      nonce: nonce.toString("base64"),
      aad: "",
      hashAlg: 1,
      contentHash: createHash("sha256").update(stored).digest("base64"),
      description: "",
      filename: "",
    };
    expect(Buffer.compare(await opened(part, stored), content)).toBe(0);
    const changed = Buffer.from(stored);
    changed[9] = (changed[9] ?? 0) ^ 1;
    for (const wrong of [changed, stored.subarray(0, -1)])
      await expect(opened(part, wrong)).rejects.toMatchObject({ why: "damaged" });
  });
});

describe("a file larger than an app may have in memory", () => {
  /** 400 MB; the emulator gives an app 192. */
  const SIZE = 400 * 1024 * 1024;
  const PIECE = 1024 * 1024;

  it("goes through both ways a few records at a time", async () => {
    const folder = await mkdtemp(join(tmpdir(), "secret-files-"));
    try {
      // What was read of the one side and not yet written to the other.
      let between = 0;
      let most = 0;
      const pass = (bytes: number) => {
        between += bytes;
        most = Math.max(most, between);
      };
      const on = (path: string, size: number): StoredBytes => ({
        size,
        stream() {
          const reading = open(path);
          return new ReadableStream(
            {
              async pull(controller) {
                const file = await reading;
                const { bytesRead, buffer } = await file.read(Buffer.alloc(PIECE), 0, PIECE);
                if (bytesRead === 0) {
                  await file.close();
                  return controller.close();
                }
                pass(bytesRead);
                controller.enqueue(new Uint8Array(buffer.subarray(0, bytesRead)));
              },
            },
            { highWaterMark: 0 },
          );
        },
      });
      const write = async (name: string, content: ReadableStream<Uint8Array>) => {
        const path = join(folder, name);
        const file = await open(path, "w");
        let size = 0;
        for await (const piece of content as AsyncIterable<Uint8Array>) {
          await file.write(piece);
          size += piece.length;
          pass(-piece.length);
        }
        await file.close();
        return on(path, size);
      };
      const path = join(folder, "content");
      const content = await open(path, "w");
      const noise = randomBytes(PIECE);
      const before = createHash("sha256");
      for (let written = 0; written < SIZE; written += PIECE) {
        noise.writeUInt32BE(written);
        before.update(noise);
        await content.write(noise);
      }
      await content.close();
      const { bytes, part } = await seal(on(path, SIZE), TYPE, {
        sha256: desk.sha256,
        store: (content) => write("sealed", content),
      });
      expect(bytes.size).toBeGreaterThan(SIZE);
      between = 0;
      const after = createHash("sha256");
      const opened = await write("opened", openFile(placed(part), bytes, desk));
      for await (const piece of createReadStream(join(folder, "opened"))) after.update(piece);
      expect(opened.size).toBe(SIZE);
      expect(after.digest("hex")).toBe(before.digest("hex"));
      expect(most).toBeLessThan(8 * PIECE);
    } finally {
      await rm(folder, { recursive: true });
    }
  }, 60_000);
});
