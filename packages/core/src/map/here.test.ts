import { describe, expect, it } from "vitest";
import { hereOnMap, partOfTown } from "./here";

const CENTER = { lat: 35.681236, lng: 139.767125 };

describe("here on the map", () => {
  it("is what the map looks at, never to the door", () => {
    expect(hereOnMap(CENTER, 15)).toEqual({ lat: 35.681, lng: 139.767 });
  });

  it("is nowhere while the map shows a region", () => {
    expect(hereOnMap(CENTER, 11.9)).toBeUndefined();
  });

  it("is a part of the town for everyone", () => {
    expect(partOfTown({ lat: 35.681, lng: 139.767 })).toEqual({ lat: 35.68, lng: 139.77 });
  });
});
