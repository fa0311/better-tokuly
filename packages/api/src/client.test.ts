import { create, type DescMessage, type MessageInitShape, toBinary } from "@bufbuild/protobuf";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { Code, ConnectError } from "@connectrpc/connect";
import { afterEach, describe, expect, it, vi } from "vitest";
import { type ApiOptions, createApi } from "./client.js";
import { errorReason } from "./errors.js";
import {
  AccountService,
  AccountSuspendedSchema,
  AuthResponseSchema,
  AuthService,
  CancelAccountDeletionResponseSchema,
  GetMeResponseSchema,
  RequestAccountDeletionResponseSchema,
} from "./gen/tokuly/identity/v1/identity_pb.js";
import {
  GetAssetResponseSchema,
  MediaService,
  type WatchAssetResponse,
  WatchAssetResponseSchema,
} from "./gen/tokuly/media/v1/media_pb.js";
import { ANSWER_LIMIT_MS } from "./limits.js";
import type { ServerClock, SessionAnswer } from "./session.js";
import { API_VERSION } from "./version.js";

/** A server that takes the second token it hands out and refuses the first as expired. */
function server() {
  const sent: string[] = [];
  let issued = 0;
  const fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    const path = new URL(String(input)).pathname.split("/").pop() ?? "";
    const token = new Headers(init?.headers).get("authorization")?.replace("Bearer ", "") ?? "";
    sent.push(token ? `${path} ${token}` : path);
    if (path === "RefreshToken") {
      const auth = create(AuthResponseSchema, {
        accessToken: `at-${++issued}`,
        accessTokenExpiresAt: timestampFromMs(Date.now() + 900_000),
        sessionId: "s1",
        me: { user: { id: "alice" } },
      });
      return new Response(toBinary(AuthResponseSchema, auth) as BodyInit, {
        headers: { "content-type": "application/proto" },
      });
    }
    // The end of a Connect stream: a flag, the length, and the error.
    const end = new TextEncoder().encode(
      JSON.stringify(
        token === "at-1"
          ? {
              error: { code: "unauthenticated", message: "sign in again" },
              metadata: { "x-tokuly-error": ["TOKEN_EXPIRED"] },
            }
          : {},
      ),
    );
    const frame = new Uint8Array(5 + end.length);
    frame[0] = 2;
    new DataView(frame.buffer).setUint32(1, end.length);
    frame.set(end, 5);
    return new Response(frame, { headers: { "content-type": "application/connect+proto" } });
  }) as typeof globalThis.fetch;
  return { sent, fetch };
}

/** The server's clock as an app knows it: by the last answer that said the time. */
function serverClock(): ServerClock {
  let ahead = 0;
  return {
    note: (serverMs, deviceMs = Date.now()) => {
      ahead = serverMs - deviceMs;
    },
    now: () => Date.now() + ahead,
  };
}

/** An answer of the server's. */
const said = <Desc extends DescMessage>(schema: Desc, init: MessageInitShape<Desc>) =>
  new Response(toBinary(schema, create(schema, init)) as BodyInit, {
    headers: { "content-type": "application/proto" },
  });

describe("a stream refused for its token", () => {
  it("fails, and is let in when it is opened again", async () => {
    const { sent, fetch } = server();
    const api = createApi({
      clock: serverClock(),
      baseUrl: "https://tokuly.test",
      client: "web",
      fetch,
    });
    const watch = async () => {
      for await (const _ of api.service(MediaService).watchAsset({ assetId: "a" })) {
        // Nothing is sent here.
      }
    };
    await expect(watch()).rejects.toMatchObject({ rawMessage: "sign in again" });
    await watch();
    expect(sent).toEqual(["RefreshToken", "WatchAsset at-1", "RefreshToken", "WatchAsset at-2"]);
  });
});

