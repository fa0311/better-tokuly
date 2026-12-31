import { onlineManager } from "@tanstack/query-core";
import { toMillis } from "@tokuly/api";
import { describe, expect, it } from "vitest";
import {
  awaitsAnswer,
  deliveryState,
  freshFixDue,
  type LastReport,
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
} from "./reporting";

const NOW = Date.UTC(2026, 10, 25, 9, 0, 0);
const CADENCE = { movingSeconds: 5, stationarySeconds: 60 };

const fix = (overrides: Partial<OwnPosition> = {}): OwnPosition => ({
  lat: 35.66,
  lng: 139.7,
  accuracyMeters: 10,
  speedMps: 0,
  headingDegrees: null,
  recordedAt: NOW,
  ...overrides,
});
const HERE = fix();
const sent = (secondsAgo: number, position = fix({ recordedAt: NOW - secondsAgo * 1000 })) =>
  ({ at: NOW - secondsAgo * 1000, position, lostBefore: 0 }) satisfies LastReport;

describe("reportDecision", () => {
  it("sends the first fix at once", () => {
    expect(reportDecision(fix(), null, CADENCE, NOW)).toBe("send");
  });

  it("waits for the stationary interval while still", () => {
    expect(reportDecision(fix(), sent(30), CADENCE, NOW)).toBe("wait");
    expect(reportDecision(fix(), sent(61), CADENCE, NOW)).toBe("send");
  });

  it("goes at the moving pace when the device reports speed", () => {
    expect(reportDecision(fix({ speedMps: 3 }), sent(6), CADENCE, NOW)).toBe("send");
    expect(reportDecision(fix({ speedMps: 3 }), sent(2), CADENCE, NOW)).toBe("wait");
  });

  it("counts a fix far from the last one as moving, without speed", () => {
    const moved = fix({ lat: 35.661, speedMps: null });
    expect(reportDecision(moved, sent(6), CADENCE, NOW)).toBe("send");
  });

  it("does not count a move inside the fix's own accuracy", () => {
    const jitter = fix({ lat: 35.6601, accuracyMeters: 50, speedMps: null });
    expect(reportDecision(jitter, sent(6), CADENCE, NOW)).toBe("wait");
  });

  it("drops the fix already sent, even when forced", () => {
    const last = sent(120, fix());
    expect(reportDecision(fix(), last, CADENCE, NOW, true)).toBe("same");
  });

  it("sends a forced new fix before its turn", () => {
    expect(reportDecision(fix(), sent(1), CADENCE, NOW, true)).toBe("send");
  });

  it("goes at the moving pace once a fix is much sharper than the one sent", () => {
    const rough = (secondsAgo: number) =>
      sent(secondsAgo, fix({ accuracyMeters: 800, recordedAt: NOW - secondsAgo * 1000 }));
    expect(reportDecision(fix(), rough(2), CADENCE, NOW)).toBe("wait");
    expect(reportDecision(fix(), rough(6), CADENCE, NOW)).toBe("send");
  });

  it("asks for a fresh fix, when its turn comes, in place of one the server would drop", () => {
    const first = sent(6, fix({ accuracyMeters: 800, recordedAt: NOW - 6000 }));
    const better = fix({ lat: 35.663, recordedAt: NOW - 5001 });
    expect(reportDecision(better, sent(2, first.position), CADENCE, NOW)).toBe("wait");
    expect(reportDecision(better, first, CADENCE, NOW)).toBe("again");
    expect(reportDecision({ ...better, recordedAt: NOW - 5000 }, first, CADENCE, NOW)).toBe("send");
    // A fresh one that is as old: the device has nothing newer to give.
    expect(reportDecision(better, first, CADENCE, NOW, true)).toBe("same");
    // The server does not have the first: nothing is there to be too close to.
    expect(reportDecision(better, { ...first, arrived: false }, CADENCE, NOW)).toBe("send");
  });
});

