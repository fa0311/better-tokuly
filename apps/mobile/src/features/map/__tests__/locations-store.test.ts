import { create, geo } from "@tokuly/api";
import { useLocations } from "../locations-store";

const pin = (userId: string) =>
  create(geo.FriendLocationSchema, { userId, position: { lng: 139, lat: 35 } });
const there = () => Object.keys(useLocations.getState().friends).sort();

beforeEach(() => {
  jest.useFakeTimers();
  useLocations.getState().clear();
});
afterEach(() => jest.useRealTimers());

it("puts what the server pushes together on the map together", () => {
  let changes = 0;
  const off = useLocations.subscribe(() => {
    changes += 1;
  });
  for (let index = 0; index < 60; index++) useLocations.getState().upsert(pin(`friend-${index}`));
  expect(there()).toEqual([]);
  jest.advanceTimersByTime(16);
  expect(there()).toHaveLength(60);
  expect(changes).toBe(1);
  off();
});

it("takes someone off at once, and a pin that came before does not bring them back", () => {
  const { upsert, remove } = useLocations.getState();
  upsert(pin("aoi"));
  upsert(pin("ren"));
  remove("aoi", 1n);
  expect(there()).toEqual(["ren"]);
  jest.advanceTimersByTime(100);
  expect(there()).toEqual(["ren"]);
});

it("brings nobody onto the next account's map", () => {
  useLocations.getState().upsert(pin("aoi"));
  useLocations.getState().clear();
  jest.advanceTimersByTime(100);
  expect(there()).toEqual([]);
});
