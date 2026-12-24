import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { create, geo } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import {
  postedPlaceQuery,
  postedPlaceRefusal,
  postedPlaceStartsOff,
  postingFixQuery,
} from "./posted-place";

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

it("asks again once a fresh position is there, and is only looking until then", async () => {
  const { READY, NO_POSITION } = geo.PostedPlace;
  let postedPlace: geo.PostedPlace = NO_POSITION;
  const queries = new QueryClient();
  const place = new QueryObserver(
    queries,
    postedPlaceQuery(
      () =>
        ({
          getMyLocation: async () => create(geo.GetMyLocationResponseSchema, { postedPlace }),
        }) as never,
    ),
  );
  const stop = place.subscribe(() => {});
  await vi.waitFor(() => expect(place.getCurrentResult().data).toBe(NO_POSITION));
  expect(postedPlaceRefusal(NO_POSITION, true)).toBe("onTheMap.looking");
  await queries.fetchQuery(
    postingFixQuery(async () => {
      postedPlace = READY;
    }),
  );
  expect(place.getCurrentResult().data).toBe(READY);
  // No fix to give: the last position stands.
  await expect(
    queries.fetchQuery(postingFixQuery(() => Promise.reject(new Error("no fix")))),
  ).resolves.toBe(true);
  stop();
});
