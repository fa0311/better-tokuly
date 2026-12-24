import { QueryClient } from "@tanstack/query-core";
import { create, geo } from "@tokuly/api";
import { expect, it } from "vitest";
import { postedPlaceQuery, postedPlaceRefusal, postedPlaceStartsOff } from "./posted-place";

it("says why what is posted now is not on the map, as the server told", async () => {
  const { READY, NO_POSITION, STARTS_OFF } = geo.PostedPlace;
  const told = (postedPlace: geo.PostedPlace) =>
    new QueryClient().fetchQuery(
      postedPlaceQuery(
        () =>
          ({
            getMyLocation: async () => create(geo.GetMyLocationResponseSchema, { postedPlace }),
          }) as never,
      ),
    );
  expect(postedPlaceRefusal(await told(NO_POSITION))).toBe("onTheMap.noPosition");
  expect(postedPlaceRefusal(await told(READY))).toBeUndefined();
  expect(postedPlaceRefusal(await told(STARTS_OFF))).toBeUndefined();
  expect(postedPlaceStartsOff(await told(STARTS_OFF))).toBe(true);
  expect(postedPlaceStartsOff(await told(READY))).toBe(false);
});

it("keeps the choice open while nothing is known", () => {
  expect(postedPlaceRefusal(undefined)).toBeUndefined();
  expect(postedPlaceStartsOff(undefined)).toBe(false);
  expect(postedPlaceRefusal(geo.PostedPlace.UNSPECIFIED)).toBeUndefined();
});
