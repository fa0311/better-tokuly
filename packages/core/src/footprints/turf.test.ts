import { create, geo } from "@tokuly/api";
import { cellToLatLng, latLngToCell } from "h3-js";
import { describe, expect, it } from "vitest";
import { turfWithout } from "./forget";
import { TURF_TINTS, turfAt, turfNote, turfShapes, turfTint } from "./turf";

const HERE = { lat: 35.6595, lng: 139.7005 };
const here = latLngToCell(HERE.lat, HERE.lng, 9);
const there = latLngToCell(35.67, 139.72, 9);
const colors = Object.fromEntries(TURF_TINTS.map((tint) => [tint, `#${tint}`])) as Record<
  (typeof TURF_TINTS)[number],
  string
>;

const turf = (cells: { cell: string; mine?: boolean; best?: number[]; more?: number }[]) =>
  create(geo.GetTurfResponseSchema, {
    resolution: 9,
    friends: [{ id: "ren" }, { id: "mio" }],
    cells,
  });

describe("turf", () => {
  it("fills a cell with the colour of who knows it best, and the viewer's own with theirs", () => {
    const { cells, counts } = turfShapes(
      turf([
        { cell: here, best: [1, 0], more: 2 },
        { cell: there, best: [1], mine: true },
      ]),
      colors,
    );
    expect(cells.features.map(({ properties }) => properties)).toEqual([
      { color: colors[turfTint("mio")], mine: 0 },
      { color: colors.brand, mine: 1 },
    ]);
    expect(counts.features.map(({ properties }) => properties.count)).toEqual(["4", "2"]);
  });

  it("draws nothing without an answer, and no number where one person was", () => {
    expect(turfShapes(undefined, colors).cells.features).toEqual([]);
    expect(turfShapes(turf([{ cell: here, best: [0] }]), colors).counts.features).toEqual([]);
  });

  it("finds whose cell a tap is in, and nothing on untouched ground", () => {
    const answer = turf([{ cell: here, best: [1, 0], more: 3, mine: true }]);
    expect(turfAt(answer, HERE)).toMatchObject({
      mine: true,
      more: 3,
      friends: [{ id: "mio" }, { id: "ren" }],
    });
    const [lat, lng] = cellToLatLng(there);
    expect(turfAt(answer, { lat, lng })).toBeUndefined();
    expect(turfAt(undefined, HERE)).toBeUndefined();
  });

  it("says what it is, the connection first", () => {
    const some = turf([{ cell: here, best: [0] }]);
    const fine = { online: true, failed: false };
    expect(turfNote(undefined, fine)).toBe("loading");
    expect(turfNote(some, fine)).toBe("shown");
    expect(turfNote(turf([{ cell: here, mine: true }]), fine)).toBe("empty");
    expect(turfNote({ ...some, truncated: true }, fine)).toBe("truncated");
    expect(turfNote(some, { online: true, failed: true })).toBe("failed");
    expect(turfNote(some, { online: false, failed: true })).toBe("offline");
  });

  it("loses a friend who is one no more, and the ground only they knew", () => {
    const left = turfWithout(
      turf([
        { cell: here, best: [1, 0] },
        { cell: there, best: [1] },
      ]),
      "mio",
    );
    expect(left.cells.map(({ cell, best }) => ({ cell, best }))).toEqual([
      { cell: here, best: [0] },
    ]);
    expect(turfAt(left, HERE)?.friends.map(({ id }) => id)).toEqual(["ren"]);
  });
});
