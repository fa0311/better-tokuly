import { describe, expect, it } from "vitest";
import { contentWithin, RECORD_BYTES, sealedSize } from "./sealed";

describe("the size of an encrypted file", () => {
  const full = RECORD_BYTES - 17;

  it("counts the header, and each record's delimiter and tag", () => {
    expect(sealedSize(0)).toBe(21 + 17);
    expect(sealedSize(full - 1)).toBe(21 + RECORD_BYTES - 1);
    // A full record is followed by the last one.
    expect(sealedSize(full)).toBe(21 + RECORD_BYTES + 17);
    expect(sealedSize(2 * full + 5)).toBe(21 + 2 * RECORD_BYTES + 22);
  });

  it("says the most that fits, wherever a record ends", () => {
    for (const about of [38, 1000, RECORD_BYTES + 21, 3 * RECORD_BYTES + 21, 3 * RECORD_BYTES + 38])
      for (let limit = about; limit < about + 40; limit++) {
        const most = contentWithin(limit);
        expect(sealedSize(most)).toBeLessThanOrEqual(limit);
        expect(sealedSize(most + 1)).toBeGreaterThan(limit);
      }
    expect(contentWithin(0)).toBe(0);
    expect(contentWithin(37)).toBe(0);
  });
});
