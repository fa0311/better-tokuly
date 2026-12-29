import { describe, expect, it } from "vitest";
import { SHARE_ICON_SHAPES } from "../engagement/share-icons";
import { NAV_ICON_SHAPES } from "../navigation/icons";
import { ENTRY_ICON_SHAPES } from "../wallet/entries";
import { drawn } from "./index";

describe("the icons of the shared tables", () => {
  it("are all there, as lucide's elements", () => {
    const shapes = [NAV_ICON_SHAPES, SHARE_ICON_SHAPES, ENTRY_ICON_SHAPES].flatMap(Object.entries);
    for (const [name, shape] of shapes) {
      expect(shape.length, name).toBeGreaterThan(0);
      for (const [tag] of shape)
        expect(["path", "circle", "rect", "line", "polyline", "polygon", "ellipse"]).toContain(tag);
    }
  });
});

describe("drawn", () => {
  it("hands each shape to the app's library under its name, its elements told apart by a key", () => {
    const icons = drawn((icon) => icon, {
      Dot: [
        ["circle", { r: "1" }],
        ["path", { d: "M0 0" }],
      ],
    });
    expect(icons.Dot).toEqual({
      size: 24,
      node: [
        ["circle", { r: "1", key: "0" }],
        ["path", { d: "M0 0", key: "1" }],
      ],
    });
  });
});
