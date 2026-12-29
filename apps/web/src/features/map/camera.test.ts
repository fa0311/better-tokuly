import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { onMoveStart, takeAim, useFlyTo } from "./camera";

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
