import { describe, expect, it } from "vitest";
import type { Drawn, PinHost } from "../layout";
import type { Happening } from "../model";
import { agoText, echoPlace } from "./place";

const CARD = { width: 200, height: 56 };
const thing = {
  id: "activity:a",
  kind: "post",
  at: { lat: 400, lng: 180 },
  user: { id: "aoi" },
} as unknown as Happening;
const pin = (id: string, x: number, y: number): PinHost => ({
  id,
  memberIds: [id],
  x,
  y,
  size: 44,
});
const bubble = (key: string, x: number, y: number) => ({ key, form: "bubble", x, y }) as Drawn;
const place = (more: Partial<Parameters<typeof echoPlace>[0]> = {}) =>
  echoPlace({
    thing,
    viewerId: "me",
    drawn: [],
    hosts: [],
    project: ({ lat, lng }) => ({ x: lng, y: lat }),
    width: 390,
    height: 800,
    covered: [{ top: 0, right: 390, bottom: 120 }],
    buttons: 70,
    card: CARD,
    ...more,
  });

describe("where an echo's card stands", () => {
  it("is over its spot, whole on the map, with its tail at the spot", () => {
    expect(place()).toMatchObject({ form: "echo", x: 180, y: 400 - 8 - 28, above: 36, aside: 0 });
    const moved = place({ thing: { ...thing, at: { lat: 400, lng: 40 } } });
    expect(moved).toMatchObject({ x: 108, aside: 68 });
  });

  it("is over the viewer's own pin, and what stands on it, when they stand there", () => {
    const own = pin("me", 180, 350);
    expect(place({ hosts: [own] })?.y).toBe(350 - 22 - 8 - 28);
    const drawn = [bubble("pin:me", 180, 290)];
    expect(place({ hosts: [own], drawn })?.y).toBe(290 - 26 - 8 - 28);
  });

  it("is nowhere while somebody's pin or bubble would be covered, or the spot is not in view", () => {
    expect(place({ hosts: [pin("aoi", 240, 360)] })).toBeNull();
    expect(place({ drawn: [bubble("place:x", 120, 350)] })).toBeNull();
    expect(place({ hosts: [pin("aoi", 180, 250)] })).not.toBeNull();
    expect(place({ thing: { ...thing, at: { lat: 170, lng: 180 } } })).toBeNull();
    expect(place({ thing: { ...thing, at: { lat: 900, lng: 180 } } })).toBeNull();
    expect(place({ thing: { ...thing, at: { lat: 400, lng: -200 } } })).toBeNull();
    expect(place({ width: 220 })).toBeNull();
  });
});

it("says the day only of what comes again on it", () => {
  const t = (key: string, { count }: { count: number }) => `${key} ${count}`;
  expect(agoText(t, { unit: "years", count: 1, sameDay: true })).toBe("echo.sameDay.years 1");
  expect(agoText(t, { unit: "days", count: 6, sameDay: false })).toBe("echo.ago.days 6");
});
