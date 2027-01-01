/**
 * Where toasts may hang beside the field that somebody types in: the same rule on every client. Lengths are
 * counted from the edge the toasts hang from, in the direction they open: a client whose toasts stand at the
 * bottom counts from there upwards.
 */

/** Less than this between two things holds no toast. */
export const A_TOAST = 80;

/** What a toast with a button takes, with the edges of two that wait behind it and what is left free over it. */
export const A_WHOLE_TOAST = 128;

/** Three toasts spread out, each with its button or a second line, and what is between them. */
export const THREE_TOASTS = 3 * 112;

/** What the card of a celebration takes (a badge, a level). */
export const A_CARD = 300;

/** How many toasts show (more than one: `2`), whether a celebration's card is up, and whether toasts give way to one. */
export interface Company {
  toasts: number;
  card: boolean;
  behind: boolean;
}
export const ALONE: Company = { toasts: 0, card: false, behind: false };

/** `last`, after toasts or the card came or went. Toasts that came while a card was up stay behind each other. */
export function companyNow(
  last: Company,
  { toasts = last.toasts, card = last.card }: Partial<Company>,
): Company {
  return { toasts, card, behind: card || (toasts > 0 && last.behind) };
}

/**
 * Toasts that hang from `from` and open downwards, and the card of a celebration under them, down to `end`: whether
 * the toasts are spread out, which takes `three` for the most that show at once and leaves each one's button free, and
 * where the card begins. Where there is room for `both`, neither asks whether the other is there. Where there is not,
 * whichever came first has it and nothing moves: toasts stand behind each other while a card is up (`behind`), and a
 * card waits while several are spread out (`cardWaits`). Where not even that is left, the card stays on the screen.
 */
export function toastsOverCard(
  from: number,
  end: number,
  three: number,
  behind: boolean,
): { spread: boolean; both: boolean; card: number } {
  const room = end - from;
  const both = room >= three + A_CARD;
  const card = Math.min(both ? three : A_WHOLE_TOAST, Math.max(0, room - A_CARD));
  return { spread: both || (room >= three && !behind), both, card: from + card };
}

/** Whether a card that would come now waits until the toasts have gone; under a single one it has its place. */
export const cardWaits = (
  { toasts, card }: Company,
  { spread, both }: { spread: boolean; both: boolean },
): boolean => !card && toasts > 1 && spread && !both;

/** What a field or a control takes of the way: `top` is its nearer end. */
export interface Stretch {
  top: number;
  bottom: number;
}

/**
 * How far down reaches what stands under each other from `start`, with no room for a toast between: what a page has at
 * its top (its header, then the tabs, the search field and the chips its list begins with). What hangs from the top
 * hangs under all of it. What runs down a `side` of the screen leaves the rest free.
 */
export function endOf(start: number, parts: readonly (Stretch & { side?: number })[]): number {
  let end = start;
  for (const part of [...parts].sort((a, b) => a.top - b.top))
    if (part.side === undefined && part.top < end + A_TOAST) end = Math.max(end, part.bottom);
  return end;
}

/**
 * Where toasts hang that would hang from `start`, and where the room for them ends: past the field that is typed
 * in, where it leaves them no room before it. One that fills all there is up to `floor` has them on it.
 */
export function clearOfField(
  start: number,
  floor: number,
  field: Stretch | undefined,
): { from: number; end: number } {
  if (!field || field.bottom <= start) return { from: start, end: floor };
  if (field.top - start >= A_WHOLE_TOAST) return { from: start, end: field.top };
  if (floor - field.bottom >= A_TOAST) return { from: field.bottom, end: floor };
  return { from: start, end: field.top > start ? field.top : floor };
}

/**
 * Where toasts that take `needs` hang in the room from `from` to `end` so that they lie on none of `controls`: the
 * first room between them, and `from` where there is none.
 */
export function betweenControls(
  from: number,
  end: number,
  needs: number,
  controls: readonly Stretch[],
): number {
  let at = from;
  for (const { top, bottom } of [...controls].sort((a, b) => a.top - b.top)) {
    if (top - at >= needs) break;
    at = Math.max(at, bottom);
  }
  return end - at >= needs ? at : from;
}

/** What toasts and a card keep off, as each client finds it. */
export interface InTheWay {
  /** How far up from the bottom edge the open sheets and the cards there reach (0 with none). */
  sheet: number;
  /** From the first urgent surface's top to the last one's bottom. */
  urgent: Stretch | null;
  /** Where what sticks to the top of the page ends, for the toasts that show; 0: nothing does. */
  top: number;
  /** The same for what comes now. */
  next: number;
}

/** Below this much room above a sheet, toasts would lie on the page's own header: they go to the top. */
const ROOM_ABOVE_SHEET = 200;
/** What stands on the bottom and is no higher than this (a floating card) leaves room to spread out. */
const LOW_SHEET = 280;
/** Between a toast and what it keeps off. */
export const GAP = 12;
/** A toast of two lines and the gap before it. */
export const ONE_TOAST = 88;
/** The floating tab bar of a phone. */
const TAB_BAR = 84;
/** The card of a celebration is never higher than this: the page's title and the way back are there. */
const HIGHEST_CARD = 80;

