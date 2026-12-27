import { describe, expect, it } from "vitest";
import { hasRead, withCursor } from "./reads";

describe("who has read a message", () => {
  it("is not somebody who came after it, though their cursor starts past it", () => {
    const came = withCursor({}, { userId: "ren", joinedSeq: 5n, readSeq: 5n }).ren;
    expect([4n, 5n, 6n].map((seq) => hasRead(came, { seq }))).toEqual([false, false, false]);
    const reads = withCursor({}, { userId: "ren", joinedSeq: 5n, readSeq: 7n }).ren;
    expect([5n, 6n, 7n, 8n].map((seq) => hasRead(reads, { seq }))).toEqual([
      false,
      true,
      true,
      false,
    ]);
    expect(hasRead(undefined, { seq: 1n })).toBe(false);
  });

  it("goes by when they came last, and by the newest cursor", () => {
    const first = withCursor({}, { userId: "ren", joinedSeq: 0n, readSeq: 4n });
    const again = withCursor(first, { userId: "ren", joinedSeq: 9n, readSeq: 9n });
    expect(hasRead(again.ren, { seq: 3n })).toBe(false);
    expect(withCursor(again, { userId: "ren", joinedSeq: 0n, readSeq: 4n })).toBe(again);
  });
});
