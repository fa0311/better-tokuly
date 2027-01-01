import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { onMoveStart, roomOf, takeAim, useFlyTo } from "./camera";

vi.mock("./map-view", () => ({
  fitMapToPoints: vi.fn(),
  useMap: () => ({ getZoom: () => 15, flyTo: vi.fn(), jumpTo: vi.fn() }),
}));

const PLACE = { lng: 139.7, lat: 35.7, zoom: 16 };

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("window", { matchMedia: () => ({ matches: false }) });
  vi.stubGlobal("document", { documentElement: { dataset: {} } });
  useFlyTo()(PLACE.lng, PLACE.lat, PLACE.zoom);
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("lands in what is left free, whatever changes during the flight", () => {
  expect(takeAim(0)).toMatchObject(PLACE);
  expect(takeAim(-100)).toMatchObject(PLACE);
});

it("stays where it landed when only the top changes, and lands again beside a sheet that comes late", () => {
  vi.advanceTimersByTime(2000);
  expect(takeAim(0)).toBeNull();
  expect(takeAim(300)).toMatchObject(PLACE);
});

it("stays once the sheet has closed or somebody moved the map", () => {
  vi.advanceTimersByTime(2000);
  expect(takeAim(-300)).toBeNull();
  expect(takeAim(300)).toBeNull();
  useFlyTo()(PLACE.lng, PLACE.lat, PLACE.zoom);
  onMoveStart({});
  expect(takeAim(300)).toBeNull();
});

it("looks at one pin in the middle of what is free, and under the tabs where a sheet leaves little", () => {
  const spot = (height: number, padding: { top: number; bottom: number }) => {
    const { onPin } = roomOf(height, { ...padding, left: 0, right: 0 }, 116);
    return (onPin.top + height - onPin.bottom) / 2;
  };
  expect(spot(844, { top: 190, bottom: 84 })).toBe(475);
  // A reel on a phone of 360 x 640: 110 of the pin stand above the spot.
  expect(spot(640, { top: 58, bottom: 402 })).toBe(226);
  // No room for it between the two: as low as the sheet lets it.
  expect(spot(560, { top: 0, bottom: 380 })).toBe(168);
});
