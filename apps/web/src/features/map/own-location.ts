import type { QueryClient } from "@tanstack/react-query";
import { fromDate, type geo } from "@tokuly/api";
import {
  awaitsAnswer,
  type Delivery,
  deliveryState,
  finiteOrUndefined,
  freshFixDue,
  type LastReport,
  liftSharingDefault,
  locationSample,
  mayFallBack,
  NOTHING_DELIVERED,
  nextReport,
  nextSequence,
  type OwnPosition,
  onConnectionBack,
  reportDecision,
  reportSample,
  retryNow,
  skippedSuffices,
  withReport,
} from "@tokuly/core/map";
import { MAP_ANSWERS } from "@tokuly/core/map/answers";
import { serverNow } from "@tokuly/core/server/clock";
import { useEffect } from "react";
import { toast } from "sonner";
import { create as createStore } from "zustand";
import { errorMessage } from "#/lib/errors";
import { compactAge } from "#/lib/format";
import i18n from "#/lib/i18n";
import { permissionSupported, watchPermissionState, watchPosition } from "#/lib/permissions";
import { realtime } from "#/lib/realtime";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useLocations } from "#/stores/locations";
import { onBeforeSignOut, useMe } from "#/stores/session";
import { locationClient } from "./clients";
import { useServerNow } from "./clock";

/** Other tabs hear about a stop through a storage event; give them this long before the server is told. */
const OTHER_TABS_MS = 300;
/** A reading this recent counts as a fresh fix for nearby discovery and bumps. */
const FRESH_FIX_MS = 10_000;
/** The app's "someone is signed in here" marker (`stores/session.ts`): it goes when any tab signs out. */
const SIGNED_IN_KEY = "tokuly.signedIn";
/** Written by the tab that is signing out, a moment before the session goes: other tabs stop sending at once. */
const SESSION_ENDING_KEY = "tokuly.map.sessionEnding";
const SESSION_ENDING_MS = 15_000;

/**
 * What an account decided about sharing its position from this browser.
 * The decision belongs to the account, not to the browser: someone else
 * signing in here starts undecided, whatever the browser's own location
 * permission says, and nothing is sent for them until they say yes.
 */
export type SharingChoice = "on" | "off" | null;

const choiceKey = (userId: string) => `tokuly.map.sharing.${userId}`;
const stopOwedKey = (userId: string) => `tokuly.map.stopOwed.${userId}`;
/**
 * The account's running count in this browser (`nextSequence`), shared by its
 * tabs. Per account, as its choice is: the count says nothing about who else
 * signs in here.
 */
const sequenceKey = (userId: string) => `tokuly.map.sequence.${userId}`;

/** What could not be written to storage (private windows, full or blocked storage): kept for this page. */
const memory = new Map<string, string>();

function readStored(key: string): string | null {
  try {
    return window.localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}

/** Returns whether the value will still be there on the next visit. */
function writeStored(key: string, value: string | null): boolean {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
    memory.delete(key);
    return true;
  } catch {
    if (value === null) memory.delete(key);
    else memory.set(key, value);
    return false;
  }
}

/** The latest number of each account on this page: storage may be cleared under it. */
const lastSequence = new Map<string, number>();

/**
 * The next running number of `userId` in this browser, for a sample or a
 * stop. Taken right where the last check that sharing is on was made, with
 * no wait in between: a stop then gets a number above every sample sent
 * before it, from any tab, whatever the clock does.
 */
function takeSequence(userId: string): bigint {
  const stored = Number(readStored(sequenceKey(userId))) || 0;
  const latest = Math.max(lastSequence.get(userId) ?? 0, stored);
  const next = nextSequence(latest, Date.now());
  lastSequence.set(userId, next);
  writeStored(sequenceKey(userId), String(next));
  return BigInt(next);
}

function readChoice(userId: string | null): SharingChoice {
  if (!userId) return null;
  const value = readStored(choiceKey(userId));
  return value === "on" || value === "off" ? value : null;
}

/** Whether a session exists in this browser: false from the moment any tab starts signing out. */
function sessionAlive(): boolean {
  try {
    if (window.localStorage.getItem(SIGNED_IN_KEY) !== "1") return false;
    const ending = Number(window.localStorage.getItem(SESSION_ENDING_KEY) ?? 0);
    return !(ending > 0 && Date.now() - ending < SESSION_ENDING_MS);
  } catch {
    // Without storage there are no other tabs to hear from.
    return true;
  }
}

