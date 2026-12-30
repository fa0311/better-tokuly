import { describe, expect, it } from "vitest";
import { ROW_UNKNOWN, type RowNow, rowStands } from "./day-row";

const now = (part: Partial<RowNow>): RowNow => ({
  posts: 0,
  own: false,
  isPending: false,
  urgent: false,
  asked: false,
  ...part,
});
const seen = () => ({ empty: false, below: false });
const after = (...steps: Partial<RowNow>[]) =>
  steps.reduce((before, step) => rowStands(before, now(step), seen), ROW_UNKNOWN);

describe("the row of who posted today, over the map", () => {
  it("is unknown until it was read, and then comes with what is under it", () => {
    expect(after({ isPending: true, posts: 1 }).stands).toBe("unknown");
    expect(after({ isPending: true }, { posts: 1 }).stands).toBe("there");
    expect(after({ isPending: true }, {}).stands).toBe("absent");
  });

  it("waits when somebody posts later, until it is asked for", () => {
    expect(after({}, { posts: 1 }).stands).toBe("waits");
    expect(after({}, { posts: 1 }, { posts: 2 }).stands).toBe("waits");
    expect(after({}, { posts: 1 }, { posts: 1, asked: true }).stands).toBe("there");
    expect(after({}, { posts: 1 }, {}).stands).toBe("absent");
  });

  it("comes at once where that moves nothing, and with one's own post", () => {
    const absent = after({});
    const posted = now({ posts: 1 });
    expect(rowStands(absent, posted, () => ({ empty: true, below: false })).stands).toBe("there");
    expect(rowStands(absent, posted, () => ({ empty: false, below: true })).stands).toBe("there");
    expect(after({}, { posts: 1, own: true }).stands).toBe("there");
    expect(after({}, { posts: 1 }, { posts: 2, own: true }).stands).toBe("there");
  });

  it("pushes down nothing that has to be pressed now, nor what is seen once that is over", () => {
    expect(after({ isPending: true, urgent: true }).stands).toBe("absent");
    const sos = after({ isPending: true, urgent: true }, { posts: 1, own: true, urgent: true });
    expect(sos.stands).toBe("waits");
    expect(rowStands(sos, now({ posts: 1, own: true }), seen).stands).toBe("waits");
  });

  it("keeps its room once it was there, and is what it was while it is read again", () => {
    expect(after({ posts: 1 }, {}).stands).toBe("there");
    expect(after({}, { isPending: true }).stands).toBe("absent");
    expect(after({}, { posts: 1 }, { posts: 1, isPending: true }).stands).toBe("waits");
  });

  it("is the same object while nothing changed", () => {
    const waits = after({}, { posts: 1 });
    expect(rowStands(waits, now({ posts: 3 }), seen)).toBe(waits);
  });
});
