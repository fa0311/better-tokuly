import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { browserSession, STUCK_MS } from "./browser-session.js";

/**
 * The locks of one browser (https://w3c.github.io/web-locks/), as far as a turn uses them, seen from each of its
 * pages. `sleep`: the page no longer runs, but is not gone. `close`: it is, and with it what it held or waited for.
 */
function browser() {
  interface Held {
    name: string;
    clientId: string;
    lost: (why: unknown) => void;
  }
  interface Waiting {
    name: string;
    clientId: string;
    grant: () => void;
  }
  const held = new Map<string, Held>();
  let queue: Waiting[] = [];
  const next = (name: string) => {
    held.delete(name);
    const first = queue.find((waiting) => waiting.name === name);
    queue = queue.filter((waiting) => waiting !== first);
    first?.grant();
  };
  const page = (clientId: string) => {
    const request = (
      name: string,
      ...[first, second]: [() => Promise<unknown>] | [LockOptions, () => Promise<unknown>]
    ) =>
      new Promise<unknown>((resolve, reject) => {
        const [options, turn] = second
          ? [first as LockOptions, second]
          : [{}, first as () => Promise<unknown>];
        const grant = () => {
          const mine: Held = { name, clientId, lost: reject };
          held.set(name, mine);
          void turn().then((value) => {
            if (held.get(name) !== mine) return;
            resolve(value);
            next(name);
          });
        };
        if (options.steal) {
          held.get(name)?.lost(new DOMException("taken over", "AbortError"));
          grant();
        } else if (!held.has(name)) grant();
        else {
          const waiting = { name, clientId, grant };
          queue.push(waiting);
          options.signal?.addEventListener("abort", () => {
            if (!queue.includes(waiting)) return;
            queue = queue.filter((other) => other !== waiting);
            reject(options.signal?.reason);
          });
        }
      });
    const query = async () => ({ held: [...held.values()] });
    return {
      session: browserSession({ request, query } as unknown as LockManager),
      close: () => {
        queue = queue.filter((other) => other.clientId !== clientId);
        for (const lock of [...held.values()]) if (lock.clientId === clientId) next(lock.name);
      },
    };
  };
  return { page };
}

/** A work that says when it runs, and ends when told. */
function work(log: string[], name: string) {
  let end = () => {};
  const run = () => {
    log.push(name);
    return new Promise<string>((resolve) => {
      end = () => resolve(name);
    });
  };
  return { run, end: () => end() };
}

const settle = () => vi.advanceTimersByTimeAsync(0);
const never = () => new Promise<never>(() => {});

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

it("lets one page work at a time, in the order they came", async () => {
  const { page } = browser();
  const log: string[] = [];
  const [a, b, c] = ["a", "b", "c"].map((name) => work(log, name));
  const done = [a, b, c].map((each, at) => page(String(at)).session.alone(each!.run));
  await settle();
  expect(log).toEqual(["a"]);
  a!.end();
  await settle();
  expect(log).toEqual(["a", "b"]);
  b!.end();
  await settle();
  c!.end();
  expect(await Promise.all(done)).toEqual(["a", "b", "c"]);
});

it("lets a page's own works overlap, and keeps its turn until the last is over", async () => {
  const { page } = browser();
  const log: string[] = [];
  const own = page("1").session;
  const [first, second, other] = ["first", "second", "other"].map((name) => work(log, name));
  void own.alone(first!.run);
  await settle();
  void own.alone(second!.run);
  void page("2").session.alone(other!.run);
  await settle();
  expect(log).toEqual(["first", "second"]);
  first!.end();
  await settle();
  expect(log).toEqual(["first", "second"]);
  second!.end();
  await settle();
  expect(log).toEqual(["first", "second", "other"]);
});

it("passes the turn on after a work that failed, and from a page that is closed in the middle of it", async () => {
  const { page } = browser();
  const failed = page("1").session.alone(() => Promise.reject(new Error("no network")));
  await expect(failed).rejects.toThrow("no network");
  const gone = page("2");
  void gone.session.alone(never);
  await settle();
  const next = page("3").session.alone(async () => "went on");
  await settle();
  gone.close();
  expect(await next).toBe("went on");
});

