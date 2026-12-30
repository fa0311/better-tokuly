import { describe, expect, it, vi } from "vitest";
import {
  arrivals,
  letIn,
  NONE_WAITING,
  shownOf,
  showsAtOnce,
  waitingSince,
  withWaiting,
} from "./index";

const list = (...ids: string[]) => ids.map((id) => ({ id }));
const ids = (items: { id: string }[]) => items.map(({ id }) => id).join(" ");

describe("what arrives at the start of a list", () => {
  const standing = { own: false, empty: false, below: false };

  it("waits where showing it would move what is on screen", () => {
    expect(showsAtOnce(standing)).toBe(false);
  });

  it("shows at once when it is the reader's own, in an empty list and in one below the screen", () => {
    expect(showsAtOnce({ ...standing, own: true })).toBe(true);
    expect(showsAtOnce({ ...standing, empty: true })).toBe(true);
    expect(showsAtOnce({ ...standing, below: true })).toBe(true);
  });
});

describe("what waits", () => {
  const waiting = withWaiting(withWaiting(NONE_WAITING, "c2"), "r1", "c1");

  it("is counted, not shown", () => {
    expect(shownOf(list("c2", "c1"), waiting)).toEqual({ shown: list("c1"), arrived: 1 });
  });

  it("is let in where it was asked for, the rest goes on waiting", () => {
    expect([...letIn(waiting).keys()]).toEqual(["r1"]);
    expect([...letIn(waiting, "c1").keys()]).toEqual(["c2"]);
    expect(letIn(waiting, "c9")).toBe(waiting);
  });
});

describe("one that is listed and comes again, on top", () => {
  it("stands where it stood until it is let in", () => {
    const waiting = withWaiting(NONE_WAITING, "b", "", list("a", "b", "c"));
    const { shown, arrived } = shownOf(list("b", "a", "c"), waiting);
    expect([ids(shown), arrived]).toEqual(["a b c", 1]);
    expect(ids(shownOf(list("b", "a", "c"), letIn(waiting)).shown)).toBe("b a c");
    // What was under it went, and more was read; then what was above it.
    expect(ids(shownOf(list("b", "a", "d"), waiting).shown)).toBe("a b d");
    expect(ids(shownOf(list("b", "c", "d"), waiting).shown)).toBe("b c d");
  });

  it("keeps its place among others that came again, in either order", () => {
    const shown = list("a", "b", "c", "d");
    for (const [first, second] of [
      ["b", "c"],
      ["c", "b"],
    ] as const) {
      const waiting = withWaiting(withWaiting(NONE_WAITING, first, "", shown), second, "", shown);
      expect(ids(shownOf(list(second, first, "a", "d"), waiting).shown)).toBe("a b c d");
      // A third time: it still stands where it stood at first.
      expect(withWaiting(waiting, first, "", shown)).toBe(waiting);
    }
  });

  it("has nothing to wait for when it is on top already", () => {
    expect(withWaiting(NONE_WAITING, "a", "", list("a", "b"))).toBe(NONE_WAITING);
  });
});

describe("waitingSince", () => {
  const drawn = (listed: { id: string }[], left: Parameters<typeof waitingSince>[0]) =>
    ids(shownOf(listed, waitingSince(left, listed)).shown);

  it("holds what came on top while the list was not drawn, with what waited before", () => {
    const left = { shown: list("b", "c"), waiting: withWaiting(NONE_WAITING, "a") };
    expect(drawn(list("y", "x", "a", "b", "c"), left)).toBe("b c");
  });

  it("leaves one that came again where it stood", () => {
    const left = { shown: list("a", "b", "c"), waiting: NONE_WAITING };
    expect(drawn(list("x", "c", "a", "b"), left)).toBe("a b c");
  });

  it("goes by the first that is still there, and shows a list with none of them", () => {
    const left = { shown: list("a", "b"), waiting: NONE_WAITING };
    expect(drawn(list("x", "b"), left)).toBe("b");
    expect(drawn(list("x", "y"), left)).toBe("x y");
    expect(waitingSince(left, list("a", "b"))).toBe(NONE_WAITING);
  });
});

describe("arrivals", () => {
  it("are told to who listens, until they stop", () => {
    const heard = vi.fn();
    const replies = arrivals<string>();
    const stop = replies.hear(heard);
    replies.tell("one");
    stop();
    replies.tell("two");
    expect(heard.mock.calls).toEqual([["one"]]);
  });
});
