import { create } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { Code, ConnectError, createRouterTransport } from "@connectrpc/connect";
import { identity, type RefreshTokenStore, Session } from "@tokuly/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { KEYCHAIN_MOMENT_MS, keychainWithMemory, type Mark } from "./token-store";

/** The OS keychain with the token of the last run; `reachable` says whether it answers right now. */
function keychain(reachable = true) {
  let kept: string | null = "from-last-run";
  const chain = {
    reachable,
    kept: () => kept,
    store: {
      get: async () => {
        if (!chain.reachable) throw new Error("no secret service");
        return kept;
      },
      set: async (token) => {
        if (!chain.reachable) throw new Error("no secret service");
        kept = token;
      },
      clear: async () => {
        if (!chain.reachable) throw new Error("no secret service");
        kept = null;
      },
    } satisfies RefreshTokenStore,
  };
  return chain;
}

/** The webview's storage, which outlives a run. */
function mark(): Mark & { on: boolean } {
  const held = {
    on: false,
    read: () => held.on,
    write: (on: boolean) => {
      held.on = on;
    },
  };
  return held;
}

describe("refresh token store", () => {
  it("resumes from the keychain and keeps every rotated token there", async () => {
    const chain = keychain();
    const store = keychainWithMemory(chain.store, () => {}, mark());
    expect(await store.get()).toBe("from-last-run");
    await store.set("rotated");
    expect(chain.kept()).toBe("rotated");
    expect(await store.get()).toBe("rotated");
    await store.clear();
    expect(chain.kept()).toBeNull();
    expect(await store.get()).toBeNull();
  });

  it("stays signed in for this run when the keychain cannot be reached, and says so once", async () => {
    let told = 0;
    const store = keychainWithMemory(keychain(false).store, () => told++, mark());
    expect(await store.get()).toBeNull();
    await store.set("first");
    await store.set("second");
    expect(await store.get()).toBe("second");
    expect(told).toBe(1);
    await store.clear();
    expect(await store.get()).toBeNull();
  });
});

describe("signing out while the keychain cannot be reached", () => {
  /** Signed in from the keychain, then signed out while it was out of reach. */
  async function signedOutOffline() {
    const chain = keychain();
    const storage = mark();
    const run = keychainWithMemory(chain.store, () => {}, storage);
    expect(await run.get()).toBe("from-last-run");
    chain.reachable = false;
    await run.clear();
    expect(await run.get()).toBeNull();
    return { chain, storage, restart: () => keychainWithMemory(chain.store, () => {}, storage) };
  }

  it("does not sign back in on the next start: the token is deleted then", async () => {
    const { chain, restart } = await signedOutOffline();
    chain.reachable = true;
    expect(await restart().get()).toBeNull();
    expect(chain.kept()).toBeNull();
    // Done once: the start after it reads the keychain as usual.
    await chain.store.set("signed-in-again");
    expect(await restart().get()).toBe("signed-in-again");
  });

  it("reads nothing from the keychain while the token cannot be deleted", async () => {
    const { chain, storage, restart } = await signedOutOffline();
    chain.reachable = true;
    const deleteFails = { ...chain.store, clear: () => Promise.reject(new Error("locked")) };
    expect(await keychainWithMemory(deleteFails, () => {}, storage).get()).toBeNull();
    expect(chain.kept()).toBe("from-last-run");
    expect(await restart().get()).toBeNull();
  });

  it("keeps an account signed in after it, once the keychain holds its token", async () => {
    const { chain, restart } = await signedOutOffline();
    chain.reachable = true;
    const next = restart();
    await next.set("next-account");
    expect(await restart().get()).toBe("next-account");
  });

  it("signs out after a write the keychain is still busy with, not before it", async () => {
    const chain = keychain();
    let answer = () => {};
    const asked = new Promise<void>((resolve) => {
      answer = resolve;
    });
    const set = chain.store.set;
    chain.store.set = async (token) => {
      await asked;
      await set(token);
    };
    const store = keychainWithMemory(chain.store, () => {}, mark());
    const kept = store.set("rotated");
    const out = store.clear();
    answer();
    await Promise.all([kept, out]);
    expect(chain.kept()).toBeNull();
  });

  it("still owes the delete when the keychain goes away after such a write", async () => {
    const chain = keychain();
    let answer = () => {};
    const asked = new Promise<void>((resolve) => {
      answer = resolve;
    });
    const set = chain.store.set;
    chain.store.set = async (token) => {
      await asked;
      await set(token);
      chain.reachable = false;
    };
    const forgetting = mark();
    const store = keychainWithMemory(chain.store, () => {}, forgetting);
    const kept = store.set("rotated");
    const out = store.clear();
    answer();
    await Promise.all([kept, out]);
    expect(chain.kept()).toBe("rotated");
    expect(forgetting.on).toBe(true);
    // The next start reads nothing until the delete has worked, and so does not sign back in.
    expect(await keychainWithMemory(chain.store, () => {}, forgetting).get()).toBeNull();
  });
});