describe("the server's time", () => {
  const AT = Date.parse("2027-01-02T06:00:00Z");
  const serverTime = timestampFromMs(AT);
  const answers: Record<string, () => Response> = {
    RefreshToken: () =>
      said(AuthResponseSchema, {
        accessToken: "at",
        accessTokenExpiresAt: timestampFromMs(Date.now() + 900_000),
        sessionId: "s1",
        me: { user: { id: "alice" }, serverTime },
      }),
    GetMe: () => said(GetMeResponseSchema, { me: { user: { id: "alice" }, serverTime } }),
    RequestAccountDeletion: () => said(RequestAccountDeletionResponseSchema, { serverTime }),
    CancelAccountDeletion: () => said(CancelAccountDeletionResponseSchema, {}),
    SignIn: () => {
      const detail = create(AccountSuspendedSchema, { appealToken: "sealed", serverTime });
      const value = btoa(String.fromCharCode(...toBinary(AccountSuspendedSchema, detail)));
      const details = [{ type: AccountSuspendedSchema.typeName, value }];
      return new Response(JSON.stringify({ code: "permission_denied", details }), {
        status: 403,
        headers: { "content-type": "application/json" },
      });
    },
  };

  it("is told of by every answer and refusal that says it, before whoever asked has it", async () => {
    const told: number[] = [];
    const api = createApi({
      baseUrl: "https://tokuly.test",
      client: "web",
      fetch: (async (input: RequestInfo | URL) =>
        answers[String(input).split("/").pop() ?? ""]!()) as typeof globalThis.fetch,
      clock: { note: (ms) => told.push(ms), now: Date.now },
    });
    const toldBy = async (call: () => Promise<unknown>) => {
      told.length = 0;
      await call().catch(() => {});
      return [...told];
    };
    const [auth, accounts] = [api.service(AuthService), api.service(AccountService)];
    expect(await toldBy(() => api.session.refresh())).toEqual([AT]);
    expect(await toldBy(() => accounts.getMe({}))).toEqual([AT]);
    expect(await toldBy(() => accounts.requestAccountDeletion({}))).toEqual([AT]);
    expect(await toldBy(() => auth.signIn({ identifier: "haru" }))).toEqual([AT]);
    expect(await toldBy(() => accounts.cancelAccountDeletion({}))).toEqual([]);
  });
});

describe("a device whose clock is off", () => {
  const MINUTE = 60_000;
  const DAY = 24 * 60 * MINUTE;
  afterEach(() => void vi.useRealTimers());

  for (const [clock, off] of [
    ["right", 0],
    ["a day ahead", DAY],
    ["a day behind", -DAY],
  ] as const)
    it(`gets one token for as long as it lasts, its clock ${clock}`, async () => {
      vi.useFakeTimers();
      const serverNow = () => Date.now() - off;
      const sent: string[] = [];
      let ends = 0;
      const api = createApi({
        clock: serverClock(),
        baseUrl: "https://tokuly.test",
        client: "web",
        fetch: (async (input: RequestInfo | URL) => {
          const call = String(input).split("/").pop() ?? "";
          sent.push(call);
          const me = { user: { id: "alice" }, serverTime: timestampFromMs(serverNow()) };
          if (call === "RefreshToken") {
            ends = serverNow() + 15 * MINUTE;
            return said(AuthResponseSchema, {
              accessToken: "at",
              accessTokenExpiresAt: timestampFromMs(ends),
              sessionId: "s1",
              me,
            });
          }
          if (serverNow() < ends) return said(GetMeResponseSchema, { me });
          return Response.json(
            { code: "unauthenticated", message: "sign in again" },
            { status: 401, headers: { "x-tokuly-error": "TOKEN_EXPIRED" } },
          );
        }) as typeof globalThis.fetch,
      });
      const ask = () => api.service(AccountService).getMe({});
      await api.session.restore();
      for (let minute = 0; minute < 14; minute++) {
        await ask();
        vi.advanceTimersByTime(MINUTE);
      }
      expect(sent.filter((call) => call === "RefreshToken")).toHaveLength(1);
      // Its last minute: replaced behind the scenes, and no call is refused for a token that ran out.
      vi.advanceTimersByTime(1);
      await ask();
      await vi.advanceTimersByTimeAsync(0);
      vi.advanceTimersByTime(2 * MINUTE);
      await ask();
      expect(sent.filter((call) => call === "RefreshToken")).toHaveLength(2);
      expect(sent.filter((call) => call === "GetMe")).toHaveLength(16);
    });
});

