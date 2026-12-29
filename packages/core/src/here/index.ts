import { DROP_PICTURES_MAX, DROP_TEXT_MAX } from "../drops/rules";
import type { MapPoint } from "../map/address";
import type { NotePlace } from "../notes/place";
import { charCount, NOTE_MAX_CHARS } from "../notes/text";
import { CHECK_IN_MESSAGE_MAX } from "../places/rules";
import { codePoints, serverTrim } from "../text-rules";

export { FOUND, type PlaceChoice, placeChoices } from "./choices";

/**
 * "I'm here": the one form in both apps for what is left at a place. The place, a text, pictures, a
 * stamp and people are given once; then the person chooses what it becomes, one or several of
 * these. Each stays a thing of its own, made by its own call of the server, with who sees it asked
 * per kind.
 */
export const HERE_KINDS = ["checkIn", "note", "drop"] as const;

export type HereKind = (typeof HERE_KINDS)[number];

/** Where it is: a place, a point somebody named, or a bare spot. */
export interface HereSpot extends MapPoint {
  placeId?: string;
  name?: string;
  /** `false` for someone else's place for friends: it is not passed on (`mayNamePlace`). */
  named?: boolean;
}

/** What can be left there: a place that is not passed on takes a check-in only, as its sheet offers. */
export const kindsAt = (spot: HereSpot | undefined): readonly HereKind[] =>
  spot?.named === false ? ["checkIn"] : HERE_KINDS;

const inOrder = (kinds: Iterable<HereKind>): HereKind[] => {
  const asked = new Set(kinds);
  return HERE_KINDS.filter((kind) => asked.has(kind));
};

/** `kinds` with `kind` put in, or taken out. */
export const withKind = (kinds: readonly HereKind[], kind: HereKind): HereKind[] =>
  inOrder(kinds.includes(kind) ? kinds.filter((each) => each !== kind) : [...kinds, kind]);

/** The kinds kept with words that were not sent; none when nothing of the kind was kept. */
export function keptKinds(kept: readonly string[] | undefined): HereKind[] | undefined {
  const kinds = HERE_KINDS.filter((kind) => kept?.includes(kind));
  return kinds.length > 0 ? kinds : undefined;
}

// ── Leaving it ──

/** What was put into the form besides its words and what is set by one tap. */
export interface HereBesides {
  pictures: number;
  stamp: unknown;
  /** Who is there, and who a drop is for. */
  people: number;
  /** A place that was looked for, for all of it or for the note. */
  placeFound: boolean;
  poll: unknown;
  scheduleAt: unknown;
}

/**
 * Whether leaving loses something. The words come back with the kinds chosen for them, so they are
 * not asked about; the rest is kept nowhere. Once one kind is made the words are not kept either:
 * what is left to make would go with them.
 */
export const losesOnLeaving = (
  { pictures, stamp, people, placeFound, poll, scheduleAt }: HereBesides,
  words: { text: string; kept: boolean },
): boolean =>
  pictures > 0 ||
  people > 0 ||
  placeFound ||
  stamp !== undefined ||
  poll !== undefined ||
  scheduleAt !== undefined ||
  (!words.kept && words.text.trim() !== "");

// ── The one text ──

/** How much of a text each takes, counted as its own server rule counts. */
export const HERE_TEXT_MAX: Readonly<Record<HereKind, number>> = {
  checkIn: CHECK_IN_MESSAGE_MAX,
  note: NOTE_MAX_CHARS,
  drop: DROP_TEXT_MAX,
};

const lengthFor = (kind: HereKind, text: string) =>
  kind === "note" ? charCount(text.trim()) : codePoints(serverTrim(text));

/** The chosen kind that takes the least text, which is what the field says. */
const shortestOf = (kinds: readonly HereKind[]): HereKind | undefined =>
  [...kinds].sort((a, b) => HERE_TEXT_MAX[a] - HERE_TEXT_MAX[b])[0];

/**
 * How long a text the field says it takes: what the kinds still to be made leave, once all are made
 * what they left, and of none chosen the shortest of those on offer.
 */
export function textMaxOf(
  chosen: readonly HereKind[],
  outcome: HereOutcome,
  offered: readonly HereKind[],
): number | undefined {
  const left = leftToMake(chosen, outcome);
  const shortest = shortestOf(left.length > 0 ? left : chosen.length > 0 ? chosen : offered);
  return shortest && HERE_TEXT_MAX[shortest];
}

/** The first chosen kind the text is too long for. */
export const tooLongFor = (text: string, kinds: readonly HereKind[]): HereKind | undefined =>
  inOrder(kinds).find((kind) => lengthFor(kind, text) > HERE_TEXT_MAX[kind]);

// ── The one row of pictures ──

type PictureKind = "image" | "video";

/**
 * Which kinds carry the picture at `index` of the row: a note all of them, a drop the first few
 * pictures and no video, a check-in none.
 */
export function carriedBy(picture: PictureKind, index: number): readonly HereKind[] {
  return picture === "image" && index < DROP_PICTURES_MAX ? ["note", "drop"] : ["note"];
}

// ── Making them ──

/** The place as a note takes it, `filledIn` when nobody named the spot (`placeTag`). */
export const notePlaceAt = (spot: HereSpot | undefined): NotePlace | undefined =>
  spot && {
    placeId: spot.placeId,
    name: spot.name ?? "",
    lat: spot.lat,
    lng: spot.lng,
    filledIn: !spot.name,
  };

/** What became of each kind asked for; one not in it has not been tried since it was changed. */
export type HereOutcome = Partial<Record<HereKind, { made: true } | { made: false; why: unknown }>>;

export const isMade = (outcome: HereOutcome, kind: HereKind): boolean =>
  outcome[kind]?.made === true;

/** What is still to be made of `kinds`: never again what was made. */
export const leftToMake = (kinds: readonly HereKind[], outcome: HereOutcome): HereKind[] =>
  inOrder(kinds).filter((kind) => !isMade(outcome, kind));

/**
 * Makes each of `kinds` that is not made yet, one after another. One that fails keeps none of the
 * others from being made and takes none back: the outcome says which is which, and the same call
 * again tries what is left. A maker that answers `false` stopped without a word (another account
 * took over): nothing after it is tried.
 */
export async function makeHere(
  kinds: readonly HereKind[],
  before: HereOutcome,
  make: Readonly<Record<HereKind, () => Promise<boolean>>>,
): Promise<{ outcome: HereOutcome; stopped: boolean }> {
  const outcome: HereOutcome = { ...before };
  for (const kind of leftToMake(kinds, before)) {
    try {
      if (!(await make[kind]())) return { outcome, stopped: true };
      outcome[kind] = { made: true };
    } catch (why) {
      outcome[kind] = { made: false, why };
    }
  }
  return { outcome, stopped: false };
}
