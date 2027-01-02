import type { DescMessage, DescService, Message } from "@bufbuild/protobuf";
import { type Client, createClient, type Interceptor, type Transport } from "@connectrpc/connect";
import { createConnectTransport } from "@connectrpc/connect-web";
import { isAccountTooYoung, isNoAnswer, isStaleToken } from "./errors.js";
import { AuthResponseSchema, AuthService } from "./gen/tokuly/identity/v1/identity_pb.js";
import { answerLimitMs, within } from "./limits.js";
import { outliving, type WaitingWrite, WaitingWrites } from "./outlive.js";
import { ServerReach } from "./reach.js";
import { timeOfAnswer, timeOfRefusal } from "./server-time.js";
import {
  type BrowserSession,
  type OwedSignOut,
  type RefreshTokenStore,
  type ServerClock,
  Session,
} from "./session.js";
import { API_VERSION, API_VERSION_HEADER } from "./version.js";
import { VersionGate } from "./version-gate.js";

export interface ApiOptions {
  /** Origin of the API, e.g. `https://tokuly.example` or `http://localhost:8081`. */
  baseUrl: string;
  /**
   * `web` makes the server keep the refresh token in an HttpOnly cookie.
   * Native clients pass a `refreshTokenStore` instead.
   */
  client: "web" | "ios" | "android" | "desktop";
  refreshTokenStore?: RefreshTokenStore;
  /** For `web`: where a sign-out the server did not answer is noted, to be tried again. */
  owedSignOut?: OwedSignOut;
  /** For `web`: what the tabs and the worker of the browser share, whose session is one. */
  browserSession?: BrowserSession;
  /** Custom fetch (React Native streaming fetch, tests). Defaults to the global one. */
  fetch?: typeof globalThis.fetch;
  /** Preferred language sent as `Accept-Language`. */
  language?: () => string;
  /** Shared by the `Api`s of one server (an app with several accounts); its own by default. */
  versionGate?: VersionGate;
  /**
   * Is told what time it is on the server by every answer and refusal that says so, before whoever asked has it: what is
   * left until a time it holds is then counted by the server's clock. The session reads from it when its token is due.
   */
  clock: ServerClock;
}

/** The longest the server is waited for when it is asked whether it is there. */
const PROBE_LIMIT_MS = 10_000;

/** `schema` describes `answer`, a message of any service. */
export type AnswerListener = (answer: Message, schema: DescMessage) => void;

export interface Api {
  readonly session: Session;
  readonly transport: Transport;
  /** Whether the server still takes this build's version of the API. */
  readonly versionGate: VersionGate;
  /** Whether the server answers, and when it is back. */
  readonly reach: ServerReach;
  /**
   * Tells `listener` of the answer to every call, of each message of a stream and of every event of
   * the realtime connection (`tell`), before anybody else has it: what it says of accounts, or
   * brings beside its rows, is held once the rows are drawn. An answer that comes after the session
   * became another's is told to nobody. Returns what ends it.
   */
  onAnswer(listener: AnswerListener): () => void;
  /** Tells those who listen to answers of a message that came another way: a realtime event. */
  tell: AnswerListener;
  /**
   * The small writes that wait for the next access token, for whoever sends them once this page is gone: they are not
   * sent from here any more. (One that was sent already outlives its page by itself.)
   */
  takeWaiting(): WaitingWrite[];
  /** A typed client for any generated service: `api.service(FriendService)`. */
  service<T extends DescService>(service: T): Client<T>;
}

/**
 * Creates the API entry point: an authenticated Connect transport plus the
 * session that feeds it tokens.
 *
 * Every call says the version of the API this build was made for (once the server
 * refused it for that, none goes out: `VersionGate`), and carries the current access token. A call rejected because the
 * token went stale is retried once after a refresh, so callers never see
 * token expiry. (A stream cannot be sent again from here: it fails, and the
 * token is replaced for whoever opens it anew.) One refused because the account is too young
 * (`Session.noticeTooYoung`) has the session learn so. Every call but a stream ends (`limits.ts`).
 */
