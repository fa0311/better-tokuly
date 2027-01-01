import { create } from "@bufbuild/protobuf";
import { social } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  burstTop,
  confetti,
  effectHub,
  effectId,
  effectShake,
  effectVibration,
  effectWords,
  flightEdge,
  flightLanding,
  flightTop,
  type MapEffect,
  reactionFlying,
  socialEffect,
} from "./effects";

const aoi = { id: "aoi", displayName: "Aoi" };
const nameOf = (user: { displayName: string } | undefined) => user?.displayName ?? "";
const told = (event: Parameters<typeof create<typeof social.SocialEventSchema>>[1]) =>
  socialEffect(create(social.SocialEventSchema, event).event, "me") as MapEffect;

const knock = (count: number) => told({ event: { case: "knock", value: { from: aoi, count } } });
const buzz = told({ event: { case: "buzz", value: { from: aoi } } });

describe("what a friend does on the viewer's map", () => {
  it("shakes it for a knock, longer with more of them, and harder for a buzz", () => {
    const [one, many] = [effectShake(knock(1), 1), effectShake(knock(20), 1)];
    expect(one?.lastsMs).toBe(420);
    expect(many?.lastsMs).toBe(1960);
    expect(Math.max(...(one?.through ?? []).map(({ x }) => x))).toBe(7);
    expect(Math.max(...(effectShake(buzz, 1)?.through ?? []).map(({ x }) => x))).toBe(12);
    // It ends where it began.
    for (const at of [one?.through[0], one?.through.at(-1)]) expect(at).toEqual({ x: 0, y: 0 });
  });

  it("moves nothing where less motion is asked for, and is said and felt all the same", () => {
    expect(effectShake(buzz, 0)).toBeUndefined();
    expect(confetti(0)).toBeUndefined();
    expect(reactionFlying(create(social.MapReactionSchema, { intensity: 5 }), 0)).toBeUndefined();
    expect(effectWords(buzz, nameOf)).toMatchObject({
      line: "reactions.buzzed",
      values: { name: "Aoi" },
    });
    expect(effectVibration(buzz)).toBeDefined();
    expect(effectVibration(knock(3))).toBeUndefined();
  });

  it("throws more the harder it was thrown", () => {
    const thrown = (intensity: number) =>
      reactionFlying(create(social.MapReactionSchema, { intensity }), 1)?.glyphs.length;
    expect([thrown(1), thrown(5)]).toEqual([9, 25]);
  });

  it("says a bump with its place where there is one, and is one bump however often it is told", () => {
    const bump = (placeName: string) =>
      told({
        event: { case: "bump", value: { id: "b", participants: [{ id: "me" }, aoi], placeName } },
      });
    expect(effectWords(bump("駅"), nameOf)?.line).toBe("reactions.bumpedAt");
    expect(effectWords(bump(""), nameOf)?.line).toBe("reactions.bumped");
    expect(effectId(bump(""))).toBe("b");
    expect(effectId(knock(1))).toBeUndefined();
  });

  it("does not say one's own throw as received", () => {
    const reaction = create(social.MapReactionSchema, { id: "r", toUserId: "aoi" });
    const mine = { kind: "reaction", reaction, direction: "outgoing" } as const;
    expect(effectWords(mine, nameOf)).toBeUndefined();
    expect(effectId(mine)).toBeUndefined();
  });
});

describe("where an effect is told", () => {
  it("is a map that is open, and otherwise whoever emitted it says it", () => {
    const said: unknown[] = [];
    const hub = effectHub(
      () => "Aoi",
      (line, values) => said.push([line, values]),
    );
    expect(hub.emitEffect(knock(2))).toBe(false);
    const heard: unknown[] = [];
    const off = hub.onEffect((effect) => heard.push(effect));
    expect([hub.emitEffect(knock(2)), heard.length]).toEqual([true, 1]);
    off();
    expect(hub.emitEffect(knock(2))).toBe(false);
    hub.sayEffect(knock(2));
    expect(said).toEqual([["reactions.knocked", { name: "Aoi", count: 2 }]]);
  });
});

it("flies in an arc over both ends, under what is said at the top of the map", () => {
  const what = { size: 30, pictureSize: 60 };
  expect(flightTop(what, { y: 500 }, { y: 400 }, 20, 100)).toBe(320);
  // The largest that flies is free of it whole: 78 across when swollen, and turned onto its corner.
  const edge = 100 + Math.hypot(78, 78) / 2;
  expect(flightEdge(what, 100)).toBeCloseTo(edge);
  expect(flightTop(what, { y: 150 }, { y: 400 }, 20, 100)).toBeCloseTo(edge);
});

it("lands around whom it goes to, as far as there is room over and under them", () => {
  const what = { size: 30, pictureSize: 60, apart: 300 };
  const half = Math.hypot(78, 78) / 2;
  const landing = (y: number, lean: number, bottom = 800) =>
    flightLanding(what, { y }, lean, { top: 100, bottom });
  expect([landing(400, -0.5), landing(400, 0), landing(400, 0.5)]).toEqual([350, 400, 450]);
  // Under what is said at the top and over the toasts at the foot, whole; the closer, the less they part.
  expect(landing(180, -0.5)).toBeCloseTo(100 + half);
  expect(landing(180, -0.25)).toBeCloseTo((180 + 100 + half) / 2);
  expect(landing(400, 0.5, 480)).toBeCloseTo(480 - half);
  // Whoever stands outside that room is hit all the same.
  expect([landing(120, -0.5), landing(120, 0.5)]).toEqual([120, 170]);
  expect([landing(470, -0.5, 480), landing(470, 0.5, 480)]).toEqual([420, 470]);
});

it("bursts under what is said at the top of the map, the higher pieces still the higher", () => {
  const what = { size: 24, reach: [80, 240] } as const;
  const top = (y: number, down: number) => burstTop(what, { y }, down, 100);
  // With room, each goes its whole way.
  expect([top(600, -240), top(600, 0), top(600, 240)]).toEqual([320, 560, 800]);
  // With less, the highest is free of the words whole, however it is turned, and the rest keep their order.
  const edge = flightEdge({ size: 24, pictureSize: 36 }, 100);
  expect(top(300, -240)).toBeCloseTo(edge);
  expect(top(300, -120)).toBeGreaterThan(edge);
  expect(top(300, 240)).toBe(500);
  // Whoever stands over the edge is where it bursts all the same; nothing goes higher.
  expect(top(120, -240)).toBeCloseTo(120);
  expect(top(120, 100)).toBe(180);
});
