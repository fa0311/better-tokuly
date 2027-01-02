import { create, toJson } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { Code, ConnectError, createRouterTransport, type Transport } from "@connectrpc/connect";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  type AuthResponse,
  AuthResponseSchema,
  AuthService,
  type Me,
  MeSchema,
} from "./gen/tokuly/identity/v1/identity_pb.js";
import {
  type BrowserSession,
  type OwedSignOut,
  type RefreshTokenStore,
  Session,
  type SessionAnswer,
  type SignOutScope,
} from "./session.js";

const MINUTE = 60_000;

/** The tokens the server hands out for `userId`'s session, valid for `validMs`. */
function tokens(userId: string, sessionId = "s1", validMs = 15 * MINUTE): AuthResponse {
  return create(AuthResponseSchema, {
    accessToken: `at-${userId}-${Date.now()}`,
    accessTokenExpiresAt: timestampFromMs(Date.now() + validMs),
    refreshToken: `rt-${userId}-${Date.now()}`,
    sessionId,
    me: { user: { id: userId } },
  });
}

/** A phone's secure storage. */
function memoryStore(
  token: string | null = "rt-start",
): RefreshTokenStore & { token: string | null } {
  const store = {
    token,
    get: async () => store.token,
    set: async (next: string) => {
      store.token = next;
    },
    clear: async () => {
      store.token = null;
    },
  };
  return store;
}

/** The auth service: each refresh answers with what `answer` says; everything sent is kept. */
function server() {
  const fake = {
    refreshes: [] as string[],
    /** What was switched to: the token sent, and the ones named beside it. */
    switches: [] as { refreshToken: string; parkedRefreshTokens: string[] }[],
    switchAnswer: (): Promise<AuthResponse> => Promise.resolve(tokens("alice")),
    signOuts: [] as { allSessions: boolean; authorization: string | null; refreshToken: string }[],
    answer: (): Promise<AuthResponse> => Promise.resolve(tokens("alice")),
    signOutFails: false,
    signOutAnswer: async () => ({}),
  };
  const transport = createRouterTransport(({ service }) =>
    service(AuthService, {
      refreshToken: (request) => {
        fake.refreshes.push(request.refreshToken);
        return fake.answer();
      },
      switchAccount: ({ refreshToken, parkedRefreshTokens }) => {
        fake.switches.push({ refreshToken, parkedRefreshTokens });
        return fake.switchAnswer();
      },
      signOut: (request, context) => {
        fake.signOuts.push({
          allSessions: request.allSessions,
          authorization: context.requestHeader.get("authorization"),
          refreshToken: request.refreshToken,
        });
        if (fake.signOutFails) throw new ConnectError("down", Code.Unavailable);
        return fake.signOutAnswer();
      },
    }),
  );
  return { fake, transport };
}

/** A promise and the hands that settle it. */
function later<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const rateLimited = (seconds?: number) =>
  new ConnectError(
    "slow down",
    Code.ResourceExhausted,
    seconds === undefined ? {} : { "retry-after": String(seconds) },
  );