describe("a report the server did not take", () => {
  const lost = (secondsAgo: number) => ({ ...sent(secondsAgo), arrived: false });

  it("is followed at the moving pace, also from a device that lies still", () => {
    expect(reportDecision(fix(), lost(2), CADENCE, NOW)).toBe("wait");
    expect(reportDecision(fix(), lost(6), CADENCE, NOW)).toBe("send");
    expect(freshFixDue(lost(6), CADENCE, NOW)).toBe(true);
    expect(freshFixDue({ ...sent(6), arrived: true }, CADENCE, NOW)).toBe(false);
    expect(freshFixDue(sent(61), CADENCE, NOW)).toBe(true);
  });

  it("may be repeated with the same fix", () => {
    expect(reportDecision(lost(6).position, lost(6), CADENCE, NOW, true)).toBe("send");
  });
});

describe("reports that keep failing", () => {
  /** How many seconds after `count` lost in a row the next one is due, also while moving. */
  const pauseAfter = (count: number) => {
    const position = fix({ speedMps: 3 });
    let last: LastReport | null = null;
    for (let i = 0; i < count; i += 1)
      last = { ...nextReport(last, position, NOW), arrived: false };
    return Array.from({ length: 200 }, (_, second) => second).find(
      (second) => reportDecision(position, last, CADENCE, NOW + second * 1000) === "send",
    );
  };

  it("wait twice as long each time, up to the stationary pace", () => {
    expect([1, 2, 3, 4, 5, 9].map(pauseAfter)).toEqual([5, 10, 20, 40, 60, 60]);
  });

  it("start over once one arrives", () => {
    const failing: LastReport = { ...sent(0), arrived: false, lostBefore: 4 };
    expect(nextReport(failing, fix(), NOW).lostBefore).toBe(5);
    expect(nextReport({ ...failing, arrived: true }, fix(), NOW).lostBefore).toBe(0);
  });

  it("go at once when the network or the realtime connection is back", () => {
    let status: (status: string) => void = () => {};
    const last: LastReport = { ...sent(1), arrived: false, lostBefore: 4 };
    const onStatus = (listener: typeof status) => {
      status = listener;
      return () => {};
    };
    const stop = onConnectionBack({ onStatus }, () => retryNow(last));
    status("reconnecting");
    expect(freshFixDue(last, CADENCE, NOW)).toBe(false);
    status("connected");
    expect(freshFixDue(last, CADENCE, NOW)).toBe(true);
    Object.assign(last, sent(1), { arrived: false, lostBefore: 4 });
    onlineManager.setOnline(false);
    expect(freshFixDue(last, CADENCE, NOW)).toBe(false);
    onlineManager.setOnline(true);
    expect(freshFixDue(last, CADENCE, NOW)).toBe(true);
    stop();
  });

  it("do not hurry one that is still on its way or was taken", () => {
    const waiting: LastReport = { ...sent(1), lostBefore: 4 };
    retryNow(waiting);
    expect(awaitsAnswer(waiting, NOW)).toBe(true);
    const taken: LastReport = { ...sent(1), arrived: true };
    retryNow(taken);
    expect(freshFixDue(taken, CADENCE, NOW)).toBe(false);
  });
});

describe("a report on its way", () => {
  it("holds the next one back until it is answered, but not for ever", () => {
    expect(awaitsAnswer(sent(20), NOW)).toBe(true);
    expect(awaitsAnswer({ ...sent(1), arrived: false }, NOW)).toBe(false);
    expect(awaitsAnswer({ ...sent(1), arrived: true }, NOW)).toBe(false);
    expect(awaitsAnswer(sent(31), NOW)).toBe(false);
  });

  it("goes the other way only while it is still the present", () => {
    expect(mayFallBack(NOW - 10_000, NOW)).toBe(true);
    expect(mayFallBack(NOW - 3_600_000, NOW)).toBe(false);
  });

  it("tells a sample the server took from one it only answered, and has a time limit", async () => {
    const limits: number[] = [];
    const server = (acceptedCount: number) => ({
      reportLocations: async (_: unknown, options: { timeoutMs: number }) => {
        limits.push(options.timeoutMs);
        if (acceptedCount < 0) throw new Error("offline");
        return { acceptedCount };
      },
    });
    const sample = locationSample(fix(), { foreground: true, sequence: 1n });
    expect(await reportSample(server(1), sample)).toBe("taken");
    expect(await reportSample(server(0), sample)).toBe("skipped");
    expect(await reportSample(server(-1), sample)).toBe("failed");
    expect(limits).toEqual([10_000, 10_000, 10_000]);
  });
});