describe("while the system asks the person before the keychain answers", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  /** A start whose read waits for the person; `answer` is what they decide. */
  function asking() {
    const chain = keychain();
    let answer!: (allowed: boolean) => void;
    const answered = new Promise<boolean>((resolve) => {
      answer = resolve;
    });
    const { get } = chain.store;
    chain.store.get = async () => {
      if (!(await answered)) throw new Error("the person said no");
      return get();
    };
    const storage = mark();
    const store = keychainWithMemory(chain.store, () => {}, storage);
    const told: string[] = [];
    store.subscribe(() => told.push(store.patience));
    return { chain, storage, store, told, answer };
  }

  it("says so after a moment, and when it is over", async () => {
    const { store, told, answer } = asking();
    const read = store.get();
    await vi.advanceTimersByTimeAsync(KEYCHAIN_MOMENT_MS - 1);
    expect(store.patience).toBe("quiet");
    await vi.advanceTimersByTimeAsync(1);
    expect(store.patience).toBe("waiting");
    answer(true);
    expect(await read).toBe("from-last-run");
    expect(told).toEqual(["waiting", "answered"]);
  });

  it("says nothing when the keychain answers at once", async () => {
    const { store, told, answer } = asking();
    answer(true);
    await store.get();
    await vi.advanceTimersByTimeAsync(10 * KEYCHAIN_MOMENT_MS);
    expect(told).toEqual([]);
  });

  it("lets the person sign in again, and keeps that sign-in once it is asked no more", async () => {
    const { chain, store, answer } = asking();
    const read = store.get();
    const kept = store.set("signed-in-again");
    await vi.advanceTimersByTimeAsync(KEYCHAIN_MOMENT_MS);
    await kept;
    expect(await store.get()).toBe("signed-in-again");
    expect(chain.kept()).toBe("from-last-run");
    answer(false);
    expect(await read).toBe("signed-in-again");
    await vi.advanceTimersByTimeAsync(0);
    expect(chain.kept()).toBe("signed-in-again");
  });

  it("does not lose a sign-in to an answer that comes while it is being kept", async () => {
    const { chain, store, answer } = asking();
    // "Allow", not "Always Allow": the system asks again before it keeps the new token.
    chain.store.set = () => new Promise(() => {});
    const refreshes: string[] = [];
    const transport = createRouterTransport(({ service }) =>
      service(identity.AuthService, {
        refreshToken: ({ refreshToken }) => {
          refreshes.push(refreshToken);
          if (refreshToken === "signed-in-again") return tokens("rotated");
          // Signing in again on this computer ended the session before.
          throw new ConnectError("ended", Code.Unauthenticated);
        },
      }),
    );
    const tokens = (refreshToken: string) =>
      create(identity.AuthResponseSchema, {
        accessToken: `access-${refreshToken}`,
        accessTokenExpiresAt: timestampFromMs(Date.now() + 15 * 60_000),
        refreshToken,
        sessionId: "again",
        me: { user: { id: "alice" } },
      });
    const session = new Session(transport, store);
    void session.restore();
    await vi.advanceTimersByTimeAsync(KEYCHAIN_MOMENT_MS);
    session.assumeSignedOut();
    const adopted = session.adopt(tokens("signed-in-again"));
    answer(true);
    await vi.advanceTimersByTimeAsync(3 * KEYCHAIN_MOMENT_MS);
    expect(await adopted).toBe(true);
    expect(refreshes).not.toContain("from-last-run");
    expect(session.state).toMatchObject({ status: "signedIn", sessionId: "again" });
    // What the next refresh needs is still there.
    expect(await store.get()).not.toBeNull();
  });

  // Waits for a decision (#2996): the next start goes on as whoever was signed in before the update.
  it.skip("does not go back to the session before when the new sign-in could not be kept", async () => {
    const { chain, storage, store, answer } = asking();
    chain.store.set = async () => {
      throw new Error("the person said no");
    };
    const read = store.get();
    const kept = store.set("of-another-account");
    answer(false);
    await Promise.all([read, kept]);
    const nextStart = keychainWithMemory(keychain().store, () => {}, storage);
    expect(await nextStart.get()).not.toBe("from-last-run");
  });

  it("lets the person sign out, and owes the delete until it is done", async () => {
    const { chain, storage, store, answer } = asking();
    void store.get();
    const out = store.clear();
    await vi.advanceTimersByTimeAsync(KEYCHAIN_MOMENT_MS);
    await out;
    expect(storage.on).toBe(true);
    answer(true);
    await vi.advanceTimersByTimeAsync(0);
    expect(chain.kept()).toBeNull();
    expect(storage.on).toBe(false);
  });
});
