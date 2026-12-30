import { describe, expect, it, vi } from "vitest";
import { arrivals, letIn, NONE_WAITING, shownOf, showsAtOnce, withWaiting } from "./index";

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
