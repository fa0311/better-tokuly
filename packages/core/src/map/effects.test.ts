import { create } from "@bufbuild/protobuf";
import { social } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  confetti,
  effectHub,
  effectId,
  effectShake,
  effectVibration,
  effectWords,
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

  it("throws a stamp's picture only where the reaction brings one", () => {
    const kind = social.MapReactionKind.STAMP;
    const stampOf = (stamp: object) =>
      reactionFlying(create(social.MapReactionSchema, { kind, intensity: 1, stamp }), 1)?.stamp?.id;
    expect(stampOf({ id: "s", imageUrl: "/s.webp" })).toBe("s");
    // As it is received: the id alone.
    expect(stampOf({ id: "s" })).toBeUndefined();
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