interface SharingStore {
  /** Whose choice this is. */
  userId: string | null;
  choice: SharingChoice;
  /** What the browser says about geolocation for this site. */
  permission: "unknown" | "prompt" | "granted" | "denied" | "unsupported";
  /** The person tapped "turn on" on this page, so the browser may show its prompt. */
  asked: boolean;
  /** Goes up with every "turn on" / "try again", so a stuck attempt starts over. */
  attempt: number;
  /**
   * Sharing stopped here, but the server has not been told yet: friends may
   * still see a live pin. Remembered per account and retried until it works.
   */
  stopFailed: boolean;
  /** The account signed out in another tab: this tab sends nothing more. */
  sessionEnded: boolean;
  /** What the server took of this account's positions since it shares from this tab. */
  delivery: Delivery;
  setUser(userId: string | null): void;
  setPermission(permission: SharingStore["permission"]): void;
  /** The account says yes (or tries again): sharing starts, and the browser may ask. */
  start(queryClient: QueryClient): void;
  /** Stops sharing from every tab of this browser and tells the server. */
  stop(): Promise<void>;
  /** Tells the server again after a failed stop. */
  confirmStop(): Promise<void>;
}

const t = (key: string) => i18n.t(key, { ns: "map" });

function setStopOwed(userId: string | null, owed: boolean): void {
  if (userId) writeStored(stopOwedKey(userId), owed ? "1" : null);
  if (useSharing.getState().userId === userId) useSharing.setState({ stopFailed: owed });
}

/**
 * Tells the server that this account stopped sharing from here. A failure is
 * never dropped: it is remembered for the account, shown for as long as it
 * stands, and tried again (back online, next visit, the retry button).
 */
async function tellServerStopped(quiet = false): Promise<boolean> {
  const userId = useSharing.getState().userId;
  try {
    // The device's clock and count, as in its samples: what it sent before this moment never resumes sharing.
    await locationClient().stopSharing({
      stoppedAt: fromDate(new Date()),
      sequence: userId ? takeSequence(userId) : 0n,
    });
    setStopOwed(userId, false);
    return true;
  } catch (error) {
    setStopOwed(userId, true);
    if (!quiet)
      toast.error(`${t("sharing.stopFailed.title")} ${errorMessage(error, { namespace: "map" })}`);
    return false;
  }
}

/** Tries a stop the server still has not heard of — unless the account is sharing again by now. */
function retryOwedStop(): void {
  const { userId, stopFailed, choice, permission, sessionEnded } = useSharing.getState();
  // Until the browser has said what the permission is, it is not known whether this device shares.
  if (!userId || !stopFailed || sessionEnded || permission === "unknown") return;
  if (choice === "on" && permission === "granted") {
    // Sharing again: the server hears from this device, and a stop now would hide a live pin.
    setStopOwed(userId, false);
    return;
  }
  void tellServerStopped(true);
}

export const useSharing = createStore<SharingStore>((set, get) => ({
  userId: null,
  choice: null,
  permission: "unknown",
  asked: false,
  attempt: 0,
  stopFailed: false,
  sessionEnded: false,
  delivery: NOTHING_DELIVERED,
  setUser: (userId) => {
    if (userId === get().userId) return;
    set({
      userId,
      choice: readChoice(userId),
      asked: false,
      stopFailed: userId !== null && readStored(stopOwedKey(userId)) === "1",
      sessionEnded: false,
      delivery: NOTHING_DELIVERED,
    });
  },
  setPermission: (permission) => set({ permission }),
  start: (queryClient) => {
    const { userId, choice } = get();
    if (!userId) return;
    const kept = writeStored(choiceKey(userId), "on");
    writeStored(stopOwedKey(userId), null);
    useLocations.getState().setOwn(null);
    set((state) => ({
      choice: "on",
      asked: true,
      attempt: state.attempt + 1,
      stopFailed: false,
      delivery: NOTHING_DELIVERED,
    }));
    // Until the yes, friends see nothing: from now on they do.
    void liftSharingDefault(locationClient(), queryClient).catch((error: unknown) =>
      toast.error(errorMessage(error, { namespace: "map" })),
    );
    if (choice === "on") return;
    // Honest about what this browser can remember: without storage the question comes back.
    if (kept) say(MAP_ANSWERS, "sharing.turnedOn");
    else say(MAP_ANSWERS, "sharing.turnedOnThisVisit");
  },
  stop: async () => {
    const { userId } = get();
    if (!userId) return;
    writeStored(choiceKey(userId), "off");
    set({ choice: "off", delivery: NOTHING_DELIVERED });
    useLocations.getState().setOwn(null);
    // A sample another tab sends after the server heard "stopped" would start sharing again.
    await new Promise((resolve) => setTimeout(resolve, OTHER_TABS_MS));
    // Resumed (here or in another tab) while waiting: a stop sent now would land on top of the new samples.
    if (get().userId !== userId || readChoice(userId) !== "off") return;
    if (await tellServerStopped()) say(MAP_ANSWERS, "sharing.stoppedToast");
  },
  confirmStop: async () => {
    if (await tellServerStopped()) say(MAP_ANSWERS, "sharing.stoppedToast");
  },
}));

