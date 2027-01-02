import { NetworkError } from "@tokuly/core/errors";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadModule, loadNow } from "./load-module";

/** The browser's `online` event, on a stand-in window, and a server that hands out code. */
const device = Object.assign(new EventTarget(), { location: { href: "https://tokuly.test/" } });
vi.stubGlobal("window", device);
vi.stubGlobal("fetch", async () => new Response());
const served = () => device.dispatchEvent(new Event("online"));

/** A load whose outcome the test decides. */
function chunk() {
  const attempts: { resolve(module: string): void; reject(): void }[] = [];
  const load = () =>
    new Promise<string>((resolve, reject) => attempts.push({ resolve, reject: () => reject() }));
  return { load, attempts };
}

const settle = () => new Promise((resolve) => setTimeout(resolve));

describe("loading a chunk", () => {
  let stop = () => {};
  afterEach(() => stop());

  it("tries again once the server hands out code after a failed load", async () => {
    const { load, attempts } = chunk();
    const loaded = vi.fn();
    stop = loadModule(load, loaded);
    attempts[0]?.reject();
    await settle();
    served();
    await vi.waitFor(() => expect(attempts).toHaveLength(2));
    attempts[1]?.resolve("module");
    await settle();
    expect(loaded).toHaveBeenCalledWith("module");
  });

  it("stops trying once stopped", async () => {
    const { load, attempts } = chunk();
    loadModule(load, vi.fn())();
    attempts[0]?.reject();
    await settle();
    served();
    await settle();
    expect(attempts).toHaveLength(1);
  });
});

describe("loading a chunk something waits on", () => {
  it("rejects with a network error, and loads again on the next call", async () => {
    const { load, attempts } = chunk();
    const first = loadNow(load);
    attempts[0]?.reject();
    await expect(first).rejects.toBeInstanceOf(NetworkError);

    const second = loadNow(load);
    attempts[1]?.resolve("module");
    await expect(second).resolves.toBe("module");
  });

  /** Loads, leaves the page, and has the browser end the load; what the load said since. */
  async function leftMeanwhile({ asked = false } = {}) {
    const { load, attempts } = chunk();
    const said = vi.fn();
    void loadNow(load).then(said, said);
    const leave = new Event("beforeunload", { cancelable: true });
    if (asked) leave.preventDefault();
    device.dispatchEvent(leave);
    attempts[0]?.reject();
    await settle();
    return said;
  }

  it("says nothing and asks for nothing when the page is left, whose loads the browser ends", async () => {
    const asked = vi.fn(async () => new Response());
    vi.stubGlobal("fetch", asked);
    expect(await leftMeanwhile()).not.toHaveBeenCalled();
    expect(asked).not.toHaveBeenCalled();
  });

  it("says at once that it failed when the person was asked whether to leave, and may have stayed", async () => {
    expect(await leftMeanwhile({ asked: true })).toHaveBeenCalledWith(expect.any(NetworkError));
  });

  it("says that it failed once the person is seen to have stayed", async () => {
    const said = await leftMeanwhile();
    device.dispatchEvent(new Event("pointerdown"));
    await settle();
    expect(said).toHaveBeenCalledWith(expect.any(NetworkError));
  });

  it("says that it failed when the browser brings the page back as it was left", async () => {
    const said = await leftMeanwhile();
    device.dispatchEvent(new Event("pageshow"));
    await settle();
    expect(said).not.toHaveBeenCalled();
    device.dispatchEvent(Object.assign(new Event("pageshow"), { persisted: true }));
    await settle();
    expect(said).toHaveBeenCalledWith(expect.any(NetworkError));
  });
});