describe("who listens to the answers", () => {
  const listening = async () => {
    const answers: string[] = [];
    let arrive = () => {};
    let held: Promise<void> | undefined;
    const api = createApi({
      clock: serverClock(),
      baseUrl: "https://tokuly.test",
      client: "web",
      fetch: (async (input: RequestInfo | URL) => {
        const refresh = String(input).endsWith("/RefreshToken");
        if (String(input).endsWith("/GetAsset")) await held;
        const body = refresh
          ? toBinary(
              AuthResponseSchema,
              create(AuthResponseSchema, {
                accessToken: "at",
                accessTokenExpiresAt: timestampFromMs(Date.now() + 900_000),
                sessionId: "s1",
                me: { user: { id: "alice" } },
              }),
            )
          : toBinary(
              GetAssetResponseSchema,
              create(GetAssetResponseSchema, { asset: { id: "a" } }),
            );
        return new Response(body as BodyInit, { headers: { "content-type": "application/proto" } });
      }) as typeof globalThis.fetch,
    });
    await api.session.refresh();
    const stop = api.onAnswer((answer) => answers.push(answer.$typeName));
    return {
      api,
      answers,
      stop,
      ask: () => api.service(MediaService).getAsset({ assetId: "a" }),
      hold: () => {
        held = new Promise((resolve) => {
          arrive = resolve;
        });
      },
      arrive: () => arrive(),
    };
  };

  it("hears each before the caller does, until they stop", async () => {
    const { answers, stop, ask } = await listening();
    let heardFirst = false;
    await ask().then(() => {
      heardFirst = answers.length === 1;
    });
    expect(heardFirst).toBe(true);
    expect(answers).toEqual(["tokuly.media.v1.GetAssetResponse"]);
    stop();
    await ask();
    expect(answers).toHaveLength(1);
  });

  it("does not hear what was asked as somebody else", async () => {
    const { api, answers, ask, hold, arrive } = await listening();
    hold();
    const late = ask();
    await new Promise((resolve) => setTimeout(resolve));
    await api.session.signOut();
    arrive();
    await late;
    expect(answers).toEqual([]);
  });

  it("hears each message of a stream before it is passed on, and what came another way", async () => {
    const frame = (flag: number, bytes: Uint8Array) => {
      const framed = new Uint8Array(5 + bytes.length);
      framed[0] = flag;
      new DataView(framed.buffer).setUint32(1, bytes.length);
      framed.set(bytes, 5);
      return framed;
    };
    const sent = ["a", "b"].map((id) =>
      frame(
        0,
        toBinary(WatchAssetResponseSchema, create(WatchAssetResponseSchema, { asset: { id } })),
      ),
    );
    const api = createApi({
      clock: serverClock(),
      baseUrl: "https://tokuly.test",
      client: "web",
      fetch: (async (input: RequestInfo | URL, init?: RequestInit) => {
        if (String(input).endsWith("/RefreshToken")) return server().fetch(input, init);
        return new Response(
          new Blob([...sent, frame(2, new TextEncoder().encode("{}"))] as BlobPart[]),
          {
            headers: { "content-type": "application/connect+proto" },
          },
        );
      }) as typeof globalThis.fetch,
    });
    const heard: string[] = [];
    api.onAnswer((answer, schema) => {
      expect(schema.typeName).toBe(answer.$typeName);
      heard.push(`heard ${(answer as WatchAssetResponse).asset?.id}`);
    });
    for await (const { asset } of api.service(MediaService).watchAsset({ assetId: "a" }))
      heard.push(`read ${asset?.id}`);
    expect(heard).toEqual(["heard a", "read a", "heard b", "read b"]);
    api.tell(
      create(WatchAssetResponseSchema, { asset: { id: "event" } }),
      WatchAssetResponseSchema,
    );
    expect(heard.at(-1)).toBe("heard event");
  });
});