it("takes the turn from a page that was put to sleep in it, one after the other", async () => {
  const { page } = browser();
  void page("asleep").session.alone(never);
  await settle();
  const log: string[] = [];
  const [b, c] = ["b", "c"].map((name) => work(log, name));
  void page("2").session.alone(b!.run);
  void page("3").session.alone(c!.run);
  await vi.advanceTimersByTimeAsync(STUCK_MS - 1);
  expect(log).toEqual([]);
  await vi.advanceTimersByTimeAsync(1);
  expect(log).toHaveLength(1);
  (log[0] === "b" ? b : c)!.end();
  await settle();
  expect(log).toHaveLength(2);
});

it("works at once where the browser has no locks, or refuses them", async () => {
  expect(await browserSession(undefined).alone(async () => "none")).toBe("none");
  const refused = () => Promise.reject(new DOMException("storage is off", "SecurityError"));
  const locks = { request: refused, query: refused } as unknown as LockManager;
  expect(await browserSession(locks).alone(async () => "refused")).toBe("refused");
});

it("tells the others what it was given, and not itself", async () => {
  vi.useRealTimers();
  const [one, other] = [browserSession(), browserSession()];
  const own = vi.fn();
  const endOwn = one.hear(own);
  const heard = new Promise((resolve) => {
    const end = other.hear((answer) => {
      end();
      resolve(answer);
    });
  });
  one.tell({ accessToken: "at", sessionId: "s1", cameAtMs: 0 });
  expect(await heard).toEqual({ accessToken: "at", sessionId: "s1", cameAtMs: 0 });
  expect(own).not.toHaveBeenCalled();
  endOwn();
});

describe("a message that arrives after the turn has passed on", () => {
  /** The channels of a browser, whose messages arrive when `deliver` is called. */
  function lateChannels() {
    const open: Set<EventTarget> = new Set();
    let under: (() => void)[] = [];
    vi.stubGlobal(
      "BroadcastChannel",
      class extends EventTarget {
        constructor() {
          super();
          open.add(this);
        }
        postMessage(data: unknown) {
          for (const other of open)
            if (other !== this)
              under.push(() => other.dispatchEvent(new MessageEvent("message", { data })));
        }
      },
    );
    return () => {
      const all = under;
      under = [];
      for (const each of all) each();
    };
  }
  afterEach(() => void vi.unstubAllGlobals());

  it("is waited for by who waited for the turn, until it is heard", async () => {
    const deliver = lateChannels();
    const { page } = browser();
    const [one, other] = [page("1").session, page("2").session];
    const log: string[] = [];
    other.hear(async () => {
      await Promise.resolve();
      log.push("heard");
    });
    const first = work(log, "first");
    void one.alone(async () => {
      await first.run();
      one.tell({ accessToken: "at", sessionId: "s1", cameAtMs: 0 });
    });
    await settle();
    void other.alone(async () => log.push("second"));
    await settle();
    first.end();
    await vi.advanceTimersByTimeAsync(500);
    expect(log).toEqual(["first"]);
    deliver();
    await settle();
    expect(log).toEqual(["first", "heard", "second"]);
  });

  it("holds nobody up who came after it was told, nor its own page, nor for longer than a second", async () => {
    lateChannels();
    const { page } = browser();
    const one = page("1").session;
    const log: string[] = [];
    const first = work(log, "first");
    void one.alone(async () => {
      await first.run();
      one.tell({ sessionId: "s1", cameAtMs: 0 });
    });
    // Asked for before the page has its turn: a turn of its own.
    void one.alone(async () => log.push("its own"));
    const waited = page("2").session.alone(async () => log.push("waited"));
    await settle();
    first.end();
    await settle();
    expect(log).toEqual(["first", "its own"]);
    await vi.advanceTimersByTimeAsync(1_000);
    await waited;
    expect(log).toEqual(["first", "its own", "waited"]);
    void page("3").session.alone(async () => log.push("came later"));
    await settle();
    expect(log).toEqual(["first", "its own", "waited", "came later"]);
  });
});
