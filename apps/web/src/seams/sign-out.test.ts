import { afterEach, describe, expect, it, vi } from "vitest";
import { forgetSignedOutAccount, KEPT_STORAGE, type SignOutCleanup } from "./sign-out";

/** The storage keys (or how they start) named by the app's code that touches browser storage. */
function storageKeysInCode(): Map<string, string> {
  const sources = import.meta.glob<string>(["../**/*.ts", "../**/*.tsx", "!../**/*.test.*"], {
    query: "?raw",
    import: "default",
    eager: true,
  });
  const keys = new Map<string, string>();
  for (const [path, source] of Object.entries(sources)) {
    if (!/localStorage|sessionStorage|DeviceMemory|GiftStore/.test(source)) continue;
    for (const [, key] of source.matchAll(/["'`](tokuly[._][A-Za-z0-9._:-]*)/g)) {
      // Protobuf names, file names and the server's modules are no storage keys.
      if (!key || /\.v\d|\.toml$|::/.test(key)) continue;
      keys.set(key, path);
    }
  }
  return keys;
}

/** A browser's storage. */
function storage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    key: (index: number) => [...values.keys()][index] ?? null,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key),
    clear: () => values.clear(),
  };
}

/** A storage whose own keys are its entries (`Object.keys(localStorage)` in a browser). */
function browserStorage(): Storage {
  const backing = storage();
  return new Proxy(backing, {
    ownKeys: () => Array.from({ length: backing.length }, (_, i) => backing.key(i) ?? ""),
    getOwnPropertyDescriptor: (target, key) =>
      typeof key === "string" && backing.getItem(key) !== null
        ? { value: backing.getItem(key), enumerable: true, configurable: true }
        : Reflect.getOwnPropertyDescriptor(target, key),
  });
}

const cleanup = (forget: SignOutCleanup["forget"]) => async () => ({
  default: { forget } satisfies SignOutCleanup,
});

describe("signing out", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("keeps only entries the app's code still names", () => {
    const named = [...storageKeysInCode().keys()];
    const stale = Object.keys(KEPT_STORAGE).filter((entry) => !named.includes(entry));
    expect(stale).toEqual([]);
  });

  it("leaves nothing of the previous account in this browser's storage", async () => {
    const local = browserStorage();
    const session = browserStorage();
    vi.stubGlobal("window", {
      localStorage: local,
      sessionStorage: session,
      addEventListener: () => {},
    });
    // Everything the code may write, as an account would: per-account keys end in its ID.
    for (const key of storageKeysInCode().keys()) {
      const name = /[.:]$/.test(key) ? `${key}user-1` : key;
      local.setItem(name, "1");
      session.setItem(name, "1");
    }
    await forgetSignedOutAccount({}, []);

    for (const left of [local, session]) {
      const kept = Object.keys(left).filter(
        (key) =>
          !(key in KEPT_STORAGE) &&
          !Object.keys(KEPT_STORAGE).some((start) => start.endsWith(".") && key.startsWith(start)),
      );
      expect(kept).toEqual([]);
    }
    expect(local.getItem("tokuly.theme")).toBe("1");
    expect(local.getItem("tokuly.map.stopOwed.user-1")).toBe("1");
    expect(local.getItem("tokuly.emoji.showSensitive")).toBeNull();
  });

  it("forgets how far the pages were scrolled at once, and writes none of it down as the page goes", async () => {
    // As a document begins: nobody signed out in it yet.
    vi.resetModules();
    const { placesKey } = await import("#/lib/scroll-places");
    const { forgetSignedOutAccount } = await import("./sign-out");
    const session = browserStorage();
    const page = new EventTarget();
    vi.stubGlobal("sessionStorage", session);
    vi.stubGlobal("window", {
      localStorage: browserStorage(),
      sessionStorage: session,
      addEventListener: page.addEventListener.bind(page),
    });
    const at = (key: string) => ({ href: "/", state: { __TSR_key: key } }) as never;
    const stored = "tsr-scroll-restoration-v1_3";
    const before = placesKey(at("talk"));
    session.setItem(stored, JSON.stringify({ [before]: { page: { scrollY: 700 } } }));
    // A cleanup that never arrives holds nothing up.
    void forgetSignedOutAccount({}, [() => new Promise(() => {})]);
    expect(session.getItem(stored)).toBeNull();
    expect(placesKey(at("talk"))).not.toBe(before);

    // The router writes all it has as the document goes.
    const since = placesKey(at("login"));
    const all = { [before]: { page: { scrollY: 700 } }, [since]: { page: { scrollY: 40 } } };
    session.setItem(stored, JSON.stringify(all));
    page.dispatchEvent(new Event("pagehide"));
    expect(JSON.parse(session.getItem(stored)!)).toEqual({ login: { page: { scrollY: 40 } } });
  });

  it("goes on when one cleanup fails", async () => {
    vi.stubGlobal("window", {
      localStorage: browserStorage(),
      sessionStorage: browserStorage(),
      addEventListener: () => {},
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    const after = vi.fn();
    await forgetSignedOutAccount({}, [
      cleanup(() => {
        throw new Error("a broken feature");
      }),
      cleanup(after),
    ]);
    expect(after).toHaveBeenCalledOnce();
  });

  it("returns when a cleanup is done, not when it has begun, and goes on without one that hangs", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("window", { localStorage: browserStorage(), sessionStorage: browserStorage() });
    let deleted = false;
    const deleting = cleanup(async () => {
      await new Promise((resolve) => setTimeout(resolve, 100));
      deleted = true;
    });
    const done = forgetSignedOutAccount({}, [deleting]).then(() => deleted);
    await vi.advanceTimersByTimeAsync(100);
    expect(await done).toBe(true);

    const returned = vi.fn();
    void forgetSignedOutAccount({}, [cleanup(() => new Promise(() => {}))]).then(returned);
    await vi.advanceTimersByTimeAsync(1_999);
    expect(returned).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(returned).toHaveBeenCalledOnce();
  });

  it("tries a cleanup that did not arrive again", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("window", {
      localStorage: browserStorage(),
      sessionStorage: browserStorage(),
      addEventListener: () => {},
    });
    const forget = vi.fn();
    const load = vi
      .fn<() => Promise<{ default: SignOutCleanup }>>()
      .mockRejectedValueOnce(new TypeError("Failed to fetch dynamically imported module"))
      .mockImplementation(cleanup(forget));
    const done = forgetSignedOutAccount({}, [load]);
    await vi.runAllTimersAsync();
    await done;
    expect(forget).toHaveBeenCalledOnce();
  });

  it("starts the page anew when a cleanup never arrives, after removing the account's storage", async () => {
    vi.useFakeTimers();
    vi.spyOn(console, "error").mockImplementation(() => {});
    const local = browserStorage();
    const replace = vi.fn();
    vi.stubGlobal("window", {
      localStorage: local,
      sessionStorage: browserStorage(),
      location: { replace },
      addEventListener: () => {},
    });
    local.setItem("tokuly.chat.draft.c1", "ひみつ");
    const loaded = vi.fn();
    let returned = false;
    void forgetSignedOutAccount({}, [
      () => Promise.reject(new TypeError("Failed to fetch dynamically imported module")),
      cleanup(loaded),
    ]).then(() => (returned = true));
    expect(local.getItem("tokuly.chat.draft.c1")).toBeNull();
    await vi.runAllTimersAsync();
    expect(loaded).toHaveBeenCalledOnce();
    expect(replace).toHaveBeenCalledWith("/");
    expect(returned).toBe(false);
  });
});