/** Whether this device is sharing right now, and if not, why. */
export type SharingState =
  | "sharing"
  | "undelivered"
  | "starting"
  | "needsConsent"
  | "needsPermission"
  | "blocked"
  | "stopped"
  | "sessionEnded"
  | "unsupported"
  | "unavailable";

export function useSharingState(): SharingState {
  const { permission, asked, choice, sessionEnded, delivery } = useSharing();
  const own = useLocations((state) => state.own);
  const error = useLocations((state) => state.ownError);
  if (sessionEnded) return "sessionEnded";
  if (permission === "unsupported") return "unsupported";
  if (choice === null) return "needsConsent";
  if (choice === "off") return "stopped";
  if (permission === "denied" || error === "denied") return "blocked";
  // "Sharing" says what friends see: only once the server has a position from here.
  const reports = deliveryState(delivery);
  if (reports === "undelivered") return "undelivered";
  if (own) return reports === "arriving" ? "sharing" : "starting";
  if (error === "unavailable") return "unavailable";
  if (permission !== "granted" && !asked) return "needsPermission";
  return "starting";
}

/**
 * Whether this device's first position is still to come: it shares, or will as soon as the browser
 * has said that it may, and the browser has neither found it nor given up.
 */
export function useAwaitsOwn(): boolean {
  const { userId, permission, asked, choice, sessionEnded } = useSharing();
  const found = useLocations((state) => state.own !== null || state.ownError !== null);
  if (found || sessionEnded) return false;
  // Whose map it is is known a moment after it is drawn, and then what they chose.
  if (!userId) return true;
  if (choice !== "on") return false;
  return permission === "unknown" || permission === "granted" || asked;
}

/** What friends see while the positions do not reach the server: when the last one did, if any. */
export function useUndeliveredBody(): string {
  const { t, i18n } = useTranslation("map");
  const now = useServerNow(30_000);
  const acceptedAt = useSharing((state) => state.delivery.acceptedAt);
  if (acceptedAt === null) return t("sharing.undelivered.never");
  return t("sharing.undelivered.body", { when: compactAge(i18n, acceptedAt, now) });
}

interface BatteryManager {
  level: number;
  charging: boolean;
}

/** Battery level, where the browser exposes it (Chromium). */
async function readBattery(): Promise<BatteryManager | null> {
  const getBattery = (navigator as Navigator & { getBattery?: () => Promise<BatteryManager> })
    .getBattery;
  if (!getBattery) return null;
  try {
    return await getBattery.call(navigator);
  } catch {
    return null;
  }
}

/**
 * Sends one fix. `stillSharing` is asked again after every wait: a stop (in
 * this tab or another) must not be followed by one more sample.
 * Answers whether the next one may wait its usual time: the server took it, or
 * has a newer one; `null` when it was not to be sent.
 */
async function report(
  position: OwnPosition,
  userId: string,
  stillSharing: () => boolean,
): Promise<boolean | null> {
  const startedAt = Date.now();
  const sample = await sampleOf(position, userId, stillSharing);
  if (!sample) return null;
  // Prefer the realtime connection; fall back to a plain RPC while it is down.
  const outcome = await realtime().sendLocation(sample);
  if (!stillSharing()) return null;
  if (outcome === "failed" && mayFallBack(startedAt, Date.now()))
    return reportOverRpc(sample, position, userId, stillSharing);
  noteReport(userId, outcome === "accepted", position);
  return outcome === "accepted";
}