export function createApi(options: ApiOptions): Api {
  const plainFetch = options.fetch ?? globalThis.fetch.bind(globalThis);
  const baseFetch = options.client === "web" ? outliving(plainFetch) : plainFetch;
  const withCredentials: typeof globalThis.fetch = (input, init) =>
    baseFetch(input, { ...init, credentials: "include" });

  const versionGate = options.versionGate ?? new VersionGate();
  const reach: ServerReach = new ServerReach(() => {
    // A session that could not be asked for is what is asked for then, by itself.
    if (session.state.status === "unknown" && session.state.unanswered) return;
    // How it ends is noticed by `common`, as of every call.
    createClient(AuthService, bare)
      .getAuthCapabilities({}, { timeoutMs: PROBE_LIMIT_MS })
      .catch(() => {});
  });
  const common: Interceptor = (next) => async (request) => {
    versionGate.check();
    request.header.set(API_VERSION_HEADER, API_VERSION);
    if (options.client === "web") request.header.set("x-tokuly-client", "web");
    const language = options.language?.();
    if (language) request.header.set("accept-language", language);
    const begun = reach.begin();
    // Asked without a session: the probe itself, or a refresh.
    const probing = !request.header.has("authorization") && request.service === AuthService;
    const noteTime = (serverMs: number | undefined) => {
      if (serverMs !== undefined) options.clock.note(serverMs);
    };
    const notice = (error: unknown) => {
      versionGate.notice(error);
      noteTime(timeOfRefusal(error));
      if (isNoAnswer(error)) reach.missed(begun, probing);
      else if (!request.signal.aborted) reach.answered();
    };
    try {
      const response = await next(request);
      reach.answered();
      if (response.stream) return { ...response, message: noticing(response.message, notice) };
      noteTime(timeOfAnswer(response.message));
      return response;
    } catch (error) {
      notice(error);
      throw error;
    }
  };

  const bare = createConnectTransport({
    baseUrl: options.baseUrl,
    useBinaryFormat: true,
    fetch: withCredentials,
    interceptors: [common],
  });
  const session = new Session(
    bare,
    options.refreshTokenStore,
    options.owedSignOut,
    options.browserSession,
    options.clock,
  );

  const waiting = new WaitingWrites();
  const authenticate: Interceptor = (next) => async (request) => {
    const token = await waiting.until(request, session.accessToken());
    if (token) request.header.set("authorization", `Bearer ${token}`);
    /** What any refusal tells the session; a stream says it only while it is read. */
    const notice = async (error: unknown) => {
      if (isAccountTooYoung(error)) session.noticeTooYoung();
      if (request.stream && isStaleToken(error)) await session.refresh();
    };
    try {
      const response = await next(request);
      return response.stream
        ? { ...response, message: noticing(response.message, notice) }
        : response;
    } catch (error) {
      await notice(error);
      // Streams cannot be replayed; unary calls are retried once.
      if (request.stream || !isStaleToken(error)) throw error;
      // A refresh that came back as another account leaves nothing to resend with; one that is
      // not answered fails the call as the network does.
      if (!(await waiting.until(request, session.renew()))) throw error;
      const fresh = session.peekAccessToken();
      if (!fresh) throw error;
      request.header.set("authorization", `Bearer ${fresh}`);
      return next(request);
    }
  };

  const answerListeners = new Set<AnswerListener>();
  const sessionId = () =>
    session.state.status === "signedIn" ? session.state.sessionId : undefined;
  const tell: AnswerListener = (answer, schema) => {
    for (const listener of answerListeners) listener(answer, schema);
  };
  const tellAnswers: Interceptor = (next) => async (request) => {
    const asked = sessionId();
    const response = await next(request);
    const heard = (answer: Message) => {
      if (asked === sessionId()) tell(answer, response.method.output);
    };
    if (response.stream) return { ...response, message: passing(response.message, heard) };
    heard(response.message);
    return response;
  };

  // A sign-in or a switch puts another cookie in the place of the browser's: not in the middle of a refresh, whose
  // answer would put the one before back.
  const aloneInBrowser: Interceptor = (next) => (request) =>
    options.browserSession && request.method.output.typeName === AuthResponseSchema.typeName
      ? options.browserSession.alone(() => next(request))
      : next(request);

  const connect = createConnectTransport({
    baseUrl: options.baseUrl,
    useBinaryFormat: true,
    fetch: withCredentials,
    interceptors: [common, authenticate, tellAnswers, aloneInBrowser, endInTime],
  });
  const transport = withOwnLimit(connect);

  const clients = new Map<DescService, Client<DescService>>();
  return {
    session,
    transport,
    versionGate,
    reach,
    onAnswer(listener) {
      answerListeners.add(listener);
      return () => answerListeners.delete(listener);
    },
    tell,
    takeWaiting: () => waiting.take(),
    service<T extends DescService>(service: T): Client<T> {
      let client = clients.get(service);
      if (!client) {
        client = createClient(service, transport) as Client<DescService>;
        clients.set(service, client);
      }
      return client as Client<T>;
    },
  };
}

/** What tells the server how long its answer is waited for: it stops then too. */
const LIMIT_HEADER = "connect-timeout-ms";

/**
 * Every call but a stream ends: answered, refused, or given up (`DeadlineExceeded`) after its limit
 * (`answerLimitMs`). It counts from here, the last step before the request goes out: what a call
 * waited for first (a token, its turn among the browser's tabs) is not part of it.
 */
const endInTime: Interceptor = (next) => (request) => {
  // One that names a limit of its own has it for all of it (`withOwnLimit`).
  if (request.stream || request.header.has(LIMIT_HEADER)) return next(request);
  const ms = answerLimitMs(request.method);
  // A copy: the same request may be sent once more, with a limit again.
  const header = new Headers(request.header);
  header.set(LIMIT_HEADER, String(ms));
  const { signal } = request;
  return within(ms, (ending) => {
    const end = () => ending.abort(signal.reason);
    if (signal.aborted) end();
    else signal.addEventListener("abort", end, { once: true });
    return next({ ...request, header, signal: ending.signal });
  });
};

/** `transport`, whose calls that name a shorter limit of their own (`timeoutMs`) end by it, all they wait for included. */
function withOwnLimit(transport: Transport): Transport {
  return {
    stream: transport.stream.bind(transport),
    unary(method, signal, timeoutMs, ...rest) {
      const call = () => transport.unary(method, signal, timeoutMs, ...rest);
      return timeoutMs ? within(timeoutMs, call) : call();
    },
  };
}

/** `messages`, telling `heard` of each before it is passed on. */
async function* passing<T>(
  messages: AsyncIterable<T>,
  heard: (message: T) => void,
): AsyncGenerator<T> {
  for await (const message of messages) {
    heard(message);
    yield message;
  }
}

/** `messages`, telling `notice` of the error they end with, if any. */
async function* noticing<T>(
  messages: AsyncIterable<T>,
  notice: (error: unknown) => Promise<void> | void,
): AsyncGenerator<T> {
  try {
    yield* messages;
  } catch (error) {
    await notice(error);
    throw error;
  }
}