describe("the version of the API", () => {
  it("goes with every call, the session's own included", async () => {
    const said: (string | null)[] = [];
    const { fetch } = server();
    const api = createApi({
      clock: serverClock(),
      baseUrl: "https://tokuly.test",
      client: "web",
      fetch: (input, init) => {
        said.push(new Headers(init?.headers).get("tokuly-api-version"));
        return fetch(input, init);
      },
    });
    await api.session.refresh();
    await api
      .service(MediaService)
      .getAsset({ assetId: "a" })
      .catch(() => {});
    expect(said).toEqual([API_VERSION, API_VERSION]);
  });

  it("does not end the session of a client the server refuses for it", async () => {
    const stored = { token: "refresh" as string | null };
    const api = createApi({
      clock: serverClock(),
      baseUrl: "https://tokuly.test",
      client: "android",
      refreshTokenStore: {
        get: async () => stored.token,
        set: async (token) => {
          stored.token = token;
        },
        clear: async () => {
          stored.token = null;
        },
      },
      fetch: async () =>
        new Response(JSON.stringify({ code: "failed_precondition", message: "version" }), {
          status: 400,
          headers: { "content-type": "application/json", "x-tokuly-error": "CLIENT_OUTDATED" },
        }),
    });
    expect(await api.session.restore()).toBe(false);
    expect(api.session.state).toEqual({ status: "unknown", unanswered: expect.any(ConnectError) });
    expect(stored.token).toBe("refresh");
  });
});

describe("a call that needs a refresh nobody answers", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("is not sent, fails as without a network, and the refresh's request ends later", async () => {
    vi.useFakeTimers();
    const sent: { path: string; signal?: AbortSignal | null }[] = [];
    const fetch = ((input: RequestInfo | URL, init?: RequestInit) => {
      sent.push({ path: new URL(String(input)).pathname, signal: init?.signal });
      // A connection that is neither answered nor refused, under a fetch that ignores its signal.
      return new Promise<Response>(() => {});
    }) as typeof globalThis.fetch;
    const api = createApi({
      clock: serverClock(),
      baseUrl: "https://tokuly.test",
      client: "web",
      fetch,
    });
    const call = expect(api.service(MediaService).getAsset({ assetId: "a" })).rejects.toMatchObject(
      {
        cause: expect.any(TypeError),
      },
    );
    await vi.advanceTimersByTimeAsync(10_000);
    await call;
    expect(sent.map(({ path }) => path)).toEqual(["/tokuly.identity.v1.AuthService/RefreshToken"]);
    // The answer holds the next token, so it is waited for longer than the call.
    expect(sent[0]?.signal?.aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(20_000);
    expect(sent[0]?.signal?.aborted).toBe(true);
  });
});

