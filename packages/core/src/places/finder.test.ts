import { common, create, geo } from "@tokuly/api";
import { describe, expect, it, vi } from "vitest";
import { foundPlaces, placeFinderQuery, placesAtRest } from "./finder";

const place = (id: string, ownerId: string, visibility = common.Visibility.FRIENDS) =>
  create(geo.PlaceSchema, { id, ownerId, visibility, name: id, center: { lat: 35, lng: 139 } });
const result = (found: geo.Place, distanceMeters?: number) =>
  create(geo.PlaceSearchResultSchema, { place: found, name: found.name, distanceMeters });
const area = create(geo.PlaceSearchResultSchema, {
  name: "渋谷区",
  address: "東京都",
  position: { lat: 35.66, lng: 139.7 },
});
const names = (found: readonly { name: string }[]) => found.map(({ name }) => name);

describe("the place finder", () => {
  it("lists places and names of areas, each with where it is", () => {
    const found = foundPlaces([result(place("cafe", "me"), 40), area], "me", { forOthers: false });
    expect(found[0]).toMatchObject({ placeId: "cafe", distanceMeters: 40 });
    expect(found[1]).toMatchObject({
      placeId: "",
      name: "渋谷区",
      address: "東京都",
      location: { lat: 35.66, lng: 139.7 },
    });
  });

  it("leaves a friend's place out only of what others will read", () => {
    const all = [
      result(place("mine", "me", common.Visibility.PRIVATE)),
      result(place("theirs", "aoi")),
      result(place("open", "aoi", common.Visibility.PUBLIC)),
    ];
    expect(names(foundPlaces(all, "me", { forOthers: true }))).toEqual(["mine", "open"]);
    expect(names(foundPlaces(all, "me", { forOthers: false }))).toEqual(["mine", "theirs", "open"]);
  });

  it("starts with my own places, the nearest first, then the others around", () => {
    const [far, near, plain] = [place("far", "me"), place("near", "me"), place("plain", "me")];
    const { mine, around } = placesAtRest(
      [plain, far, near],
      [result(near, 10), result(place("theirs", "aoi"), 20), result(far, 90)],
      "me",
      { forOthers: false },
    );
    expect(names(mine)).toEqual(["near", "far", "plain"]);
    expect(names(around)).toEqual(["theirs"]);
  });

  it("asks at about ten metres, and nothing without words or a position", () => {
    const searchPlaces = vi.fn(async () => create(geo.SearchPlacesResponseSchema));
    const client = () => ({ searchPlaces }) as never;
    expect(placeFinderQuery(client, "", null).enabled).toBe(false);
    const query = placeFinderQuery(client, "", { lat: 35.123456, lng: 139.98765 });
    expect(query.enabled).toBe(true);
    void query.queryFn({ signal: new AbortController().signal });
    expect(searchPlaces).toHaveBeenCalledWith(
      { query: "", near: { lat: 35.1235, lng: 139.9877 }, limit: 20 },
      expect.anything(),
    );
  });
});
