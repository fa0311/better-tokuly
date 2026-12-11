import * as v from "valibot";

/**
 * Asking again, without nagging: an offer someone waved away (turn on push, install the app) comes back
 * after a cool-down that grows with every "later" — 3 days, then 7, 14, and 30 from then on — instead of
 * once a month or never. A moment that makes the offer fit (the first friend, the first message) may
 * bring it back early, once per moment. The record lives in the device's storage; reading and writing
 * it is the app's (`NudgeRecord` is what it keeps).
 */

const DAY_MS = 24 * 60 * 60_000;

/** How long the offer stays away after the first, second, third… "later"; the last repeats. */
export const NUDGE_COOL_DOWNS_MS = [3 * DAY_MS, 7 * DAY_MS, 14 * DAY_MS, 30 * DAY_MS] as const;

export const NudgeRecordSchema = v.object({
  /** When it was last waved away (ms since the epoch); 0 when never. */
  at: v.fallback(v.number(), 0),
  /** How many times it was waved away. */
  count: v.fallback(v.number(), 0),
  /** Moments that already brought the offer back early. */
  moments: v.fallback(v.array(v.string()), []),
});
export type NudgeRecord = v.InferOutput<typeof NudgeRecordSchema>;

export const NO_NUDGE: NudgeRecord = { at: 0, count: 0, moments: [] };

/** The cool-down after the `count`th "later". */
export function nudgeCoolDown(count: number): number {
  const index = Math.min(Math.max(count, 1), NUDGE_COOL_DOWNS_MS.length) - 1;
  return NUDGE_COOL_DOWNS_MS[index] ?? 0;
}

/** Whether the offer is resting after a "later". */
export function nudgeResting(record: NudgeRecord, now: number): boolean {
  if (record.count <= 0 || record.at <= 0) return false;
  return now - record.at < nudgeCoolDown(record.count);
}

/** The record after someone said "later". */
export function nudgeLater(record: NudgeRecord, now: number): NudgeRecord {
  return { ...record, at: now, count: record.count + 1 };
}

/**
 * Whether `moment` may bring the offer back now, resting or not: once per moment, and never
 * within a day of the last "later" (two moments in a row are one ask).
 */
export function nudgeMomentFits(record: NudgeRecord, moment: string, now: number): boolean {
  if (record.moments.includes(moment)) return false;
  return record.at <= 0 || now - record.at >= DAY_MS;
}

/** The record once `moment` was used to bring the offer back. */
export function nudgeMomentUsed(record: NudgeRecord, moment: string): NudgeRecord {
  return record.moments.includes(moment)
    ? record
    : { ...record, moments: [...record.moments, moment] };
}
