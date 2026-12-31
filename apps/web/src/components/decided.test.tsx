import { describe, expect, it } from "vitest";
import { withDecided } from "./decided";

describe("withDecided", () => {
  const list = (now: string, was: string, decided: string) =>
    withDecided(
      [...now],
      [...was],
      new Map([...decided].map((row) => [row, "said"])),
      (row) => row,
    ).join("");

  it("keeps what was decided where it stood", () => {
    expect(list("bc", "abc", "a")).toBe("abc");
    expect(list("ac", "abc", "b")).toBe("abc");
    expect(list("ab", "abc", "c")).toBe("abc");
    expect(list("", "abc", "abc")).toBe("abc");
  });

  it("lets go what somebody else decided, and takes in what came", () => {
    expect(list("cd", "abc", "b")).toBe("bcd");
    expect(list("ade", "abcd", "c")).toBe("acde");
  });

  it("draws a row that is still there as it is now", () => {
    const rows = withDecided(
      [{ id: "a", at: 2 }],
      [{ id: "a", at: 1 }],
      new Map([["a", "said"]]),
      ({ id }) => id,
    );
    expect(rows).toEqual([{ id: "a", at: 2 }]);
  });
});
