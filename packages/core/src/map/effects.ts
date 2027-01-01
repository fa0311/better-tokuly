import type { common, social } from "@tokuly/api";
import type { AnswerKey, Values } from "../answers";
import type { MAP_ANSWERS } from "./answers";
import { reactionForce, reactionLook } from "./reactions";

/**
 * What happens on the map between friends for a moment: what a pushed event shows, how strong it is
 * and how long it lasts, whether the phone buzzes, and what is said of it. Each app draws it over
 * its own map; the `factor` it hands over is how lively motion may be (`livelinessFactor`), and 0
 * where nothing moves: reduced motion asked for, a calm map, the replay of another day. The words
 * are said all the same.
 */
export type MapEffect =
  | { kind: "reaction"; reaction: social.MapReaction; direction: "incoming" | "outgoing" }
  | { kind: "knock"; from: common.UserSummary; count: number }
  | { kind: "buzz"; from: common.UserSummary }
  /** The viewer's own bump. */
  | { kind: "bump"; id: string; with: common.UserSummary; pairCount: number; placeName: string }
  /** A gift the viewer gave or got: said as soon as it is heard of. It flies when it can (`flight`). */
  | { kind: "gift"; way: "sent" | "received"; with: common.UserSummary }
  /**
   * Between two people of the map, without a word: a gift is said by itself, a bump of two others by
   * its notification. An end without a place (`null`) is the map's edge.
   */
  | {
      kind: "flight";
      what: "gift" | "bump";
      from: string | null;
      to: string | null;
    }
  /** The viewer walked where they had not been; a whole region is a feast. */
  | { kind: "newGround"; region: boolean }
  | { kind: "celebrate"; at?: { lat: number; lng: number } };

/**
 * The notification that comes with an effect whose words the map says (`effectWords`): while the map
 * is open, nothing else says it. `undefined`: it has none, or the map plays it without a word.
 */
const NOTIFIED_AS: Record<MapEffect["kind"], string | undefined> = {
  reaction: "social.map_reaction",
  knock: "social.knock",
  buzz: "social.buzz",
  bump: "social.bump",
  gift: "live.gift",
  flight: undefined,
  newGround: undefined,
  celebrate: undefined,
};
export const SAID_WITH_EFFECTS = Object.values(NOTIFIED_AS).filter((kind) => kind !== undefined);

/** What a pushed event of a friend's doing shows on the viewer's map, if anything. */
export function socialEffect(
  event: social.SocialEvent["event"],
  viewerId: string | undefined,
): MapEffect | undefined {
  switch (event.case) {
    case "mapReaction":
      return { kind: "reaction", reaction: event.value, direction: "incoming" };
    case "knock": {
      const { from, count } = event.value;
      return from && { kind: "knock", from, count: Math.max(1, count) };
    }
    case "buzz":
      return event.value.from && { kind: "buzz", from: event.value.from };
    case "bump":
      return bumpEffect(event.value, viewerId);
    default:
      return;
  }
}

/** Told by the push and by the answer to the viewer's own shake: one `id`, played once. */
export function bumpEffect(
  { id, participants, pairCount, placeName }: social.Bump,
  viewerId: string | undefined,
): (MapEffect & { kind: "bump" }) | undefined {
  const other = participants.find((participant) => participant.id !== viewerId);
  return other && { kind: "bump", id, with: other, pairCount, placeName };
}

/** What makes an effect one of a kind: heard twice, it plays once. A knock is a knock each time. */
export function effectId(effect: MapEffect): string | undefined {
  if (effect.kind === "bump") return effect.id;
  return effect.kind === "reaction" && effect.direction === "incoming"
    ? effect.reaction.id
    : undefined;
}

