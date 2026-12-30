import type { DescMessage, DescService, Message } from "@bufbuild/protobuf";
import {
  type Client,
  Code,
  ConnectError,
  createClient,
  type Interceptor,
  type Transport,
} from "@connectrpc/connect";
import { createConnectTransport } from "@connectrpc/connect-web";
import type { BrowserSession } from "./browser-session.js";
import { isAccountTooYoung, isNoAnswer, isStaleToken } from "./errors.js";
import { AuthResponseSchema, AuthService } from "./gen/tokuly/identity/v1/identity_pb.js";
import { outliving, type WaitingWrite, WaitingWrites } from "./outlive.js";
import { ServerReach } from "./reach.js";
import { type OwedSignOut, type RefreshTokenStore, Session } from "./session.js";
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
  /**
   * How long a call that names no `timeoutMs` of its own waits for its answer (`withAnswerLimit`).
   * For a platform whose requests have no limit: a connection that went dead under one neither
   * answers nor refuses it. Without it the platform decides.
   */
  answerLimitMs?: number;
  /** Shared by the `Api`s of one server (an app with several accounts); its own by default. */
  versionGate?: VersionGate;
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
 * (`Session.noticeTooYoung`) has the session learn so.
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
    const notice = (error: unknown) => {
      versionGate.notice(error);
      if (isNoAnswer(error)) reach.missed(begun, probing);
      else if (!request.signal.aborted) reach.answered();
    };
    try {
      const response = await next(request);
      reach.answered();
      return response.stream
        ? { ...response, message: noticing(response.message, notice) }
        : response;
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
    interceptors: [common, authenticate, tellAnswers, aloneInBrowser],
  });
  const transport = options.answerLimitMs
    ? withAnswerLimit(connect, options.answerLimitMs)
    : connect;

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

/**
 * `transport`, whose every call but a stream ends: answered, refused, or given up
 * (`DeadlineExceeded`) after the call's own `timeoutMs`, `limitMs` unless it names one. The server
 * is told the limit and stops then too. The wait ends here even under a fetch that does not heed
 * its signal.
 */
function withAnswerLimit(transport: Transport, limitMs: number): Transport {
  return {
    stream: transport.stream.bind(transport),
    async unary(method, signal, timeoutMs = limitMs, ...rest) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      const tooLong = new Promise<never>((_resolve, reject) => {
        timer = setTimeout(
          () => reject(new ConnectError("no answer in time", Code.DeadlineExceeded)),
          timeoutMs,
        );
      });
      try {
        return await Promise.race([transport.unary(method, signal, timeoutMs, ...rest), tooLong]);
      } finally {
        clearTimeout(timer);
      }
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