describe("Session", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  describe("resuming", () => {
    it("signs in with the stored refresh token and keeps the one it is given", async () => {
      const { fake, transport } = server();
      const store = memoryStore();
      const session = new Session(transport, store);
      expect(session.state.status).toBe("unknown");

      expect(await session.restore()).toBe(true);
      expect(fake.refreshes).toEqual(["rt-start"]);
      expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s1" });
      expect(store.token).toMatch(/^rt-alice-/);
    });

    it("is signed out without asking when the device holds no token", async () => {
      const { fake, transport } = server();
      const session = new Session(transport, memoryStore(null));
      expect(await session.restore()).toBe(false);
      expect(fake.refreshes).toEqual([]);
      expect(session.state.status).toBe("signedOut");
    });

    it("forgets a token the server refused", async () => {
      const { fake, transport } = server();
      fake.answer = () => Promise.reject(new ConnectError("no", Code.Unauthenticated));
      const store = memoryStore();
      const session = new Session(transport, store);
      expect(await session.restore()).toBe(false);
      expect(session.state.status).toBe("signedOut");
      expect(store.token).toBeNull();
    });

    it("keeps the token when the server cannot be reached, for the next start", async () => {
      const { fake, transport } = server();
      fake.answer = () => Promise.reject(new ConnectError("offline", Code.Unavailable));
      const store = memoryStore();
      const session = new Session(transport, store);
      expect(await session.restore()).toBe(false);
      expect(session.state).toMatchObject({
        status: "unknown",
        unanswered: { code: Code.Unavailable },
      });
      expect(store.token).toBe("rt-start");
    });

    describe("in a browser that ends the request of a page that goes with an empty answer", () => {
      /** A page of it, whose worker renews with `outside`. */
      function page(transport: Transport, outside: () => Promise<SessionAnswer | undefined>) {
        const asked = vi.fn(outside);
        const browser: BrowserSession = {
          alone: (work) => work(),
          tell: () => {},
          hear: () => () => {},
          outside: asked,
        };
        const session = new Session(transport, undefined, undefined, browser);
        const states: string[] = [];
        session.subscribe(({ status }) => states.push(status));
        return { session, states, asked };
      }

      it("has the worker ask, and is never signed out by it", async () => {
        const { fake, transport } = server();
        fake.answer = () => Promise.resolve(create(AuthResponseSchema));
        const { session, states, asked } = page(
          transport,
          async () => toJson(AuthResponseSchema, tokens("alice")) as SessionAnswer,
        );
        expect(await session.restore()).toBe(true);
        expect(asked).toHaveBeenCalledOnce();
        expect(states).toEqual(["signedIn"]);
      });

      it("is asked again where no worker answers, and signed in once the server does", async () => {
        const { fake, transport } = server();
        fake.answer = () => Promise.resolve(create(AuthResponseSchema));
        const { session, states } = page(transport, async () => undefined);
        expect(await session.restore()).toBe(false);
        expect(session.state).toMatchObject({
          status: "unknown",
          unanswered: expect.any(ConnectError),
        });
        fake.answer = () => Promise.resolve(tokens("alice"));
        expect(await session.refresh()).toBe(true);
        expect(states).not.toContain("signedOut");
      });

      it("keeps whoever is signed in", async () => {
        const { fake, transport } = server();
        const { session, states } = page(transport, async () => undefined);
        await session.restore();
        fake.answer = () => Promise.resolve(create(AuthResponseSchema));
        expect(await session.refresh()).toBe(false);
        expect(session.state.status).toBe("signedIn");
        expect(states).not.toContain("signedOut");
      });

      it("is signed out at once by the server's own no, at the start and later, and by the second factor", async () => {
        const no = () => Promise.reject(new ConnectError("over", Code.Unauthenticated));
        const factor = () =>
          Promise.resolve(create(AuthResponseSchema, { mfaRequired: true, sessionId: "s1" }));
        for (const over of [no, factor]) {
          const { fake, transport } = server();
          fake.answer = over;
          const atStart = page(transport, async () => undefined);
          expect(await atStart.session.restore()).toBe(false);
          expect(atStart.session.state.status).toBe("signedOut");

          fake.answer = () => Promise.resolve(tokens("alice"));
          const later = page(transport, async () => undefined);
          expect(await later.session.restore()).toBe(true);
          fake.answer = over;
          expect(await later.session.refresh()).toBe(false);
          expect(later.session.state.status).toBe("signedOut");
          expect(atStart.asked).not.toHaveBeenCalled();
          expect(later.asked).not.toHaveBeenCalled();
        }
      });
    });

    describe("while the server does not answer", () => {
      beforeEach(() => void vi.useFakeTimers());
      afterEach(() => void vi.useRealTimers());
      const away = () => Promise.reject(new ConnectError("away", Code.Unavailable));

      it("says that it is asked again, by itself or by the person, and stays unanswered meanwhile", async () => {
        const { fake, transport } = server();
        fake.answer = away;
        const session = new Session(transport, memoryStore());
        await session.restore();
        const unanswered = expect.any(ConnectError);
        expect(session.state).toEqual({ status: "unknown", unanswered });
        let fail = (_: unknown) => {};
        fake.answer = () =>
          new Promise((_, no) => {
            fail = no;
          });
        const asked = session.refresh();
        expect(session.state).toEqual({ status: "unknown", unanswered, asking: true });
        const joined = session.refresh();
        await vi.advanceTimersByTimeAsync(0);
        fail(new ConnectError("still away", Code.Unavailable));
        expect([await asked, await joined]).toEqual([false, false]);
        expect(session.state).toMatchObject({ status: "unknown", unanswered, asking: false });
        fake.answer = () => Promise.resolve(tokens("alice"));
        expect(await session.refresh()).toBe(true);
        expect(session.state.status).toBe("signedIn");
      });

      it("asks again by itself until it says who is signed in", async () => {
        const { fake, transport } = server();
        fake.answer = away;
        const session = new Session(transport, memoryStore());
        const statuses: string[] = [];
        session.subscribe((state) => statuses.push(state.status));
        await session.restore();
        await vi.advanceTimersByTimeAsync(60_000);
        expect(new Set(statuses)).toEqual(new Set(["unknown"]));
        // Ever more rarely: a minute is no reason for a request a second.
        expect(fake.refreshes.length).toBeLessThan(12);

        fake.answer = () => Promise.resolve(tokens("alice"));
        await vi.advanceTimersByTimeAsync(15_000);
        expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s1" });
      });

      it("is signed out only once the server says so", async () => {
        const { fake, transport } = server();
        fake.answer = away;
        const session = new Session(transport, memoryStore());
        await session.restore();
        fake.answer = () => Promise.reject(new ConnectError("no", Code.Unauthenticated));
        await vi.advanceTimersByTimeAsync(15_000);
        expect(session.state).toEqual({ status: "signedOut" });
        const asked = fake.refreshes.length;
        await vi.advanceTimersByTimeAsync(60_000);
        expect(fake.refreshes).toHaveLength(asked);
      });

      it("leaves it at what the person did meanwhile", async () => {
        const { fake, transport } = server();
        fake.answer = away;
        const session = new Session(transport, memoryStore());
        await session.restore();
        await session.adopt(tokens("mallory", "s9"));
        const asked = fake.refreshes.length;
        await vi.advanceTimersByTimeAsync(60_000);
        expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s9" });
        expect(fake.refreshes).toHaveLength(asked);
      });
    });

    describe("with the account the app remembered", () => {
      const remembered = () => ({
        me: create(MeSchema, { user: { id: "alice", handle: "alice" } }),
        sessionId: "s1",
      });

      it("starts as that account when the server cannot be reached, and refreshes at the first request", async () => {
        const { fake, transport } = server();
        fake.answer = () => Promise.reject(new ConnectError("offline", Code.Unavailable));
        const store = memoryStore();
        const session = new Session(transport, store);
        expect(await session.restore(remembered())).toBe(false);
        expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s1" });
        // Nothing is sent in its name without a token.
        await expect(session.accessToken()).rejects.toMatchObject({ code: Code.Unavailable });
        expect(session.state.status).toBe("signedIn");
        fake.answer = () => Promise.resolve(tokens("alice"));
        expect(await session.accessToken()).toMatch(/^at-alice-/);
        expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s1" });
      });

      it("is signed out when the server refuses the token, now or once it answers", async () => {
        const { fake, transport } = server();
        fake.answer = () => Promise.reject(new ConnectError("no", Code.Unauthenticated));
        const refused = new Session(transport, memoryStore());
        await refused.restore(remembered());
        expect(refused.state.status).toBe("signedOut");

        fake.answer = () => Promise.reject(new ConnectError("offline", Code.Unavailable));
        const store = memoryStore();
        const later = new Session(transport, store);
        await later.restore(remembered());
        fake.answer = () => Promise.reject(new ConnectError("no", Code.Unauthenticated));
        expect(await later.accessToken()).toBeNull();
        expect(later.state.status).toBe("signedOut");
        expect(store.token).toBeNull();
      });

      it("is nobody when the device holds no token", async () => {
        const { transport } = server();
        const session = new Session(transport, memoryStore(null));
        await session.restore(remembered());
        expect(session.state.status).toBe("signedOut");
      });

      // What the app kept is that account's: it is never shown under another's tokens.
      it("goes stale when the token turns out to be somebody else's", async () => {
        const { fake, transport } = server();
        fake.answer = () => Promise.reject(new ConnectError("offline", Code.Unavailable));
        const session = new Session(transport, memoryStore());
        await session.restore(remembered());
        const changes: string[] = [];
        session.onAccountChange(({ userId }) => changes.push(userId));
        fake.answer = () => Promise.resolve(tokens("mallory", "s9"));
        await expect(session.accessToken()).rejects.toThrow();
        expect(changes).toEqual(["mallory"]);
        expect(session.isStale).toBe(true);
      });
    });

    it("waits out a rate limit as the server names it, with every caller on one attempt", async () => {
      const { fake, transport } = server();
      fake.answer = () => Promise.reject(rateLimited(3));
      const session = new Session(transport, memoryStore());
      const first = session.restore();
      const second = session.restore();
      await vi.advanceTimersByTimeAsync(0);
      expect(fake.refreshes).toHaveLength(1);
      // Rate-limited says nothing about the session: still unknown, not signed out.
      expect(session.state.status).toBe("unknown");

      fake.answer = () => Promise.resolve(tokens("alice"));
      await vi.advanceTimersByTimeAsync(2_999);
      expect(fake.refreshes).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(1);
      expect(await first).toBe(true);
      expect(await second).toBe(true);
      expect(fake.refreshes).toHaveLength(2);
    });

    it("says after two minutes of a server that keeps limiting that it goes unanswered, keeping the token", async () => {
      const { fake, transport } = server();
      fake.answer = () => Promise.reject(rateLimited(60));
      const store = memoryStore();
      const session = new Session(transport, store);
      const resumed = session.restore();
      await vi.advanceTimersByTimeAsync(120_000);
      expect(await resumed).toBe(false);
      expect(fake.refreshes).toHaveLength(3);
      expect(session.state).toMatchObject({
        status: "unknown",
        unanswered: expect.any(ConnectError),
      });
      expect(store.token).toBe("rt-start");
    });

    it("lets a sign-in made during a rate-limit wait stand", async () => {
      const { fake, transport } = server();
      fake.answer = () => Promise.reject(rateLimited(10));
      const session = new Session(transport, memoryStore());
      const resumed = session.restore();
      await vi.advanceTimersByTimeAsync(0);
      expect(await session.adopt(tokens("bob", "s2"))).toBe(true);
      await vi.advanceTimersByTimeAsync(10_000);
      expect(await resumed).toBe(true);
      expect(fake.refreshes).toHaveLength(1);
      expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s2" });
    });
  });

  describe("the access token", () => {
    it("is refreshed once for every caller that needs one at the same time", async () => {
      const { fake, transport } = server();
      const answer = later<AuthResponse>();
      fake.answer = () => answer.promise;
      const session = new Session(transport, memoryStore());
      const asked = [session.accessToken(), session.accessToken(), session.refresh()];
      await vi.advanceTimersByTimeAsync(0);
      const response = tokens("alice");
      answer.resolve(response);
      expect(await Promise.all(asked)).toEqual([response.accessToken, response.accessToken, true]);
      expect(fake.refreshes).toHaveLength(1);
    });

    it("is handed out as it is while valid, and refreshed behind the scenes in its last minute", async () => {
      const { fake, transport } = server();
      const session = new Session(transport, memoryStore());
      const first = tokens("alice", "s1", 5 * MINUTE);
      await session.adopt(first);

      expect(await session.accessToken()).toBe(first.accessToken);
      expect(fake.refreshes).toHaveLength(0);

      vi.advanceTimersByTime(4 * MINUTE + 1);
      // Still valid: used now, a new one is on its way.
      expect(await session.accessToken()).toBe(first.accessToken);
      await vi.advanceTimersByTimeAsync(0);
      expect(fake.refreshes).toHaveLength(1);
      expect(await session.accessToken()).not.toBe(first.accessToken);
    });

    it("says when it is to be replaced, for whoever does so ahead of the calls", async () => {
      const { transport } = server();
      const session = new Session(transport, memoryStore());
      expect(session.renewalInMs()).toBeUndefined();
      await session.adopt(tokens("alice", "s1", 5 * MINUTE));
      expect(session.renewalInMs()).toBe(4 * MINUTE);
      vi.advanceTimersByTime(6 * MINUTE);
      expect(session.renewalInMs()).toBe(-2 * MINUTE);
      // A clock ahead of the server's: the next one would be over as soon.
      await session.adopt(tokens("alice", "s1", -MINUTE));
      expect(session.renewalInMs()).toBeUndefined();
      await session.signOut();
      expect(session.renewalInMs()).toBeUndefined();
    });

    it("is null once signed out", async () => {
      const { transport } = server();
      const session = new Session(transport, memoryStore(null));
      await session.restore();
      expect(await session.accessToken()).toBeNull();
      expect(session.peekAccessToken()).toBeNull();
    });
  });

  describe("a refresh that is not answered", () => {
    const LIMIT = 10_000;
    const never = () => new Promise<AuthResponse>(() => {});
    /** What a request without a network fails with (`errorMessage` reads it so). */
    const noNetwork = { code: Code.Unknown, cause: expect.any(TypeError) };

    /** Signed in, with an access token that ran out. */
    async function expired(store = memoryStore()) {
      const { fake, transport } = server();
      const session = new Session(transport, store);
      await session.adopt(tokens("alice", "s1", MINUTE));
      vi.advanceTimersByTime(2 * MINUTE);
      return { fake, session, store };
    }

    it("fails every call that waited, in time, and signs nobody out", async () => {
      const { fake, session, store } = await expired();
      const kept = store.token;
      fake.answer = never;
      const waiting = [session.accessToken(), session.accessToken()];
      const failed = Promise.all(
        waiting.map((call) => expect(call).rejects.toMatchObject(noNetwork)),
      );
      const settled = vi.fn();
      void Promise.allSettled(waiting).then(settled);
      await vi.advanceTimersByTimeAsync(LIMIT - 1);
      expect(settled).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);
      await failed;
      expect(fake.refreshes).toHaveLength(1);
      expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s1" });
      expect(store.token).toBe(kept);
    });

    it("lets the next call start another, with the token it still holds", async () => {
      const { fake, session, store } = await expired();
      const kept = store.token;
      fake.answer = never;
      const refreshed = session.refresh();
      await vi.advanceTimersByTimeAsync(LIMIT);
      expect(await refreshed).toBe(false);

      const response = tokens("alice");
      fake.answer = () => Promise.resolve(response);
      expect(await session.accessToken()).toBe(response.accessToken);
      expect(fake.refreshes).toEqual([kept, kept]);
      expect(store.token).toBe(response.refreshToken);
    });

    it("is adopted when its answer comes late, so that the next one sends no spent token", async () => {
      const { fake, session, store } = await expired();
      const late = later<AuthResponse>();
      fake.answer = () => late.promise;
      const refreshed = session.refresh();
      await vi.advanceTimersByTimeAsync(LIMIT);
      expect(await refreshed).toBe(false);

      // A second one is waited for when the answer to the first comes: the call goes out with it.
      const call = session.accessToken();
      await vi.advanceTimersByTimeAsync(5_000);
      const response = tokens("alice");
      fake.answer = never;
      late.resolve(response);
      expect(await call).toBe(response.accessToken);
      expect(store.token).toBe(response.refreshToken);
      await session.settled();
    });

    it("is under way until its request ends, for whoever moves the token", async () => {
      const { fake, session } = await expired();
      fake.answer = never;
      void session.refresh();
      const settled = vi.fn();
      void session.settled().then(settled);
      await vi.advanceTimersByTimeAsync(29_999);
      expect(settled).not.toHaveBeenCalled();
      await vi.advanceTimersByTimeAsync(1);
      expect(settled).toHaveBeenCalledOnce();
    });

    it("does not touch a sign-in made after it was given up", async () => {
      const { fake, transport } = server();
      const session = new Session(transport);
      const late = later<AuthResponse>();
      fake.answer = () => late.promise;
      const resumed = session.restore();
      await vi.advanceTimersByTimeAsync(LIMIT);
      expect(await resumed).toBe(false);

      const changed = vi.fn();
      session.onAccountChange(changed);
      expect(await session.adopt(tokens("bob", "s2"))).toBe(true);
      late.resolve(tokens("alice"));
      await vi.advanceTimersByTimeAsync(0);
      expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s2" });
      expect(changed).not.toHaveBeenCalled();
    });

    it("counts a fault of the server as no answer, but not a refusal", async () => {
      const reason = (name: string) => ({ "x-tokuly-error": name });
      const { fake, session } = await expired();
      fake.answer = () =>
        Promise.reject(new ConnectError("fault", Code.Internal, reason("INTERNAL")));
      await expect(session.accessToken()).rejects.toMatchObject({ code: Code.Internal });
      expect(session.state.status).toBe("signedIn");

      const start = server();
      start.fake.answer = () =>
        Promise.reject(new ConnectError("no", Code.PermissionDenied, reason("ACCOUNT_BANNED")));
      const suspended = new Session(start.transport);
      expect(await suspended.restore()).toBe(false);
      expect(suspended.state).toEqual({ status: "signedOut" });
    });

    it.each([
      ["gives the token of the session before", "rt-start"],
      ["is refused", null],
    ])("lets a sign-in stand that was made while the store waited, when it %s", async (_, read) => {
      const { fake, transport } = server();
      const store = memoryStore();
      const asked = later<string | null>();
      const session = new Session(transport, { ...store, get: () => asked.promise });
      const restored = session.restore();
      await session.adopt(tokens("bob", "s2"));
      asked.resolve(read);
      await restored;
      expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s2" });
      expect(fake.refreshes).toEqual([]);
    });

    it.each<[string, (answer: ReturnType<typeof later<AuthResponse>>) => void]>([
      ["gives tokens", (answer) => answer.resolve(tokens("alice"))],
      [
        "says the session is over",
        (answer) => answer.reject(new ConnectError("ended", Code.Unauthenticated)),
      ],
    ])("lets a sign-in stand that is being kept when it %s", async (_, settle) => {
      const { fake, transport } = server();
      const store = memoryStore();
      const keeping = later<void>();
      const session = new Session(transport, {
        ...store,
        clear: store.clear,
        set: async (next) => {
          await store.set(next);
          await keeping.promise;
        },
      });
      const answer = later<AuthResponse>();
      fake.answer = () => answer.promise;
      const restored = session.restore();
      await vi.advanceTimersByTimeAsync(0);
      expect(fake.refreshes).toEqual(["rt-start"]);
      const bob = tokens("bob", "s2");
      const adopted = session.adopt(bob);
      settle(answer);
      await vi.advanceTimersByTimeAsync(0);
      expect(store.token).toBe(bob.refreshToken);
      keeping.resolve();
      expect(await adopted).toBe(true);
      await restored;
      expect(store.token).toBe(bob.refreshToken);
      expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s2" });
      expect(session.peekAccessToken()).toBe(bob.accessToken);
    });

    it("lets a sign-in stand that was made while its own tokens were being kept", async () => {
      const { transport } = server();
      const store = memoryStore();
      const keeping = later<void>();
      const session = new Session(transport, {
        ...store,
        set: async (next) => {
          await store.set(next);
          if (next.startsWith("rt-alice")) await keeping.promise;
        },
      });
      const restored = session.restore();
      await vi.advanceTimersByTimeAsync(0);
      expect(store.token).toMatch(/^rt-alice/);
      const bob = tokens("bob", "s2");
      expect(await session.adopt(bob)).toBe(true);
      keeping.resolve();
      await restored;
      expect(store.token).toBe(bob.refreshToken);
      expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s2" });
      expect(session.peekAccessToken()).toBe(bob.accessToken);
    });

    it("is not adopted late once another was", async () => {
      const { fake, session, store } = await expired();
      const late = later<AuthResponse>();
      fake.answer = () => late.promise;
      const refreshed = session.refresh();
      await vi.advanceTimersByTimeAsync(LIMIT);
      expect(await refreshed).toBe(false);

      const next = tokens("alice");
      fake.answer = () => Promise.resolve(next);
      expect(await session.refresh()).toBe(true);
      late.resolve(create(AuthResponseSchema, { ...tokens("alice"), refreshToken: "rt-late" }));
      await vi.advanceTimersByTimeAsync(0);
      expect(store.token).toBe(next.refreshToken);
      expect(session.peekAccessToken()).toBe(next.accessToken);
    });

    it("gets its time once more when the device slept through it", async () => {
      const { fake, session } = await expired();
      const answer = later<AuthResponse>();
      fake.answer = () => answer.promise;
      const refreshed = session.refresh();
      await vi.advanceTimersByTimeAsync(LIMIT - 1);
      vi.setSystemTime(Date.now() + 5 * MINUTE);
      await vi.advanceTimersByTimeAsync(1);
      // The answer had arrived; it is read only now.
      answer.resolve(tokens("alice"));
      expect(await refreshed).toBe(true);

      fake.answer = never;
      const again = session.refresh();
      await vi.advanceTimersByTimeAsync(LIMIT - 1);
      vi.setSystemTime(Date.now() + 5 * MINUTE);
      await vi.advanceTimersByTimeAsync(1 + LIMIT);
      expect(await again).toBe(false);
    });

    it("at the start leaves it open who is signed in, and keeps the token", async () => {
      const { fake, transport } = server();
      fake.answer = never;
      const store = memoryStore();
      const session = new Session(transport, store);
      const resumed = session.restore();
      await vi.advanceTimersByTimeAsync(LIMIT);
      expect(await resumed).toBe(false);
      expect(session.state).toEqual({
        status: "unknown",
        unanswered: expect.any(ConnectError),
      });
      expect(store.token).toBe("rt-start");
    });

    it("at the start shows the remembered account, whose next call refreshes", async () => {
      const { fake, transport } = server();
      fake.answer = never;
      const session = new Session(transport, memoryStore());
      const me = tokens("alice").me as Me;
      const resumed = session.restore({ me, sessionId: "s1" });
      await vi.advanceTimersByTimeAsync(LIMIT);
      expect(await resumed).toBe(false);
      expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s1" });

      fake.answer = () => Promise.resolve(tokens("alice"));
      expect(await session.accessToken()).toMatch(/^at-alice-/);
    });

    it("shows the remembered account long before that, and adopts the answer when it comes", async () => {
      const { fake, transport } = server();
      const answer = Promise.withResolvers<ReturnType<typeof tokens>>();
      fake.answer = () => answer.promise;
      const session = new Session(transport, memoryStore());
      const me = tokens("alice").me as Me;
      void session.restore(async () => ({ me, sessionId: "s1" }));
      await vi.advanceTimersByTimeAsync(2_900);
      expect(fake.refreshes).toHaveLength(1);
      expect(session.state.status).toBe("unknown");
      await vi.advanceTimersByTimeAsync(200);
      expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s1" });
      expect(session.peekAccessToken()).toBeNull();
      answer.resolve(tokens("alice"));
      await vi.advanceTimersByTimeAsync(0);
      expect(session.peekAccessToken()).toMatch(/^at-alice-/);
      expect(fake.refreshes).toHaveLength(1);
    });

    it("waits on when nothing is remembered", async () => {
      const { fake, transport } = server();
      fake.answer = never;
      const session = new Session(transport, memoryStore());
      // Kept when the page opened; another tab signed the account out while this one waited.
      let kept: { me: Me; sessionId: string } | undefined = {
        me: tokens("alice").me as Me,
        sessionId: "s1",
      };
      const resumed = session.restore(async () => kept);
      await vi.advanceTimersByTimeAsync(1_000);
      kept = undefined;
      await vi.advanceTimersByTimeAsync(LIMIT - 1_001);
      expect(session.state.status).toBe("unknown");
      await vi.advanceTimersByTimeAsync(1);
      expect(await resumed).toBe(false);
      expect(session.state).toEqual({
        status: "unknown",
        unanswered: expect.any(ConnectError),
      });
    });

    it("in one tab does not keep another from refreshing with the cookie they share", async () => {
      // The server: a rotation whose answer the first tab never gets, repeated for the second.
      let cookie = "rt-1";
      const { fake, transport } = server();
      const [first, second] = [new Session(transport), new Session(transport)];
      for (const tab of [first, second]) await tab.adopt(tokens("alice", "s1", MINUTE));
      vi.advanceTimersByTime(2 * MINUTE);
      const seen: string[] = [];
      let lost = false;
      fake.answer = () => {
        seen.push(cookie);
        if (!lost) {
          lost = true;
          return never();
        }
        cookie = "rt-2";
        return Promise.resolve(tokens("alice"));
      };
      const waiting = expect(first.accessToken()).rejects.toMatchObject(noNetwork);
      await vi.advanceTimersByTimeAsync(0);
      expect(await second.accessToken()).toMatch(/^at-alice-/);
      await vi.advanceTimersByTimeAsync(LIMIT);
      await waiting;
      expect(await first.accessToken()).toMatch(/^at-alice-/);
      expect(seen).toEqual(["rt-1", "rt-1", "rt-2"]);
      for (const tab of [first, second])
        expect(tab.state).toMatchObject({ status: "signedIn", sessionId: "s1" });
    });
  });

  // The answer to a switch to another account was lost: the server parked this one, which this
  // device goes on as.
  describe("a session the server parked", () => {
    const switchRequired = () =>
      new ConnectError("parked", Code.FailedPrecondition, { "x-tokuly-error": "SWITCH_REQUIRED" });
    /** The store of a phone's account in use, which knows of one parked beside it. */
    const inUse = () => Object.assign(memoryStore(), { beside: async () => ["rt-bob"] });
    /** Signed in as alice, the access token run out, parked on the server. */
    async function parked(store?: RefreshTokenStore) {
      const { fake, transport } = server();
      const session = new Session(transport, store);
      await session.adopt(tokens("alice"));
      vi.setSystemTime(Date.now() + 20 * MINUTE);
      fake.answer = () => Promise.reject(switchRequired());
      return { fake, session };
    }

    it("is switched back to at the next refresh, and goes on", async () => {
      const store = inUse();
      const { fake, session } = await parked(store);
      const held = store.token;
      const changed = vi.fn();
      session.onAccountChange(changed);
      expect(await session.accessToken()).toMatch(/^at-alice-/);
      expect(fake.switches).toEqual([{ refreshToken: held, parkedRefreshTokens: ["rt-bob"] }]);
      expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s1" });
      expect(store.token).toMatch(/^rt-alice-/);
      expect(store.token).not.toBe(held);
      expect(changed).not.toHaveBeenCalled();
    });

    it("is switched back to by a browser, whose cookies say which it is", async () => {
      const { fake, session } = await parked();
      expect(await session.refresh()).toBe(true);
      expect(fake.switches).toEqual([{ refreshToken: "", parkedRefreshTokens: [] }]);
      expect(session.state.status).toBe("signedIn");
    });

    it("is switched back to at a start", async () => {
      const { fake, transport } = server();
      fake.answer = () => Promise.reject(switchRequired());
      const session = new Session(transport);
      expect(await session.restore()).toBe(true);
      expect(session.state.status).toBe("signedIn");
    });

    it("stays on the device when its second factor is asked for", async () => {
      const store = inUse();
      const { fake, session } = await parked(store);
      const held = store.token;
      fake.switchAnswer = async () =>
        create(AuthResponseSchema, { mfaRequired: true, sessionId: "s1" });
      expect(await session.accessToken()).toBeNull();
      expect(session.state).toEqual({ status: "signedOut", setAside: "s1" });
      expect(store.token).toBe(held);
    });

    it("stays signed in while the switch is not answered, and is tried again", async () => {
      const store = inUse();
      const { fake, session } = await parked(store);
      const held = store.token;
      fake.switchAnswer = () => Promise.reject(new ConnectError("offline", Code.Unavailable));
      await expect(session.accessToken()).rejects.toThrow("offline");
      expect(session.state.status).toBe("signedIn");
      expect(store.token).toBe(held);
      fake.switchAnswer = async () => tokens("alice");
      expect(await session.accessToken()).toMatch(/^at-alice-/);
    });

    it("is not switched to by work done as an account that is meant to be parked", async () => {
      const store = memoryStore();
      const { fake, session } = await parked(store);
      const held = store.token;
      expect(await session.refresh()).toBe(false);
      expect(fake.switches).toEqual([]);
      expect(store.token).toBe(held);
    });
  });

  describe("another account", () => {
    it("a refresh that comes back as someone else is not adopted, and nothing is sent again", async () => {
      const { fake, transport } = server();
      const store = memoryStore();
      const session = new Session(transport, store);
      await session.restore();
      const aliceToken = store.token;
      const changes: unknown[] = [];
      session.onAccountChange((next) => changes.push(next));
      const states: string[] = [];
      session.subscribe((state) => states.push(state.status));

      // Another tab of this browser switched to Bob.
      fake.answer = () => Promise.resolve(tokens("bob", "s2"));
      expect(await session.refresh()).toBe(false);
      expect(changes).toEqual([{ userId: "bob", sessionId: "s2" }]);
      expect(session.isStale).toBe(true);
      // Still Alice's screen, and none of Bob's tokens kept for it.
      expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s1" });
      expect(states).toEqual([]);
      expect(store.token).toBe(aliceToken);
      expect(session.peekAccessToken()).toBeNull();
      await expect(session.accessToken()).rejects.toMatchObject({ code: Code.Aborted });

      // Nothing more goes out, as either account.
      expect(await session.refresh()).toBe(false);
      expect(await session.adopt(tokens("alice"))).toBe(false);
      expect(fake.refreshes).toHaveLength(2);
    });

    it("another session of the same person counts as another account", async () => {
      const { fake, transport } = server();
      const session = new Session(transport, memoryStore());
      await session.restore();
      const changes: unknown[] = [];
      session.onAccountChange((next) => changes.push(next));
      fake.answer = () => Promise.resolve(tokens("alice", "s9"));
      expect(await session.refresh()).toBe(false);
      expect(changes).toEqual([{ userId: "alice", sessionId: "s9" }]);
      expect(session.isStale).toBe(true);
    });

    it("a refresh of the same session is no change", async () => {
      const { transport } = server();
      const session = new Session(transport, memoryStore());
      await session.restore();
      const changes = vi.fn();
      session.onAccountChange(changes);
      expect(await session.refresh()).toBe(true);
      expect(changes).not.toHaveBeenCalled();
      expect(session.isStale).toBe(false);
    });
  });

  describe("signing out", () => {
    it("tells the server with the token it holds, and forgets everything", async () => {
      const { fake, transport } = server();
      const store = memoryStore();
      const session = new Session(transport, store);
      await session.restore();
      const token = session.peekAccessToken();
      const refreshToken = store.token;
      expect(await session.signOut(true)).toBe(true);
      expect(fake.signOuts).toEqual([
        { allSessions: true, authorization: `Bearer ${token}`, refreshToken },
      ]);
      expect(session.state.status).toBe("signedOut");
      expect(store.token).toBeNull();
      expect(await session.accessToken()).toBeNull();
    });

    it("signs out here even when the server cannot be reached", async () => {
      const { fake, transport } = server();
      fake.signOutFails = true;
      const store = memoryStore();
      const session = new Session(transport, store);
      await session.restore();
      await session.signOut();
      expect(session.state.status).toBe("signedOut");
      expect(store.token).toBeNull();
    });

    it("names the session by its refresh token once the access token has run out", async () => {
      const { fake, transport } = server();
      const store = memoryStore();
      const session = new Session(transport, store);
      await session.restore();
      const refreshToken = store.token;
      await vi.advanceTimersByTimeAsync(60 * MINUTE);
      expect(await session.signOut()).toBe(true);
      expect(fake.signOuts).toEqual([{ allSessions: false, authorization: null, refreshToken }]);
      expect(fake.refreshes).toHaveLength(1);
      expect(store.token).toBeNull();
    });

    it("does not take a yes for the end of a session it could not name", async () => {
      const { fake, transport } = server();
      const store = memoryStore();
      const session = new Session(transport, store);
      await session.restore();
      await vi.advanceTimersByTimeAsync(60 * MINUTE);
      store.get = () => Promise.reject(new Error("moved elsewhere"));
      expect(await session.signOut()).toBe(false);
      expect(fake.signOuts).toEqual([]);
      expect(session.state.status).toBe("signedOut");
    });

    it("does not keep the person waiting for a server that never answers", async () => {
      const { fake, transport } = server();
      fake.signOutAnswer = () => new Promise(() => {});
      const session = new Session(transport, memoryStore());
      await session.restore();
      const out = session.signOut();
      await vi.advanceTimersByTimeAsync(10_000);
      expect(await out).toBe(false);
      expect(session.state.status).toBe("signedOut");
    });

    it("leaves a store that ends what it owes the token until the server said yes", async () => {
      const { fake, transport } = server();
      const told: string[] = [];
      const keeping = (name: string) => {
        const store = memoryStore();
        return Object.assign(store, {
          leave: async () => void told.push(`${name} leaves`),
          clear: async () => void told.push(`${name} clears`),
        });
      };
      for (const [name, fails] of [
        ["one", true],
        ["two", false],
      ] as const) {
        fake.signOutFails = fails;
        const session = new Session(transport, keeping(name));
        await session.restore();
        expect(await session.signOut()).toBe(!fails);
        expect(session.state.status).toBe("signedOut");
      }
      expect(told).toEqual(["one leaves", "two leaves", "two clears"]);
    });

    it("does not let a refresh that was on its way sign the account back in", async () => {
      const { fake, transport } = server();
      const store = memoryStore();
      const session = new Session(transport, store);
      await session.restore();
      const answer = later<AuthResponse>();
      fake.answer = () => answer.promise;
      const refreshed = session.refresh();
      await vi.advanceTimersByTimeAsync(0);

      await session.signOut();
      answer.resolve(tokens("alice"));
      expect(await refreshed).toBe(false);
      expect(session.state.status).toBe("signedOut");
      expect(store.token).toBeNull();
      expect(session.peekAccessToken()).toBeNull();
    });

    it("does not let the refusal of a refresh from before a sign-out end the account signed in since", async () => {
      const { fake, transport } = server();
      const store = memoryStore();
      const session = new Session(transport, store);
      await session.restore();
      const answer = later<AuthResponse>();
      fake.answer = () => answer.promise;
      const refreshed = session.refresh();
      await vi.advanceTimersByTimeAsync(0);

      await session.signOut();
      expect(await session.adopt(tokens("bob", "s2"))).toBe(true);
      answer.reject(new ConnectError("that session ended", Code.Unauthenticated));
      expect(await refreshed).toBe(false);
      expect(session.state).toMatchObject({ status: "signedIn", sessionId: "s2" });
      expect(store.token).toMatch(/^rt-bob-/);
    });
  });

  describe("a browser's sign-out the server did not hear of", () => {
    /** The storage the tabs of a browser share. */
    function browser() {
      const { fake, transport } = server();
      const storage = { owed: null as SignOutScope | null };
      const owed: OwedSignOut = {
        read: () => storage.owed,
        write: (next) => {
          storage.owed = next;
        },
      };
      return { fake, storage, tab: () => new Session(transport, undefined, owed) };
    }
    const everywhere = { allSessions: true, allAccountsOnDevice: false };

    it("is noted while the server is asked, and no longer once it said yes", async () => {
      const { fake, storage, tab } = browser();
      const session = tab();
      await session.restore();
      const answer = later<object>();
      fake.signOutAnswer = () => answer.promise;
      const out = session.signOut(true);
      await vi.advanceTimersByTimeAsync(0);
      expect(storage.owed).toEqual(everywhere);
      answer.resolve({});
      expect(await out).toBe(true);
      expect(storage.owed).toBeNull();
    });

    it("is asked for again at the next start, as it was meant, and the cookie is not used", async () => {
      const { fake, storage, tab } = browser();
      const session = tab();
      await session.restore();
      fake.signOutFails = true;
      expect(await session.signOut(true)).toBe(false);
      expect(storage.owed).toEqual(everywhere);

      fake.signOutFails = false;
      fake.signOuts.length = fake.refreshes.length = 0;
      const next = tab();
      expect(await next.restore()).toBe(false);
      await vi.advanceTimersByTimeAsync(0);
      expect(next.state.status).toBe("signedOut");
      expect(fake.refreshes).toEqual([]);
      expect(fake.signOuts).toEqual([{ allSessions: true, authorization: null, refreshToken: "" }]);
      expect(storage.owed).toBeNull();
    });

    it("comes before a sign-in, whose cookie would take the place of the one to end", async () => {
      const { fake, storage, tab } = browser();
      const session = tab();
      await session.restore();
      fake.signOutFails = true;
      await session.signOut();
      fake.signOutFails = false;
      const answer = later<object>();
      fake.signOutAnswer = () => answer.promise;
      let asked = false;
      const signIn = session.accessToken().then(() => {
        asked = true;
      });
      await vi.advanceTimersByTimeAsync(0);
      expect(asked).toBe(false);
      answer.resolve({});
      await signIn;
      expect(storage.owed).toBeNull();
    });

    it("signs the other tab out when that asks for its next token", async () => {
      const { fake, tab } = browser();
      const [here, there] = [tab(), tab()];
      await Promise.all([here.restore(), there.restore()]);
      fake.signOutFails = true;
      await here.signOut();
      fake.refreshes.length = 0;
      await vi.advanceTimersByTimeAsync(60 * MINUTE);
      expect(await there.accessToken()).toBeNull();
      expect(there.state.status).toBe("signedOut");
      expect(fake.refreshes).toEqual([]);
    });

    it("does not let the other tab's answer that comes meanwhile bring the account back", async () => {
      const { fake, storage, tab } = browser();
      const [here, there] = [tab(), tab()];
      await Promise.all([here.restore(), there.restore()]);
      const answer = later<AuthResponse>();
      fake.answer = () => answer.promise;
      const refreshed = there.refresh();
      await vi.advanceTimersByTimeAsync(0);
      fake.signOutFails = true;
      await here.signOut();
      answer.resolve(tokens("alice"));
      expect(await refreshed).toBe(false);
      expect(there.state.status).toBe("signedOut");
      expect(storage.owed).not.toBeNull();
    });

    it("is never asked of the session signed in since", async () => {
      const { fake, storage, tab } = browser();
      const session = tab();
      await session.restore();
      fake.signOutFails = true;
      await session.signOut();
      await session.accessToken();
      expect(await session.adopt(tokens("bob", "s2"))).toBe(true);
      expect(storage.owed).toBeNull();
      fake.signOuts.length = 0;
      fake.signOutFails = false;
      expect(await session.refresh()).toBe(false); // Alice's tokens: another account's.
      expect(fake.signOuts).toEqual([]);
    });
  });
});