describe("skippedSuffices", () => {
  it("asks for another report soon until the server took one", () => {
    expect(skippedSuffices(NOTHING_DELIVERED)).toBe(false);
    expect(skippedSuffices(withReport(NOTHING_DELIVERED, false, HERE, NOW))).toBe(false);
    expect(skippedSuffices(withReport(NOTHING_DELIVERED, true, HERE, NOW))).toBe(true);
  });
});

describe("deliveryState", () => {
  it("says 'arriving' only once the server took a position", () => {
    expect(deliveryState(NOTHING_DELIVERED)).toBe("waiting");
    expect(deliveryState(withReport(NOTHING_DELIVERED, true, HERE, NOW))).toBe("arriving");
  });

  it("says so when reports keep failing, and keeps when the last one arrived", () => {
    const taken = withReport(NOTHING_DELIVERED, true, HERE, NOW);
    const once = withReport(taken, false, fix({ lat: 35.7 }), NOW + 5_000);
    // What the server did not take tells it no place.
    expect(once.at).toEqual({ lat: HERE.lat, lng: HERE.lng });
    expect(deliveryState(once)).toBe("arriving");
    const twice = withReport(once, false, HERE, NOW + 10_000);
    expect(deliveryState(twice)).toBe("undelivered");
    expect(twice.acceptedAt).toBe(NOW);
    expect(deliveryState(withReport(twice, true, HERE, NOW + 15_000))).toBe("arriving");
  });

  it("does not stay at 'waiting' when nothing ever arrived", () => {
    const never = withReport(withReport(NOTHING_DELIVERED, false, HERE, NOW), false, HERE, NOW);
    expect(deliveryState(never)).toBe("undelivered");
    expect(never.acceptedAt).toBeNull();
  });
});

describe("locationSample", () => {
  it("passes on that the system calls the position made up", () => {
    const context = { foreground: true, sequence: 1n };
    expect(locationSample(fix({ mocked: true }), context).mocked).toBe(true);
    expect(locationSample(fix({ mocked: false }), context).mocked).toBe(false);
    expect(locationSample(fix(), context).mocked).toBe(false);
  });

  it("keeps the moment the fix was taken and leaves out what the platform could not tell", () => {
    const sample = locationSample(fix({ speedMps: Number.NaN, headingDegrees: -1 }), {
      batteryPercent: 41.6,
      charging: false,
      foreground: false,
      sequence: 7n,
    });
    expect(toMillis(sample.recordedAt)).toBe(NOW);
    expect(sample.sequence).toBe(7n);
    expect(sample.speedMps).toBeUndefined();
    expect(sample.headingDegrees).toBeUndefined();
    expect(sample.batteryPercent).toBe(42);
    expect(sample.foreground).toBe(false);
  });
});

describe("nextSequence", () => {
  it("follows the clock while it moves on", () => {
    expect(nextSequence(0, NOW)).toBe(NOW);
    expect(nextSequence(NOW, NOW + 5_000)).toBe(NOW + 5_000);
  });

  it("goes on counting up when the clock goes back or stands still", () => {
    expect(nextSequence(NOW, NOW - 3_600_000)).toBe(NOW + 1);
    expect(nextSequence(NOW + 1, NOW + 1)).toBe(NOW + 2);
  });
});
