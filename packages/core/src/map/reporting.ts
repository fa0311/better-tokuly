import { onlineManager } from "@tanstack/query-core";
import { create, fromDate, geo } from "@tokuly/api";
import { distanceMeters } from "../format";
import { MOVING_SPEED_MPS } from "./model";

/** The device's own position as last read from the platform's location service. */
export interface OwnPosition {
  lat: number;
  lng: number;
  accuracyMeters: number;
  speedMps: number | null;
  headingDegrees: number | null;
  /** When the device took the fix (epoch milliseconds). */
  recordedAt: number;
  /** The system says another app made the position up. Unset where it does not tell (browsers). */
  mocked?: boolean;
}

/** How often the server wants a fix: often while moving, rarely while still (the realtime Welcome). */
export interface ReportCadence {
  movingSeconds: number;
  stationarySeconds: number;
}

/** The last fix this device sent, and when. */
export interface LastReport {
  at: number;
  position: OwnPosition;
  /** Whether the server took it; unset while its answer is awaited. */
  arrived?: boolean;
  /** How many before it, in a row, the server did not take. */
  lostBefore: number;
}

/** The report of `position` that follows `last`. */
export function nextReport(
  last: LastReport | null,
  position: OwnPosition,
  now: number,
): LastReport {
  return { at: now, position, lostBefore: last?.arrived === false ? last.lostBefore + 1 : 0 };
}

/**
 * How long after a report the server did not take the next one goes: at the moving pace after the
 * first, also from a device that lies still (friends are still shown the position before it), and
 * twice as long after each further one, up to the stationary pace: a phone without a network
 * would otherwise read its position every few seconds for nothing. `connectionBack` ends the wait.
 */
function lostPauseSeconds(last: LastReport, cadence: ReportCadence): number {
  return Math.max(
    cadence.movingSeconds,
    Math.min(cadence.stationarySeconds, cadence.movingSeconds * 2 ** last.lostBefore),
  );
}

/**
 * Calls `onBack` whenever there is a way to the server again: the device has a network, or the
 * realtime connection is up. Returns how to stop.
 */
export function onConnectionBack(
  client: { onStatus(listener: (status: string) => void): () => void },
  onBack: () => void,
): () => void {
  const offNetwork = onlineManager.subscribe((online) => {
    if (online) onBack();
  });
  const offStatus = client.onStatus((status) => {
    if (status === "connected") onBack();
  });
  return () => {
    offNetwork();
    offStatus();
  };
}

/** There is a way to the server again: a report that was lost is due now, and the pause starts over. */
export function retryNow(last: LastReport): void {
  last.lostBefore = 0;
  if (last.arrived === false) last.at = Number.NEGATIVE_INFINITY;
}

/**
 * Devices that report no speed (laptops, some phones in power saving): having
 * moved this far since the last report counts as moving too.
 */
export const MOVED_METERS = 15;

/** Whether a fix says the device is on the move, compared with the last report. */
export function isMovingFix(position: OwnPosition, last: LastReport | null): boolean {
  if ((position.speedMps ?? 0) >= MOVING_SPEED_MPS) return true;
  if (!last) return false;
  return distanceMeters(last.position, position) >= Math.max(MOVED_METERS, position.accuracyMeters);
}

/**
 * The server takes one fix a second, by the time the device took it (`MIN_SPACING_MS` in the backend's
 * `geo/src/pipeline.rs`), and does not say that it dropped one.
 */
const SPACING_MS = 1000;

/**
 * Whether a fix says where the device is much better than the last report did: a first fix is often
 * from the network, hundreds of metres wide, and the good one follows.
 */
function isSharperFix(position: OwnPosition, last: LastReport): boolean {
  return position.accuracyMeters * 2 <= last.position.accuracyMeters;
}

/**
 * What to do with the newest fix:
 * - `send`: it is time (the first fix, a forced one, or the interval is up);
 * - `wait`: too soon after the last report, keep it until its turn comes;
 * - `same`: it is the fix already sent (a cached reading), it tells the server nothing;
 * - `again`: it is time, but it was taken within a second of the one the server has, which would drop
 *   it: take a fresh one (and pass it with `force`), or friends stay with the first until the next
 *   interval, minutes later.
 *
 * After a report the server did not take, the next one goes after `lostPauseSeconds` and may be the
 * same fix again: friends are still shown the position before it.
 */
export type ReportDecision = "send" | "wait" | "same" | "again";

export function reportDecision(
  position: OwnPosition,
  last: LastReport | null,
  cadence: ReportCadence,
  now: number,
  force = false,
): ReportDecision {
  if (!last) return "send";
  const lost = last.arrived === false;
  const seconds = lost
    ? lostPauseSeconds(last, cadence)
    : isMovingFix(position, last) || isSharperFix(position, last)
      ? cadence.movingSeconds
      : cadence.stationarySeconds;
  if (!force && now - last.at < seconds * 1000) return "wait";
  if (lost) return "send";
  const after = position.recordedAt - last.position.recordedAt;
  if (after <= 0) return "same";
  if (after >= SPACING_MS) return "send";
  return force ? "same" : "again";
}

/** Whether a device that gets no new readings (it lies still) should take one by itself now. */
export function freshFixDue(last: LastReport, cadence: ReportCadence, now: number): boolean {
  const seconds =
    last.arrived === false ? lostPauseSeconds(last, cadence) : cadence.stationarySeconds;
  return now - last.at >= seconds * 1000;
}