/** What is said of it (a line of `MAP_ANSWERS`) and about whom; nothing where something else says it. */
export function effectWords(
  effect: MapEffect,
  nameOf: (user: common.UserSummary | undefined) => string,
): { line: AnswerKey<typeof MAP_ANSWERS>; values: Values; user?: common.UserSummary } | undefined {
  switch (effect.kind) {
    case "reaction": {
      const { from } = effect.reaction;
      if (effect.direction === "outgoing") return;
      const reaction = reactionLook(effect.reaction).label;
      return { line: "reactions.received", values: { name: nameOf(from), reaction }, user: from };
    }
    case "knock":
      return {
        line: "reactions.knocked",
        values: { name: nameOf(effect.from), count: effect.count },
        user: effect.from,
      };
    case "buzz":
      return {
        line: "reactions.buzzed",
        values: { name: nameOf(effect.from) },
        user: effect.from,
      };
    case "bump": {
      const values = { name: nameOf(effect.with), count: effect.pairCount };
      return effect.placeName
        ? {
            line: "reactions.bumpedAt",
            values: { ...values, place: effect.placeName },
            user: effect.with,
          }
        : { line: "reactions.bumped", values, user: effect.with };
    }
    case "gift":
      return {
        line: effect.way === "sent" ? "happenings.gift.sent" : "happenings.gift.received",
        values: { name: nameOf(effect.with) },
        user: effect.with,
      };
    default:
      return;
  }
}

/**
 * One app's place for effects: whoever learns of one (the realtime sync, a button) emits it, and an
 * open map plays it and says its words. `emitEffect` answers whether a map took it: what the person
 * did on another page is then said there (`sayEffect`).
 */
