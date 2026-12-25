import { describe, expect, it } from "vitest";
import { digitGroups, readSafetyCode, type SafetyLeaf, safetyNumber } from "./safety";

const TALK = "0c000000-0000-4000-8000-00000000000c";
const leaf = (name: string, key: number): SafetyLeaf => ({
  identity: new TextEncoder().encode(name),
  signatureKey: new Uint8Array(32).fill(key),
});
const [a, b, c] = [leaf("a:1", 1), leaf("b:1", 2), leaf("b:2", 3)] as const;
const digits = async (talk: string, ...leaves: SafetyLeaf[]) =>
  (await safetyNumber(talk, leaves)).digits;

describe("the safety number", () => {
  it("is the same whatever the order of the leaves, and in every release of version 1", async () => {
    const number = await digits(TALK, a, b, c);
    expect(await digits(TALK, c, a, b)).toBe(number);
    // Two phones may run different releases: a change here needs a new version.
    expect(number).toMatchInlineSnapshot(
      `"567687714657953831817494979276963533432099935003520369722337"`,
    );
  });

  it("is another one for another device, key, person or talk", async () => {
    const numbers = await Promise.all([
      digits(TALK, a, b),
      digits(TALK, a, b, c),
      digits(TALK, a, c),
      digits(TALK, a, leaf("b:1", 9)),
      digits(TALK, a, leaf("c:1", 2)),
      digits("0d000000-0000-4000-8000-00000000000d", a, b),
    ]);
    expect(new Set(numbers).size).toBe(numbers.length);
  });

  it("reads as twelve groups of five digits", async () => {
    const groups = digitGroups(await digits(TALK, a, b));
    expect(groups).toHaveLength(12);
    expect(groups.every((group) => /^\d{5}$/.test(group))).toBe(true);
  });
});

describe("the code to scan", () => {
  it("carries the digits and which talk, and nothing that names anybody", async () => {
    const { digits, code } = await safetyNumber(TALK, [a, b]);
    expect(code).toMatch(/^TOKULY-SAFETY:1:[0-9A-F]{16}:\d{60}$/);
    expect(code.toLowerCase()).not.toContain(TALK.slice(0, 8));
    expect(readSafetyCode(code)).toEqual({
      kind: "code",
      talk: code.split(":")[2],
      digits,
    });
  });

  it("refuses another version as such, whatever it holds, and everything else as no code", async () => {
    const { code } = await safetyNumber(TALK, [a, b]);
    expect(readSafetyCode(code.replace(":1:", ":2:"))).toEqual({ kind: "version" });
    expect(readSafetyCode("TOKULY-SAFETY:17:something new")).toEqual({ kind: "version" });
    for (const other of [
      "",
      "https://tokuly.example/u/aoi",
      "TOKULY-SAFETY",
      "TOKULY-SAFETY:x:1",
      code.slice(0, -1),
      `${code}0`,
      `${code}:more`,
      code.toLowerCase(),
    ])
      expect(readSafetyCode(other), other).toEqual({ kind: "unknown" });
  });
});