/**
 * What the server took of this device's reports since sharing started here. What a screen says about
 * sharing follows this, never what was sent: "sharing" is a claim about what friends see.
 */
export interface Delivery {
  /** When the server last took a position (epoch milliseconds). */
  acceptedAt: number | null;
  /** Where that was: what the server knows of this device's place, and no more. */
  at: { lat: number; lng: number } | null;
  /** Reports in a row it did not take since. */
  missed: number;
}

export const NOTHING_DELIVERED: Delivery = { acceptedAt: null, at: null, missed: 0 };

/** One lost report is a passing gap: the next one is seconds away. */
const MISSED_IN_A_ROW = 2;

export function withReport(
  delivery: Delivery,
  arrived: boolean,
  { lat, lng }: Pick<OwnPosition, "lat" | "lng">,
  now: number,
): Delivery {
  return arrived
    ? { acceptedAt: now, at: { lat, lng }, missed: 0 }
    : { ...delivery, missed: delivery.missed + 1 };
}

/**
 * - `waiting`: nothing was taken yet, and nothing says it will not be;
 * - `arriving`: the server takes what this device sends;
 * - `undelivered`: it does not: friends see an older position, or none.
 */
export type DeliveryState = "waiting" | "arriving" | "undelivered";

export function deliveryState(delivery: Delivery): DeliveryState {
  if (delivery.missed >= MISSED_IN_A_ROW) return "undelivered";
  return delivery.acceptedAt === null ? "waiting" : "arriving";
}

/**
 * Whether a report the server answered without taking it (`skipped`) needs no other one soon. Once
 * something was taken it does not: the next one has its usual time. Before that nothing can be said
 * about what friends see, as after a reload, when the first fix may be the one the server already
 * has: the next report goes at the moving pace, not minutes later.
 */
export function skippedSuffices(delivery: Delivery): boolean {
  return delivery.acceptedAt !== null;
}

/** How long the plain RPC may take to say whether it has a report. */
const RPC_TIMEOUT_MS = 10_000;
/**
 * A report that is not answered after this long will not be: both ways have
 * their own time limit, together well below it.
 */
const ANSWER_WAIT_MS = 30_000;
/** A fix whose first way took longer than this (the phone suspended the app) is history. */
const FALLBACK_WITHIN_MS = 15_000;

/**
 * Whether the last report still waits for its answer. One is on its way at a
 * time, over either way: the newest fix is kept meanwhile, takes the place of
 * the one kept before it, and goes out once the answer is there.
 */
export function awaitsAnswer(last: LastReport, now: number): boolean {
  return last.arrived === undefined && now - last.at < ANSWER_WAIT_MS;
}

/** Whether a fix handed over at `startedAt` that did not arrive may still go the other way. */
export function mayFallBack(startedAt: number, now: number): boolean {
  return now - startedAt < FALLBACK_WITHIN_MS;
}

interface ReportClient {
  reportLocations(
    request: { samples: geo.LocationSample[] },
    options: { timeoutMs: number },
  ): Promise<{ acceptedCount: number }>;
}

/**
 * Sends one sample over the plain RPC:
 * - `taken`: the server has it;
 * - `skipped`: it answered, but did not take it (it has a newer one, it had this one, or it
 *   cannot use it): that says nothing about what friends see, and repeating it helps nobody;
 * - `failed`: no answer, or a refusal.
 */
export async function reportSample(
  client: ReportClient,
  sample: geo.LocationSample,
): Promise<"taken" | "skipped" | "failed"> {
  try {
    const { acceptedCount } = await client.reportLocations(
      { samples: [sample] },
      { timeoutMs: RPC_TIMEOUT_MS },
    );
    return acceptedCount > 0 ? "taken" : "skipped";
  } catch {
    // Dropping one sample is fine: the next one supersedes it.
    return "failed";
  }
}

/** A number the API can take: platforms give `NaN` (or -1) for the heading of a device that stands still. */
export function finiteOrUndefined(value: number | null | undefined): number | undefined {
  return value !== null && value !== undefined && Number.isFinite(value) && value >= 0
    ? value
    : undefined;
}

/**
 * The number after `previous` in this device's running count
 * (`LocationSample.sequence`, `StopSharingRequest.sequence`): larger than
 * every number before, whatever the clock does, so the server can tell a
 * fix taken before a stop from one taken after it when the clock went back.
 * It starts from the clock: a count lost with its storage picks up from
 * about where it was.
 */
export function nextSequence(previous: number, now: number): number {
  return Math.max(previous + 1, Math.floor(now));
}

/** What the device says about itself next to the fix. */
export interface SampleContext {
  /** 0–100, when the platform tells. */
  batteryPercent?: number;
  charging?: boolean;
  /** The app is on screen. */
  foreground: boolean;
  /** The device's running number for this sample (`nextSequence`). */
  sequence: bigint;
}

/** The sample the geo API takes for one fix: the moment the device took it, not the moment it is sent. */
export function locationSample(position: OwnPosition, context: SampleContext): geo.LocationSample {
  return create(geo.LocationSampleSchema, {
    position: { lat: position.lat, lng: position.lng },
    accuracyMeters: position.accuracyMeters,
    speedMps: finiteOrUndefined(position.speedMps),
    headingDegrees: finiteOrUndefined(position.headingDegrees),
    recordedAt: fromDate(new Date(position.recordedAt)),
    batteryPercent:
      context.batteryPercent === undefined ? undefined : Math.round(context.batteryPercent),
    charging: context.charging,
    mocked: position.mocked ?? false,
    foreground: context.foreground,
    sequence: context.sequence,
  });
}