export function effectHub(
  nameOf: (user: common.UserSummary | undefined) => string,
  say: (line: AnswerKey<typeof MAP_ANSWERS>, values: Values) => void,
) {
  const listeners = new Set<(effect: MapEffect) => void>();
  return {
    emitEffect(effect: MapEffect): boolean {
      for (const listener of listeners) listener(effect);
      return listeners.size > 0;
    },
    onEffect(listener: (effect: MapEffect) => void): () => void {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    /** What it is in words, for whom nothing moves too. */
    sayEffect(effect: MapEffect): void {
      const words = effectWords(effect, nameOf);
      if (words) say(words.line, words.values);
    },
  };
}

/** How long the phone buzzes and rests, in turns. Meant to be felt, calm map or not. */
export function effectVibration({ kind }: MapEffect): number[] | undefined {
  if (kind === "buzz") return [120, 60, 120, 60, 240];
  return kind === "bump" ? [200] : undefined;
}

/** How the whole map shakes: the places it goes through, evenly, and for how long. */
export interface Shake {
  through: readonly { x: number; y: number }[];
  lastsMs: number;
}

export function effectShake(effect: MapEffect, factor: number): Shake | undefined {
  if (factor === 0) return;
  if (effect.kind === "knock") return shakeOf(Math.min(8, effect.count), 7);
  return effect.kind === "buzz" ? shakeOf(10, 12) : undefined;
}

function shakeOf(times: number, strength: number): Shake {
  const swings = Array.from({ length: times * 2 }, (_, index) => {
    const way = index % 2 ? -1 : 1;
    return { x: way * strength, y: -way * strength * 0.4 };
  });
  const still = { x: 0, y: 0 };
  return { through: [still, ...swings, still], lastsMs: Math.min(2400, 220 * times + 200) };
}

/** Livelier is more and slower, up to a point; what moves at all is long enough to be seen. */
const howMany = (count: number, factor: number) => Math.round(count * Math.min(1.4, factor));
const howLong = (ms: number, factor: number) => ms * Math.max(0.6, factor);

type Size = Pick<Flying, "size" | "pictureSize">;

/** The most a client draws what flies larger than its size: at the top of its arc it swells. */
const SWELLS = 1.3;

/** From its middle to as far as it reaches, swollen and however it is turned. */
const halfOf = ({ size, pictureSize }: Size) => Math.max(size, pictureSize) * SWELLS * Math.SQRT1_2;

/**
 * The highest the middle of what flies may be, all of it, swollen and however it is turned, under what
 * is said at the top of the map, which reaches down to `clear`. Whoever is not on the map throws from
 * there, and is thrown at there.
 */
export const flightEdge = ({ size, pictureSize }: Size, clear: number): number =>
  clear + halfOf({ size, pictureSize });

/** How high the arc of what flies goes: `lift` over the higher of its two ends, no higher than its edge. */
export const flightTop = (
  what: Size,
  from: { y: number },
  to: { y: number },
  lift: number,
  clear: number,
): number => Math.max(flightEdge(what, clear), Math.min(from.y, to.y) - 60 - lift);

/** What of the map's height nothing covers: under what stands at its top, over what stands at its foot. */
export interface Room {
  top: number;
  bottom: number;
}

/**
 * How high one lands that leans to `lean` (-0.5 to 0.5) of how far they part at their end. With less room
 * than that on a side they all part by less there; where the person stands at its edge or outside it, they
 * land on them and lean only the other way.
 */
export const flightLanding = (
  what: Pick<Flying, "size" | "pictureSize" | "apart">,
  to: { y: number },
  lean: number,
  { top, bottom }: Room,
): number => {
  const most = what.apart / 6;
  const room = lean < 0 ? to.y - flightEdge(what, top) : bottom - halfOf(what) - to.y;
  return to.y + 2 * lean * Math.min(most, Math.max(0, room));
};

/** How much higher than its way a piece of confetti is thrown. */
const TOSSED = 40;

/**
 * How high a piece of confetti that bursts out of `at` goes, whose way leads `down` from there (up: less
 * than nothing). With less room under what is said at the top of the map they all go up by less, so that
 * the burst keeps its shape; where it bursts over that edge, nothing goes up.
 */
export const burstTop = (
  { size, reach }: Pick<Confetti, "size" | "reach">,
  at: { y: number },
  down: number,
  clear: number,
): number => {
  const way = down - TOSSED;
  if (way >= 0) return at.y + way;
  // A glyph is drawn up to half again as wide as its size.
  const room = Math.max(0, at.y - flightEdge({ size, pictureSize: size * 1.5 }, clear));
  return at.y + way * Math.min(1, room / (reach[1] + TOSSED));
};

/** What flies from one place to another. */
export interface Flying {
  /** One for each that flies, in the order they start. */
  glyphs: readonly string[];
  /** How far they part on the way; at the end they are together within a third of it. */
  apart: number;
  size: number;
  /** Of a thrown stamp's picture (`stampPicture`), which every third becomes once it is there. */
  pictureSize: number;
  /** One starts this long after the one before. */
  everyMs: number;
  /** How long each is on its way. */
  lastsMs: number;
}

function flying(glyphs: readonly string[], force: number, factor: number): Flying | undefined {
  if (factor === 0) return;
  return {
    glyphs: repeated(glyphs, howMany(5 + force * 4, factor)),
    apart: 3 * (40 + force * 14),
    size: 31 + force * 4,
    pictureSize: 61 + force * 4,
    everyMs: 55,
    lastsMs: howLong(1550, factor),
  };
}

const repeated = (glyphs: readonly string[], count: number) =>
  Array.from({ length: count }, (_, index) => glyphs[index % glyphs.length] ?? "");

export const reactionFlying = (reaction: social.MapReaction, factor: number) =>
  flying(reactionLook(reaction).glyphs, reactionForce(reaction), factor);

/** Whether the one at this place in the row flies as the picture, where there is one. */
export const fliesAsPicture = (index: number) => index % 3 === 0;

export const giftFlying = (factor: number) => flying(["🎁", "🪙", "✨"], 3, factor);
/** Of two friends who met; it goes both ways. */
export const bumpFlying = (factor: number) => flying(["🤝", "💥", "✨"], 2, factor);
/** Up from the viewer's own feet. */
export const stepsFlying = (factor: number) => flying(["👣", "✨"], 1, factor);

/** What bursts out of one place: a bump, an arrival, a region reached. */
export interface Confetti {
  glyphs: readonly string[];
  size: number;
  /** How far they get, at least and at most. */
  reach: readonly [number, number];
  lastsMs: number;
}

export function confetti(factor: number): Confetti | undefined {
  if (factor === 0) return;
  return {
    glyphs: repeated(["🎉", "✨", "🎊", "⭐", "💜", "💚"], howMany(22, factor)),
    size: 24,
    reach: [80, 240],
    lastsMs: howLong(1400, factor),
  };
}
