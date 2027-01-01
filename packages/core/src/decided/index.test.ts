import { describe, expect, it } from "vitest";
import { type Decided, decidedList, withDecided } from ".";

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

describe("decidedList", () => {
  const keyOf = (row: string) => row;
  /** The list as an app keeps it: what was decided outlives what is listed. */
  function opened(now: string, list = "") {
    let last: Decided<string> | undefined;
    const read = (rows: string, of = list) =>
      decidedList({ now: [...rows], keyOf, list: of }, last, (next) => {
        last = next(last);
      });
    return { read, first: read(now) };
  }

  it("says what was decided, one after another", () => {
    const { read, first } = opened("abc");
    first.decide("a", "yes");
    const second = read("bc");
    expect(second.rows.join("")).toBe("abc");
    expect([second.saidOf("a"), second.saidOf("b")]).toEqual(["yes", undefined]);
    second.decide("b", "no");
    expect(read("c").rows.join("")).toBe("abc");
    expect(read("c").saidOf("a")).toBe("yes");
  });

  it("knows the place of a row the list lost before the answer was there", () => {
    const { read, first } = opened("abc");
    // The realtime line told the list; what was pressed is the button of before.
    expect(read("ac").rows.join("")).toBe("ac");
    first.decide("b", "yes");
    expect(read("ac").rows.join("")).toBe("abc");
  });

  it("holds the place from the press on, before anything is said of it", async () => {
    const { read, first } = opened("abc");
    await first.hold(Promise.resolve("taken"), "a");
    // The realtime line was quicker than the words.
    expect(read("bc").rows.join("")).toBe("abc");
    expect(read("bc").saidOf("a")).toBeUndefined();
    first.decide("a", "yes");
    expect(read("bc").rows.join("")).toBe("abc");
    expect(read("bc").saidOf("a")).toBe("yes");
  });

  it("says of the one row that its answer is on the way, until it is there", async () => {
    const { read, first } = opened("ab");
    const sending = () => ["a", "b"].map((row) => read("ab").sendingOf(row));
    expect(sending()).toEqual([false, false]);
    const taken = first.hold(Promise.resolve("taken"), "a");
    expect(sending()).toEqual([true, false]);
    await taken;
    first.decide("a", "yes");
    expect(sending()).toEqual([false, false]);
    const refused = read("ab").hold(Promise.reject(new Error("no")), "b");
    expect(sending()).toEqual([false, true]);
    await expect(refused).rejects.toThrow("no");
    expect(sending()).toEqual([false, false]);
  });

  it("gives a row back to its list when the decision was not taken", async () => {
    const { read, first } = opened("abc");
    await expect(first.hold(Promise.reject(new Error("no")), "a")).rejects.toThrow("no");
    expect(read("bc").rows.join("")).toBe("bc");
    await read("bc").hold(Promise.resolve(false), "b");
    expect(read("c").rows.join("")).toBe("c");
  });

  it("begins another list without them", () => {
    const { read, first } = opened("ab", "held");
    first.decide("a", "yes");
    expect(read("b", "all").rows.join("")).toBe("b");
    expect(read("b", "all").saidOf("a")).toBeUndefined();
  });
});