describe("a call nobody answers", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  /** Answers the refresh and nothing else, under a fetch that ignores its signal. */
  function deadAfterRefresh(options: Partial<ApiOptions> = {}) {
    const { fetch } = server();
    const sent: { path: string; signal?: AbortSignal | null; limit: string | null }[] = [];
    const silent = ((input: RequestInfo | URL, init?: RequestInit) => {
      const path = new URL(String(input)).pathname.split("/").pop() ?? "";
      if (path === "RefreshToken") return fetch(input, init);
      const limit = new Headers(init?.headers).get("connect-timeout-ms");
      sent.push({ path, signal: init?.signal, limit });
      return new Promise<Response>(() => {});
    }) as typeof globalThis.fetch;
    const api = createApi({
      clock: serverClock(),
      baseUrl: "https://tokuly.test",
      client: "web",
      fetch: silent,
      ...options,
    });
    return { sent, api, media: api.service(MediaService) };
  }
  /** What a call ended with, once it did. */
  function outcome(call: Promise<unknown>) {
    const ended: { error?: unknown } = {};
    void call.catch((error) => {
      ended.error = error;
    });
    return ended;
  }

  it.each(["web", "ios", "android", "desktop"] as const)(
    "ends once the limit is over, here and on the server (%s)",
    async (client) => {
      vi.useFakeTimers();
      const { sent, api, media } = deadAfterRefresh({ client });
      api.session.assumeSignedOut();
      const ended = outcome(media.getAsset({ assetId: "a" }));
      await vi.advanceTimersByTimeAsync(ANSWER_LIMIT_MS - 1_000);
      expect(ended.error).toBeUndefined();
      await vi.advanceTimersByTimeAsync(1_000);
      expect(ended.error).toMatchObject({ code: Code.DeadlineExceeded });
      expect(sent).toMatchObject([
        { path: "GetAsset", limit: String(ANSWER_LIMIT_MS), signal: { aborted: true } },
      ]);
    },
  );

  it("gives a slow call the time the server gives it", async () => {
    vi.useFakeTimers();
    const { sent, media } = deadAfterRefresh();
    const ended = outcome(media.cutOutSubject({}));
    await vi.advanceTimersByTimeAsync(119_000);
    expect(ended.error).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(ended.error).toMatchObject({ code: Code.DeadlineExceeded });
    expect(sent).toMatchObject([{ limit: "120000" }]);
  });

  it("counts from when the request goes out, not from its wait for the browser's other tabs", async () => {
    vi.useFakeTimers();
    let turn = () => {};
    const { sent, api } = deadAfterRefresh({
      browserSession: {
        alone: async (work) => {
          await new Promise<void>((resolve) => {
            turn = resolve;
          });
          return work();
        },
        tell: () => {},
        hear: () => () => {},
      },
    });
    api.session.assumeSignedOut();
    const ended = outcome(api.service(AuthService).signIn({}));
    await vi.advanceTimersByTimeAsync(ANSWER_LIMIT_MS + 5_000);
    expect(ended.error).toBeUndefined();
    expect(sent).toEqual([]);
    turn();
    await vi.advanceTimersByTimeAsync(ANSWER_LIMIT_MS - 1_000);
    expect(sent).toHaveLength(1);
    expect(ended.error).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(ended.error).toMatchObject({ code: Code.DeadlineExceeded });
  });

  it("waits no longer than the call itself says", async () => {
    vi.useFakeTimers();
    const { sent, media } = deadAfterRefresh();
    const ended = outcome(media.getAsset({ assetId: "a" }, { timeoutMs: 15_000 }));
    await vi.advanceTimersByTimeAsync(14_000);
    expect(ended.error).toBeUndefined();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(ended.error).toMatchObject({ code: Code.DeadlineExceeded });
    expect(sent).toMatchObject([{ limit: "15000" }]);
  });

  it("is over at once for whoever calls it off", async () => {
    const { sent, media } = deadAfterRefresh();
    const off = new AbortController();
    void media.getAsset({ assetId: "a" }, { signal: off.signal }).catch(() => {});
    await vi.waitFor(() => expect(sent).toHaveLength(1));
    off.abort();
    expect(sent[0]?.signal?.aborted).toBe(true);
  });

  it("leaves a stream open", async () => {
    vi.useFakeTimers();
    const { sent, media } = deadAfterRefresh();
    const watch = outcome(
      (async () => {
        for await (const _ of media.watchAsset({ assetId: "a" })) {
          // Nothing is sent here.
        }
      })(),
    );
    await vi.advanceTimersByTimeAsync(200_000);
    expect(watch.error).toBeUndefined();
    expect(sent).toMatchObject([{ path: "WatchAsset", limit: null }]);
  });
});

describe("a server that refuses the version", () => {
  /** Refuses every call with `reason` until told otherwise. */
  function refusing(reason: string) {
    const fake = { reason: reason as string | undefined, sent: 0 };
    const { fetch } = server();
    const answer = (async (input: RequestInfo | URL, init?: RequestInit) => {
      fake.sent++;
      if (!fake.reason) return fetch(input, init);
      return new Response(JSON.stringify({ code: "failed_precondition", message: "version" }), {
        status: 400,
        headers: { "content-type": "application/json", "x-tokuly-error": fake.reason },
      });
    }) as typeof globalThis.fetch;
    const api = createApi({
      clock: serverClock(),
      baseUrl: "https://tokuly.test",
      client: "web",
      fetch: answer,
    });
    return { fake, api };
  }

  it("is asked once: later calls fail with the same reason and none goes out", async () => {
    const { fake, api } = refusing("CLIENT_OUTDATED");
    const told = vi.fn();
    api.versionGate.subscribe(told);
    const call = () => api.service(MediaService).getAsset({ assetId: "a" });
    api.session.assumeSignedOut();
    await call().catch(() => {});
    const later = await call().catch((error: unknown) => error);
    expect(errorReason(later)).toBe("CLIENT_OUTDATED");
    expect(fake.sent).toBe(1);
    expect(told).toHaveBeenCalledOnce();
    expect(api.versionGate.mismatch).toBe("CLIENT_OUTDATED");
  });

  it("does not end the session, and is asked again when the gate is opened", async () => {
    const { fake, api } = refusing("SERVER_OUTDATED");
    expect(await api.session.restore()).toBe(false);
    expect(api.session.state).toEqual({ status: "unknown", unanswered: expect.any(ConnectError) });
    fake.reason = undefined;
    expect(await api.session.refresh()).toBe(false);
    expect(fake.sent).toBe(1);
    api.versionGate.open();
    expect(await api.session.refresh()).toBe(true);
  });

  it("leaves other refusals alone", async () => {
    const { api } = refusing("NOT_FOUND");
    api.session.assumeSignedOut();
    await api
      .service(MediaService)
      .getAsset({ assetId: "a" })
      .catch(() => {});
    expect(api.versionGate.mismatch).toBeUndefined();
  });
});