/** Sends one fix over the plain RPC and waits until the server has taken it. */
async function reportNow(
  position: OwnPosition,
  userId: string,
  stillSharing: () => boolean,
): Promise<void> {
  const sample = await sampleOf(position, userId, stillSharing);
  // If the server has no fix afterwards, the request that follows says so.
  if (sample) await reportOverRpc(sample, position, userId, stillSharing);
}

async function reportOverRpc(
  sample: geo.LocationSample,
  position: OwnPosition,
  userId: string,
  stillSharing: () => boolean,
): Promise<boolean | null> {
  const answer = await reportSample(locationClient(), sample);
  if (!stillSharing()) return null;
  // The server has a newer one, or this very one: nothing is known to be wrong.
  if (answer === "skipped") return skippedSuffices(useSharing.getState().delivery);
  const arrived = answer === "taken";
  noteReport(userId, arrived, position);
  return arrived;
}

/** Notes whether the server took a position of `userId` (the state shown follows it). */
function noteReport(userId: string, arrived: boolean, position: OwnPosition): void {
  if (useSharing.getState().userId !== userId) return;
  useSharing.setState(({ delivery }) => ({
    delivery: withReport(delivery, arrived, position, serverNow()),
  }));
}

async function sampleOf(
  position: OwnPosition,
  userId: string,
  stillSharing: () => boolean,
): Promise<geo.LocationSample | null> {
  const battery = await readBattery();
  if (!stillSharing()) return null;
  return locationSample(position, {
    batteryPercent: battery ? battery.level * 100 : undefined,
    charging: battery?.charging,
    foreground: document.visibilityState === "visible",
    sequence: takeSequence(userId),
  });
}

/** Takes a fresh reading while this device shares (`useOwnLocationReporting`); `null` when none came. */
let takeReading: (() => Promise<OwnPosition | null>) | null = null;

/** One that is waited for: how long whoever asked waits. */
const READING_MS = 5_000;

/**
 * Reads a fresh fix and makes sure the server has it before the caller goes
 * on: nearby discovery and bumps are only accepted where the account's own
 * latest fix puts it. Only for an account sharing from here with the
 * browser's permission already given, so it never prompts; otherwise (or
 * when the browser has no fix to give) it returns the position already known.
 */
export async function reportFreshFix(): Promise<OwnPosition | null> {
  const { userId, choice, permission, sessionEnded } = useSharing.getState();
  const known = useLocations.getState().own;
  if (!userId || choice !== "on" || permission !== "granted" || sessionEnded) return known;
  const stillSharing = () => sessionAlive() && readChoice(userId) === "on";
  // A reading the watch delivered a moment ago is fresh enough; otherwise ask for a new one.
  let position = known && Date.now() - known.recordedAt <= FRESH_FIX_MS ? known : null;
  if (!position) {
    position = (await takeReading?.()) ?? null;
    if (!position || !stillSharing()) return known;
  }
  // Awaited over the plain RPC, so the server has processed it when this returns (a fix it
  // already has is simply skipped there).
  await reportNow(position, userId, stillSharing);
  return position;
}

function toOwnPosition(result: GeolocationPosition): OwnPosition {
  return {
    lat: result.coords.latitude,
    lng: result.coords.longitude,
    accuracyMeters: result.coords.accuracy,
    speedMps: finiteOrUndefined(result.coords.speed) ?? null,
    headingDegrees: finiteOrUndefined(result.coords.heading) ?? null,
    recordedAt: result.timestamp,
  };
}

/**
 * Follows the browser's permission for geolocation, including changes made
 * in its settings. Taking the permission away while sharing is a stop: the
 * server is told, so friends do not keep seeing a pin that looks live.
 */
function usePermissionWatch(): void {
  useEffect(() => {
    const { setPermission } = useSharing.getState();
    if (!permissionSupported("location")) {
      setPermission("unsupported");
      return;
    }
    // Browsers that cannot tell without prompting (older Safari) answer "ask": wait for the
    // person to turn it on.
    return watchPermissionState("location", (state) => {
      const before = useSharing.getState();
      const now = state === "ask" ? "prompt" : state;
      setPermission(now);
      if (before.permission === "granted" && now !== "granted" && before.choice === "on") {
        useLocations.getState().setOwn(null, now === "denied" ? "denied" : null);
        useSharing.setState({ delivery: NOTHING_DELIVERED });
        // If this fails it stays on screen (the banner) and is retried: see `tellServerStopped`.
        void tellServerStopped();
      }
    });
  }, []);
}

