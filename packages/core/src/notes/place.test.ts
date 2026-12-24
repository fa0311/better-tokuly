import { describe, expect, it } from "vitest";
import { placeTag, startedAt } from "./place";

const SPOT = { name: "千代田区", lat: 35.681, lng: 139.767 };

describe("the place of a note", () => {
  it("is as wide as its name where the app filled it in and anyone may read it", () => {
    expect(placeTag({ ...SPOT, filledIn: true }, true)?.location).toEqual({
      lat: 35.68,
      lng: 139.77,
    });
  });

  it("stays as it is for the people its author chose, and where the author chose it", () => {
    const at = { lat: SPOT.lat, lng: SPOT.lng };
    expect(placeTag({ ...SPOT, filledIn: true }, false)?.location).toEqual(at);
    expect(placeTag(SPOT, true)?.location).toEqual(at);
  });

  it("is the author's choice when what it was started from has a name, and the app's guess when not", () => {
    expect(startedAt(SPOT)?.filledIn).toBe(false);
    expect(startedAt({ lat: 35.681, lng: 139.767 })).toMatchObject({ name: "", filledIn: true });
    expect(startedAt(undefined)).toBeUndefined();
  });

  it("keeps a place of the directory where it is, and names it", () => {
    expect(placeTag({ ...SPOT, filledIn: true, placeId: "s1" }, true)).toEqual({
      name: "千代田区",
      location: { lat: SPOT.lat, lng: SPOT.lng },
      placeId: "s1",
    });
  });
});