describe("a write that waits for the next token", () => {
  /** A client whose renewal is not answered until `renew`. */
  function waiting() {
    const { sent, fetch } = server();
    let renew = () => {};
    const held = new Promise<void>((resolve) => {
      renew = resolve;
    });
    const api = createApi({
      clock: serverClock(),
      baseUrl: "https://tokuly.test",
      client: "web",
      fetch: (async (input: string, init?: RequestInit) => {
        if (String(input).endsWith("/RefreshToken")) await held;
        return fetch(input, init);
      }) as typeof globalThis.fetch,
    });
    return { api, sent, renew };
  }

  it("is given to whoever takes it as the page goes, and is not sent from here then", async () => {
    const { api, sent, renew } = waiting();
    const write = api.service(MediaService).abortUpload({});
    const read = api.service(MediaService).getAsset({ assetId: "a" });
    const refused = expect(write).rejects.toMatchObject({ code: Code.Aborted });
    await vi.waitFor(() => expect(api.takeWaiting()).toHaveLength(1));
    expect(api.takeWaiting()).toEqual([]);
    renew();
    await refused;
    await read.catch(() => {});
    expect(sent).toEqual(["RefreshToken", "GetAsset at-1"]);
  });

  /** A page whose browser ends its renewal once the page is about to go, with a worker that gives `outside`. */
  function cut(outside: () => Promise<SessionAnswer | undefined>) {
    const { sent, fetch } = server();
    const asked = vi.fn(outside);
    const api = createApi({
      clock: serverClock(),
      baseUrl: "https://tokuly.test",
      client: "web",
      fetch: (async (input: string, init?: RequestInit) => {
        if (String(input).endsWith("/RefreshToken")) throw new TypeError("Failed to fetch");
        return fetch(input, init);
      }) as typeof globalThis.fetch,
      browserSession: {
        alone: (work) => work(),
        tell: () => {},
        hear: () => () => {},
        outside: asked,
      },
    });
    return { api, sent, asked };
  }

  it("waits on for the worker once the page's request for the token was ended, and can be taken all the while", async () => {
    let answer = (_?: SessionAnswer) => {};
    const { api, asked } = cut(
      () =>
        new Promise((resolve) => {
          answer = resolve;
        }),
    );
    const write = api.service(MediaService).abortUpload({});
    const refused = expect(write).rejects.toMatchObject({ code: Code.Aborted });
    await vi.waitFor(() => expect(asked).toHaveBeenCalledOnce());
    // A next page that is slow to come: this one still runs.
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(api.takeWaiting()).toHaveLength(1);
    answer();
    await refused;
  });

  it("is sent from a page that stays after all, with the token the worker got", async () => {
    const { api, sent, asked } = cut(async () => ({
      accessToken: "of-the-worker",
      accessTokenExpiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
      sessionId: "s1",
      me: { user: { id: "alice" } },
    }));
    await api
      .service(MediaService)
      .abortUpload({})
      .catch(() => {});
    expect(asked).toHaveBeenCalledOnce();
    expect(sent).toEqual(["AbortUpload of-the-worker"]);
    expect(api.takeWaiting()).toEqual([]);
  });

  it("fails as the network does where the worker is not answered either", async () => {
    const { api, sent } = cut(async () => undefined);
    await expect(api.service(MediaService).abortUpload({})).rejects.toThrow("Failed to fetch");
    expect(sent).toEqual([]);
    expect(api.takeWaiting()).toEqual([]);
  });

  it("is sent from here where nobody took it", async () => {
    const { api, sent, renew } = waiting();
    const write = api.service(MediaService).abortUpload({});
    renew();
    await write.catch(() => {});
    expect(sent).toEqual(["RefreshToken", "AbortUpload at-1"]);
    expect(api.takeWaiting()).toEqual([]);
  });
});
