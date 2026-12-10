import { create, identity } from "@tokuly/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { asksToVerifyEmail, watchEmailVerification } from "./verification";

describe("asksToVerifyEmail", () => {
  it("goes by what the server says, not by the address alone", () => {
    expect(asksToVerifyEmail(null)).toBe(false);
    expect(asksToVerifyEmail(create(identity.MeSchema, { emailVerified: false }))).toBe(false);
    expect(asksToVerifyEmail(create(identity.MeSchema, { emailVerificationRequired: true }))).toBe(
      true,
    );
  });
});

describe("watchEmailVerification", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-10T00:00:00Z"));
  });
  afterEach(() => vi.useRealTimers());

  function wakes() {
    let listener: (() => void) | undefined;
    const stop = vi.fn();
    return {
      onWake: (given: () => void) => {
        listener = given;
        return stop;
      },
      wake: () => listener?.(),
      stop,
    };
  }

  it("asks again when the app comes back, once for a burst", async () => {
    const recheck = vi.fn(() => Promise.resolve());
    const { onWake, wake, stop } = wakes();
    const end = watchEmailVerification(true, recheck, onWake);
    wake();
    wake();
    await vi.advanceTimersByTimeAsync(1_000);
    wake();
    expect(recheck).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(5_000);
    wake();
    expect(recheck).toHaveBeenCalledTimes(2);
    end();
    expect(stop).toHaveBeenCalled();
  });

  it("keeps asking after a refresh that failed, and never listens for an account that is let in", async () => {
    const recheck = vi.fn(() => Promise.reject(new Error("offline")));
    const { onWake, wake } = wakes();
    watchEmailVerification(true, recheck, onWake);
    wake();
    await vi.advanceTimersByTimeAsync(6_000);
    wake();
    expect(recheck).toHaveBeenCalledTimes(2);

    const idle = wakes();
    const listen = vi.fn(idle.onWake);
    watchEmailVerification(false, recheck, listen);
    expect(listen).not.toHaveBeenCalled();
  });
});