/**
 * Keeps the store on the signed-in account's own choice, follows that choice
 * when another tab changes it, and tells the server "stopped" before a
 * sign-out takes the session away.
 */
function useAccountChoice(): void {
  const myId = useMe()?.user?.id ?? null;
  useEffect(() => {
    useSharing.getState().setUser(myId);
    if (!myId) return;
    const endHere = () => {
      useSharing.setState({ sessionEnded: true });
      useLocations.getState().setOwn(null);
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === choiceKey(myId)) {
        const choice = readChoice(myId);
        useSharing.setState({ choice, delivery: NOTHING_DELIVERED });
        if (choice !== "on") useLocations.getState().setOwn(null);
      } else if (event.key === stopOwedKey(myId)) {
        useSharing.setState({ stopFailed: event.newValue === "1" });
      } else if (
        event.key === SIGNED_IN_KEY ||
        event.key === SESSION_ENDING_KEY ||
        event.key === null
      ) {
        // Another tab signed out (or storage was cleared): this account's session is over here too.
        if (!sessionAlive()) endHere();
      }
    };
    window.addEventListener("storage", onStorage);
    // A new sign-in: whatever an earlier sign-out announced is over.
    if (sessionAlive() === false && readStored(SIGNED_IN_KEY) === "1")
      writeStored(SESSION_ENDING_KEY, null);
    // A stop the server never heard of: try again now (once the permission is known), and
    // whenever the connection is back.
    retryOwedStop();
    const offPermission = useSharing.subscribe((state, before) => {
      if (before.permission === "unknown" && state.permission !== "unknown") retryOwedStop();
    });
    window.addEventListener("online", retryOwedStop);
    const offSignOut = onBeforeSignOut(async () => {
      if (useSharing.getState().choice !== "on") return;
      // First every tab stops sending (this one too), then the server is told: in that
      // order, or a late sample from another tab would start sharing again.
      writeStored(SESSION_ENDING_KEY, String(Date.now()));
      endHere();
      await new Promise((resolve) => setTimeout(resolve, OTHER_TABS_MS));
      await tellServerStopped(true);
    });
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("online", retryOwedStop);
      offPermission();
      offSignOut();
      useSharing.getState().setUser(null);
    };
  }, [myId]);
}

/**
 * Shares this device's position with friends for as long as the signed-in
 * account has said yes in this browser and has the app on screen: reads the
 * position from the browser, keeps the store's own position current and
 * sends fixes over the realtime connection at the pace the server asks for —
 * every few seconds while moving, every few minutes while still.
 *
 * - Nothing is read or sent for an account that has not turned sharing on
 *   here (`useSharing().start`, one tap on the map), and it never makes
 *   the browser ask for permission by itself.
 * - While the tab is hidden the position is not watched at all.
 * - A stop in any tab stops every tab.
 */
