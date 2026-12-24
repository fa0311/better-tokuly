import { describe, expect, it } from "vitest";
import { QUICK_COUNT, quickEmoji } from "./quick";

const items = (...emoji: string[]) => emoji.map((each) => ({ emoji: each }));
const takes = () => true;

describe("quickEmoji", () => {
  it("is the deck, then what was used last, each once", () => {
    expect(
      quickEmoji({ deck: items("❤️", "😂"), recent: items("😂", "🔥", "👏"), takes, count: 3 }),
    ).toEqual(["❤️", "😂", "🔥"]);
  });

  it("offers only what the place takes", () => {
    const unicode = (emoji: string) => !emoji.startsWith(":");
    expect(
      quickEmoji({ deck: items(":neko:", "❤️"), recent: items("🔥"), takes: unicode, count: 2 }),
    ).toEqual(["❤️", "🔥"]);
  });

  it("does not move when one of the row is given", () => {
    const deck = items("❤️", "😂", "🔥");
    expect(quickEmoji({ selected: ["🔥"], deck, recent: [], takes, count: 3 })).toEqual([
      "❤️",
      "😂",
      "🔥",
    ]);
  });

  it("puts a given one from outside the row at its end, and drops none that was given", () => {
    const deck = items("❤️", "😂", "🔥");
    expect(quickEmoji({ selected: ["🔥", "🍣"], deck, recent: [], takes, count: 3 })).toEqual([
      "❤️",
      "🔥",
      "🍣",
    ]);
  });

  it("is full also for a deck with nothing the place takes, and for one that could not be read", () => {
    const unicode = (emoji: string) => !emoji.startsWith(":");
    expect(quickEmoji({ deck: items(":neko:"), recent: [], takes: unicode })).toHaveLength(
      QUICK_COUNT,
    );
    expect(quickEmoji({ deck: undefined, recent: undefined, takes })).toHaveLength(QUICK_COUNT);
  });
});
