import { createHash, createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  decodePayload,
  decodeSaid,
  encodePayload,
  type MediaItem,
  type Payload,
  type PiecedPart,
  saidOf,
} from "./payload";

const id = (n: number) => `00000000-0000-4000-8000-${n.toString().padStart(12, "0")}`;
const b64 = (bytes: Uint8Array) => Buffer.from(bytes).toString("base64");
const keyOf = (n: number) => new Uint8Array(16).fill(n);
const part = (n: number): PiecedPart => ({
  contentType: "image/png",
  url: id(n),
  expires: 0,
  size: 9,
  key: b64(keyOf(n)),
  hashAlg: 1,
  contentHash: b64(new Uint8Array(32).fill(n)),
  description: "",
  filename: "海.png",
  contentEncoding: "aes128gcm",
});
const item = (file: number, preview: number): MediaItem => ({
  kind: "image",
  file: part(file),
  preview: part(preview),
  width: 3,
  height: 4,
});
const photos: Payload = { t: "media", text: "見て", items: [item(1, 2), item(3, 4)] };

interface Sealed {
  v: number;
  said: string;
  salt: string;
  keys: string[];
}
const parse = (bytes: Uint8Array) => JSON.parse(new TextDecoder().decode(bytes)) as Sealed;
const bytesOf = (value: unknown) => new TextEncoder().encode(JSON.stringify(value));
/** The authenticated data, made without the code under test. */
const committed = (said: string, salt: string) =>
  Uint8Array.of(
    ...[35, 0x80, 0x20, 32],
    ...createHmac("sha256", Buffer.from(salt, "base64")).update(said).digest(),
  );
/** As a client that means harm writes it: `change` is made before it commits. */
const told = (change: (sealed: Sealed) => Partial<Sealed>, from: Payload = photos) => {
  const sealed = parse(encodePayload(from).bytes);
  const next = { ...sealed, ...change(sealed) };
  return decodePayload(bytesOf(next), committed(next.said, next.salt));
};

describe("a message and what it commits to", () => {
  it("says everything but the keys, and commits to each of those", () => {
    const { bytes, aad, opening } = encodePayload(photos);
    const sealed = parse(bytes);
    expect(sealed).toEqual({ v: 2, ...opening, keys: [1, 2, 3, 4].map((n) => b64(keyOf(n))) });
    for (const key of sealed.keys) expect(sealed.said).not.toContain(key);
    expect(JSON.parse(sealed.said).items[0].file.keyHash).toBe(
      createHash("sha256").update(keyOf(1)).digest("base64"),
    );
    expect(aad).toEqual(committed(opening.said, opening.salt));
    expect(decodePayload(bytes, aad)).toEqual({ payload: photos, opening });
  });

  it("commits to the same words in another way each time", () => {
    const [a, b] = [encodePayload(photos), encodePayload(photos)];
    expect(a.opening.said).toBe(b.opening.said);
    expect(a.aad).not.toEqual(b.aad);
  });

  it("is not read when it is not what it commits to", () => {
    const { bytes, aad } = encodePayload(photos);
    const sealed = parse(bytes);
    const said = sealed.said.replace("見て", "見な");
    const wrong: Array<[string, Uint8Array, Uint8Array]> = [
      ["other words", bytesOf({ ...sealed, said }), aad],
      ["another salt", bytesOf({ ...sealed, salt: b64(keyOf(9)) }), aad],
      ["another commitment", bytes, encodePayload(photos).aad],
      ["none", bytes, new Uint8Array()],
      ["more beside it", bytes, Uint8Array.of(...aad, 0)],
      ["another component", bytes, aad.map((byte, i) => (i === 1 ? 0 : byte))],
      ["a message of version 1 that commits", bytesOf({ v: 1, t: "text", text: "a" }), aad],
    ];
    for (const [what, message, beside] of wrong)
      expect([what, decodePayload(message, beside)]).toEqual([what, undefined]);
  });

  it("is not read when a file is not of the key it commits to", () => {
    expect(told(() => ({}))).toBeDefined();
    const other = b64(keyOf(9));
    // Encrypted so that it opens two ways, one for the talk and one for a report.
    expect(told(({ keys }) => ({ keys: [other, ...keys.slice(1)] }))).toBeUndefined();
    expect(told(({ keys }) => ({ keys: keys.slice(1) }))).toBeUndefined();
    expect(told(({ keys }) => ({ keys: [...keys, other] }))).toBeUndefined();
    expect(told(({ keys }) => ({ keys: [...keys].reverse() }))).toBeUndefined();
    const twice: Payload = { ...photos, items: [item(1, 2), item(1, 4)] } as Payload;
    expect(told(() => ({}), twice)).toBeUndefined();
  });

  it("is not read when it could not be reported, or another reader finds other words in it", () => {
    const text = (said: string) => told(() => ({ said, keys: [] }), { t: "text", text: "" });
    expect(text('{"t":"text","text":"a"}')).toBeDefined();
    for (const said of [
      '{"t":"text","text":"a","text":"b"}',
      '{"t":"text", "text":"a"}',
      '{"t":"text","text":"\\u0061"}',
      '{"t":"text","text":"\\ud800"}',
      '{"t":"text","text":"a","n":1e2}',
      `{"t":"text","text":"a","more":"${"x".repeat(65_536)}"}`,
    ])
      expect(text(said)).toBeUndefined();
  });

  it("is written so that everybody can read it", () => {
    const { bytes, aad } = encodePayload({ t: "text", text: "a\ud800b 👍 \u2028" });
    expect(decodePayload(bytes, aad)?.payload).toEqual({ t: "text", text: "a\ufffdb 👍 \u2028" });
  });

  it("of version 1 is read as before, and has nothing to show for it", () => {
    const old = bytesOf({ v: 1, ...photos });
    expect(decodePayload(old, new Uint8Array())).toEqual({ payload: photos });
    expect(decodeSaid(saidOf(photos))).toMatchObject({
      t: "media",
      items: [{ kind: "image" }, {}],
    });
  });
});
