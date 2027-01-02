import { expect, test } from "vitest";
import { flightMs } from "./flight";

const SHIBUYA = { lat: 35.6595, lng: 139.7005, zoom: 15 };
const east = (metres: number, zoom = 15) => ({
  ...SHIBUYA,
  lng: SHIBUYA.lng + metres / 90_400,
  zoom,
});

test("a flight takes longer the longer its way is", () => {
  const ways = [2_000, 4_000, 8_000].map((metres) => flightMs(SHIBUYA, east(metres), 900));
  expect(ways[0]).toBeGreaterThan(600);
  expect(ways[1]).toBeGreaterThan(ways[0] as number);
  expect(ways[2]).toBeGreaterThan(ways[1] as number);
  expect(ways[2]).toBeLessThan(2000);
});

test("next door is as quick as it always was, and the other end of the country is not waited for", () => {
  expect(flightMs(SHIBUYA, SHIBUYA, 900)).toBe(600);
  expect(flightMs(SHIBUYA, east(150), 900)).toBe(600);
  expect(flightMs(SHIBUYA, { lat: 34.6937, lng: 135.5023, zoom: 15 }, 900)).toBe(2000);
});

test("there and back take the same time, and so does a flight that only comes closer", () => {
  const far = east(3_000, 13);
  expect(flightMs(SHIBUYA, far, 900)).toBeCloseTo(flightMs(far, SHIBUYA, 900), -1);
  expect(flightMs({ ...SHIBUYA, zoom: 10 }, SHIBUYA, 900)).toBeCloseTo(
    (1000 * Math.log(32)) / 1.42 / 1.6,
    -1,
  );
});
