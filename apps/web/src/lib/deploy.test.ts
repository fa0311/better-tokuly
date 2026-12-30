import { VersionGate } from "@tokuly/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type * as Deploy from "./deploy";
import type * as Held from "./page-held";

const gate = { current: new VersionGate() };

const reload = vi.fn();
const tab = new Map<string, string>();
let entry = "https://tokuly.test/assets/index-old.js";

/** The page loads: its modules start anew, what the tab remembers stays. */
async function pageLoads(): Promise<{ deploy: typeof Deploy; held: typeof Held }> {
  vi.resetModules();
  gate.current = new VersionGate();
  const deploy = await import("./deploy");
  deploy.watchForRedeploy(gate.current);
  return { deploy, held: await import("./page-held") };
}
/** The page has made up its mind. */
const settle = () => new Promise((resolve) => setTimeout(resolve, 600));

describe("a page the server refuses for its version", () => {
  beforeEach(() => {
    vi.stubEnv("DEV", false);
    vi.stubGlobal("window", Object.assign(new EventTarget(), { location: { reload } }));
    vi.stubGlobal(
      "document",
      Object.assign(new EventTarget(), { querySelector: () => ({ src: entry }) }),
    );
    vi.stubGlobal("navigator", {});
    vi.stubGlobal("sessionStorage", {
      getItem: (key: string) => tab.get(key) ?? null,
      setItem: (key: string, value: string) => void tab.set(key, value),
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    reload.mockClear();
    tab.clear();
    entry = "https://tokuly.test/assets/index-old.js";
  });

  it("reloads by itself, and only once for a build", async () => {
    const { deploy } = await pageLoads();
    gate.current.close("CLIENT_OUTDATED");
    await settle();
    expect(reload).toHaveBeenCalledOnce();
    expect(deploy.versionNotice.getState().mismatch).toBeUndefined();

    const again = await pageLoads();
    gate.current.close("CLIENT_OUTDATED");
    await settle();
    expect(reload).toHaveBeenCalledOnce();
    expect(again.deploy.versionNotice.getState().mismatch).toBe("CLIENT_OUTDATED");

    entry = "https://tokuly.test/assets/index-new.js";
    await pageLoads();
    gate.current.close("CLIENT_OUTDATED");
    await settle();
    expect(reload).toHaveBeenCalledTimes(2);
  });

  it("says so instead while the person would lose something", async () => {
    const { deploy, held } = await pageLoads();
    const release = held.holdPage();
    gate.current.close("CLIENT_OUTDATED");
    await settle();
    expect(reload).not.toHaveBeenCalled();
    expect(deploy.versionNotice.getState().mismatch).toBe("CLIENT_OUTDATED");
    release();
  });

  it("does not reload for a server that is behind", async () => {
    const { deploy } = await pageLoads();
    gate.current.close("SERVER_OUTDATED");
    await settle();
    expect(reload).not.toHaveBeenCalled();
    expect(deploy.versionNotice.getState().mismatch).toBe("SERVER_OUTDATED");
  });
});

describe("a page that is looked at again", () => {
  const HOUR = 60 * 60_000;
  let status = 200;
  const asked = vi.fn(async () => ({ status, ok: status < 400 }));
  const page = () => document as unknown as EventTarget & { visibilityState: string };
  const looksAgain = async () => {
    page().dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(1_000);
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubEnv("DEV", false);
    vi.stubGlobal("window", Object.assign(new EventTarget(), { location: { reload } }));
    vi.stubGlobal(
      "document",
      Object.assign(new EventTarget(), {
        querySelector: () => ({ src: entry }),
        visibilityState: "visible",
      }),
    );
    vi.stubGlobal("fetch", asked);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    asked.mockClear();
    reload.mockClear();
    status = 200;
  });

  it("offers the new build once its own is gone, and leaves the reload to the person", async () => {
    const { deploy } = await pageLoads();
    vi.advanceTimersByTime(HOUR + 1);
    await looksAgain();
    expect(asked).toHaveBeenCalledExactlyOnceWith(entry, { method: "HEAD", cache: "no-store" });
    expect(deploy.versionNotice.getState().newBuild).toBe(false);

    status = 404;
    vi.advanceTimersByTime(HOUR + 1);
    await looksAgain();
    expect(deploy.versionNotice.getState()).toEqual({ mismatch: undefined, newBuild: true });
    expect(reload).not.toHaveBeenCalled();
  });

  it("asks at most once an hour, never while it is hidden, and takes no answer for none", async () => {
    const { deploy } = await pageLoads();
    vi.advanceTimersByTime(HOUR / 2);
    await looksAgain();
    expect(asked).not.toHaveBeenCalled();

    vi.advanceTimersByTime(HOUR);
    page().visibilityState = "hidden";
    await looksAgain();
    expect(asked).not.toHaveBeenCalled();

    page().visibilityState = "visible";
    asked.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await looksAgain();
    await looksAgain();
    expect(asked).toHaveBeenCalledOnce();
    expect(deploy.versionNotice.getState().newBuild).toBe(false);
  });
});
