import { QueryClient, QueryObserver } from "@tanstack/query-core";
import { create, geo } from "@tokuly/api";
import { expect, it, vi } from "vitest";
import {
  onTheMapChoice,
  postedPlaceQuery,
  postedPlaceRefusal,
  postedPlaceStartsOff,
  postingFixQuery,
} from "./posted-place";

it("says why what is posted now is not on the map, as the server told", async () => {
  const { READY, NO_POSITION, MOCKED, STARTS_OFF } = geo.PostedPlace;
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
  expect(postedPlaceRefusal(await told(MOCKED))).toBe("onTheMap.mocked");
  // The app that made it up may be off by now: the first fix tells.
  expect(postedPlaceRefusal(MOCKED, true)).toBe("onTheMap.looking");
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

it("sends a place only where the setting, the server and the person agree", () => {
  const { READY, NO_POSITION, STARTS_OFF } = geo.PostedPlace;
  const choice = (setting: boolean | undefined, data?: geo.PostedPlace, chosen?: boolean) =>
    onTheMapChoice({ setting, place: { data, isPending: data === undefined }, chosen });
  expect(choice(true, READY)).toMatchObject({ onMap: true, offered: true });
  expect(choice(true, READY, false).onMap).toBe(false);
  // Not known yet, or nothing to choose: nothing is sent.
  expect(choice(undefined)).toMatchObject({ onMap: false, offered: undefined });
  expect(choice(true)).toMatchObject({ onMap: false, offered: undefined });
  expect(choice(false, undefined, true)).toMatchObject({ onMap: false, offered: false });
  // Hidden from everybody: off until they turn it on for this one.
  expect(choice(true, STARTS_OFF)).toMatchObject({ onMap: false, startedOff: true });
  expect(choice(true, STARTS_OFF, true)).toMatchObject({ onMap: true, startedOff: false });
  expect(choice(true, NO_POSITION, true)).toMatchObject({ onMap: false });
  // The first fix is on its way: it is only looking, and still sends nothing.
  expect(
    onTheMapChoice({
      setting: true,
      place: { data: NO_POSITION, isPending: false },
      looking: true,
      chosen: undefined,
    }),
  ).toMatchObject({ onMap: false, refused: "onTheMap.looking" });
});