export function useOwnLocationReporting(): void {
  usePermissionWatch();
  useAccountChoice();
  const userId = useSharing((state) => state.userId);
  const choice = useSharing((state) => state.choice);
  const permission = useSharing((state) => state.permission);
  const asked = useSharing((state) => state.asked);
  const attempt = useSharing((state) => state.attempt);
  const sessionEnded = useSharing((state) => state.sessionEnded);
  const active =
    userId !== null &&
    !sessionEnded &&
    choice === "on" &&
    (permission === "granted" ||
      (asked && permission !== "unsupported" && permission !== "denied"));

  // `attempt` is a dependency on purpose: "try again" starts a stuck attempt over.
  useEffect(() => {
    if (!active || !userId) return;
    let live = true;
    // Another tab's stop or sign-out is in storage before its event reaches this tab.
    const stillSharing = () => live && sessionAlive() && readChoice(userId) === "on";
    let lastReport: LastReport | null = null;
    /** The newest fix, until it has been sent. */
    let unsent: OwnPosition | null = null;
    let unwatchFixes: (() => void) | null = null;
    /** The watch was started over for a fresh reading, which is still to come. */
    let reading = false;
    /** Who waits for the next reading (`takeReading`). */
    const waiting = new Set<(position: OwnPosition | null) => void>();
    const answer = (position: OwnPosition | null) => {
      for (const tell of waiting) tell(position);
      waiting.clear();
    };

    /** Sends the newest fix if it is time: at once for the first, then at the server's pace. */
    const flush = (force = false) => {
      if (!unsent || !stillSharing()) return;
      const position = unsent;
      const now = Date.now();
      if (lastReport && awaitsAnswer(lastReport, now)) return;
      const decision = reportDecision(position, lastReport, realtime().cadence, now, force);
      if (decision === "wait") return;
      if (decision === "again") return readFresh();
      unsent = null;
      // The same fix again (a cached reading) tells the server nothing new.
      if (decision === "same" && lastReport) {
        lastReport.at = now;
        return;
      }
      const sent = nextReport(lastReport, position, now);
      lastReport = sent;
      void report(position, userId, stillSharing).then((arrived) => {
        sent.arrived = arrived === true;
      });
    };

    const accept = (result: GeolocationPosition, force = false) => {
      if (!stillSharing()) return;
      const position = toOwnPosition(result);
      useLocations.getState().setOwn(position);
      useSharing.getState().setPermission("granted");
      unsent = position;
      flush(force);
      answer(position);
    };
    const fail = (error: GeolocationPositionError) => {
      if (!live) return;
      const denied = error.code === error.PERMISSION_DENIED;
      if (denied) useSharing.getState().setPermission("denied");
      useLocations.getState().setOwn(null, denied ? "denied" : "unavailable");
    };

    const watch = (maximumAge = 0) => {
      if (unwatchFixes !== null || document.visibilityState !== "visible") return;
      // Fresh readings only: every fix carries the time it was taken, and that is what is sent.
      unwatchFixes = watchPosition(
        (result) => {
          const fresh = reading;
          reading = false;
          accept(result, fresh);
        },
        (error) => {
          // No fresh one now: what is known of this device's place stays.
          const known =
            reading &&
            error.code !== error.PERMISSION_DENIED &&
            useLocations.getState().own !== null;
          reading = false;
          answer(null);
          if (!known) fail(error);
        },
        { enableHighAccuracy: true, maximumAge, timeout: 20_000 },
      );
    };
    const unwatch = () => {
      unwatchFixes?.();
      unwatchFixes = null;
      reading = false;
    };
    /**
     * Takes one fresh reading and sends it at once, by starting the watch over: Safari's engine
     * leaves `getCurrentPosition` without an answer while a watch runs and the device lies still.
     */
    const readFresh = (maximumAge = 0) => {
      if (reading) return;
      unwatch();
      watch(maximumAge);
      reading = unwatchFixes !== null;
    };
    const take = () =>
      new Promise<OwnPosition | null>((resolve) => {
        waiting.add(resolve);
        setTimeout(() => resolve(null), READING_MS);
        // A cached reading may be older than what the server already has: it would be dropped.
        readFresh();
        // A page out of sight reads nothing.
        if (!reading) answer(null);
      });
    takeReading = take;

    const heartbeat = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      // A fix that arrived too soon after the last report goes out when its turn comes.
      flush();
      // Standing still produces no new readings: take one when the stationary interval is up.
      if (!lastReport || unsent) return;
      if (!freshFixDue(lastReport, realtime().cadence, Date.now())) return;
      // After one the server did not take, the reading the browser has will do while it is recent:
      // for a device that lies still there may be no newer one.
      readFresh(lastReport.arrived === false ? realtime().cadence.stationarySeconds * 1000 : 0);
    }, 1000);

    // The heartbeat sends it, at its next beat.
    const offBack = onConnectionBack(realtime(), () => lastReport && retryNow(lastReport));

    // A hidden tab does not watch the position; coming back starts again with a fresh fix.
    const onVisibility = () => (document.visibilityState === "visible" ? watch() : unwatch());
    document.addEventListener("visibilitychange", onVisibility);
    watch();

    return () => {
      live = false;
      if (takeReading === take) takeReading = null;
      answer(null);
      unwatch();
      clearInterval(heartbeat);
      offBack();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [active, userId, attempt]);
}