export interface ToastPlace {
  /** The edge the newest toast is at; the others open away from it. */
  side: "top" | "bottom";
  /** From that edge, in pixels; `null`: the edge's own margin (the header's, the tab bar's). */
  offset: number | null;
  /** Side by side from the start, not stacked. */
  spread: boolean;
}

/**
 * Where toasts go. They hang under what is urgent and open downwards, away from it, or stand above it
 * when a sheet leaves no room between. Otherwise they are at the top on wide screens, under what sticks there; on phones they
 * stand above the tab bar or the sheet, or at the top when the sheet leaves no room above it. Under what is urgent
 * a phone has them spread out where there is room for three, and not `behind` a celebration's card that is up where
 * there is none for both (`useCardPlace`). Under what is urgent they hang under the page's own controls too
 * (`controls`: `controlsEnd`), where that leaves room for one.
 */
export function toastPlace(
  phone: boolean,
  height: number,
  { sheet, urgent, top }: Pick<InTheWay, "sheet" | "urgent" | "top">,
  behind = false,
  controls = 0,
): ToastPlace {
  const low = phone && sheet <= LOW_SHEET;
  // Over a tall sheet the page's controls are not what is pressed.
  const own = low || !phone ? controls : 0;
  if (urgent) {
    const end = height - (phone ? Math.max(sheet, TAB_BAR) : 0);
    const under = end - urgent.bottom;
    if (under < ONE_TOAST && urgent.top >= ONE_TOAST)
      return { side: "bottom", offset: height - urgent.top + GAP, spread: false };
    const from = Math.max(urgent.bottom, phone ? 0 : top, end - own < ONE_TOAST ? 0 : own) + GAP;
    return {
      side: "top",
      offset: from,
      spread: low && underToasts(phone, height, from, sheet, behind).spread,
    };
  }
  if (!phone) return { side: "top", offset: top > 0 ? top + GAP : null, spread: false };
  if (sheet > 0 && height - sheet < ROOM_ABOVE_SHEET)
    return { side: "top", offset: null, spread: false };
  return {
    side: "bottom",
    offset: sheet > 0 ? sheet + GAP : null,
    spread: low && (!behind || underToasts(phone, height, own + GAP, sheet).both),
  };
}

/** Where toasts hang on a wide screen where nothing sticks to the top of the page: the margin of `sonner`. */
const MARGIN = 24;

const underToasts = (
  phone: boolean,
  height: number,
  from: number,
  sheet: number,
  behind = false,
) =>
  phone
    ? toastsOverCard(from, height - Math.max(sheet, TAB_BAR), THREE_TOASTS, behind)
    : // Stacked there, whatever room there is.
      toastsOverCard(from, height - GAP, Number.POSITIVE_INFINITY, behind);

/** Between which distances from the top and the bottom edge the card of a celebration stands, in pixels. */
export interface CardPlace {
  top: number;
  bottom: number;
}

/**
 * Where the card of a celebration stands: under the page's `controls` and what is urgent, and under the toasts where
 * they are at the top or over them where they are at the bottom; nothing while it waits (`cardWaits`). It goes by
 * what sticks to the top as it comes (`next`), as a toast would that comes with it.
 *
 * Over toasts at the bottom it waits as well while something on the page's foot (an offer, the map's sheet) leaves too
 * little for it and a stack of them under the page's controls: that goes again, and it lies on neither. What comes there
 * once it is up moves it no more. A page's own controls stay, so it waits for none: on a screen too short for both it
 * is as far down as it goes.
 */
export function cardPlace(
  phone: boolean,
  height: number,
  taken: Pick<InTheWay, "sheet" | "urgent" | "next">,
  company: Company = ALONE,
  controls = 0,
): CardPlace | undefined {
  const { side, offset, spread } = toastPlace(
    phone,
    height,
    { ...taken, top: taken.next },
    false,
    controls,
  );
  const place = (top: number, bottom = 0) => ({ top: Math.max(HIGHEST_CARD, top), bottom });
  if (side === "bottom" && taken.urgent) return place(taken.urgent.bottom + GAP);
  const from = side === "bottom" ? place(controls + GAP).top : (offset ?? MARGIN);
  const over = underToasts(phone, height, from, taken.sheet, company.behind);
  if (side === "top")
    return cardWaits(company, over)
      ? undefined
      : place(Math.max(over.card, Math.min(controls + GAP, height - A_CARD)));
  // The same room from its other end: the card first, and what the toasts take under it.
  const foot = Math.max(taken.sheet, TAB_BAR);
  const held = foot > TAB_BAR && height - foot - from < A_WHOLE_TOAST + A_CARD;
  if (held && !company.card) return undefined;
  const toasts = over.both ? THREE_TOASTS : A_WHOLE_TOAST;
  return cardWaits(company, { spread, both: over.both })
    ? undefined
    : place(Math.min(from, height - TAB_BAR - A_WHOLE_TOAST - A_CARD), foot + toasts);
}
