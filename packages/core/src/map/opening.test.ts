import { describe, expect, it } from "vitest";
import { keptView, openingView } from "./opening";

describe("where the map opens", () => {
  it("is where it was left", () => {
    const osaka: [number, number] = [135.4959, 34.7024];
    expect(openingView(() => keptView({ center: osaka, zoom: 14.5 }))).toEqual({
      center: osaka,
      zoom: 14.5,
      remembered: true,
    });
  });

  it("only stands in for the person's own place where nothing was kept, or nothing that can be read", () => {
    const refused = () => {
      throw new Error("no storage here");
    };
    const unreadable = [null, "", "{", '{"center":[1],"zoom":3}'].map((kept) => () => kept);
    for (const read of [refused, ...unreadable]) {
      const view = openingView(read);
      expect(view.remembered).toBe(false);
      expect(view.zoom).toBeLessThan(12);
    }
  });
});
