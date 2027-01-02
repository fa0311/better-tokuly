import { fromJson, type JsonValue, toJson } from "@bufbuild/protobuf";
import { type Client, Code, ConnectError, createClient, type Transport } from "@connectrpc/connect";
import { after } from "./after.js";
import { errorReason, isRateLimited, isUnauthenticated, retryAfterMs } from "./errors.js";
import {
  type AuthResponse,
  AuthResponseSchema,
  AuthService,
  type Me,
} from "./gen/tokuly/identity/v1/identity_pb.js";
import { untilNextTry } from "./reach.js";
import { timeOfAnswer } from "./server-time.js";
import { toMillis } from "./time.js";
import { versionMismatch } from "./version.js";

/**
 * Where the refresh token lives between app launches.
 *
 * - Web: omit it. The server keeps the refresh token in an HttpOnly cookie.
 * - Native (mobile, desktop): back it with the platform's secure storage.
 */
export interface RefreshTokenStore {
  get(): Promise<string | null>;
  set(token: string): Promise<void>;
  clear(): Promise<void>;
  /**
   * The refresh tokens of the accounts parked beside this one. Only the store of the account in
   * use has it: a refresh the server answers with `SWITCH_REQUIRED` then switches back to that
   * account. A store without it is never switched back to.
   */
  beside?(): Promise<string[]>;
  /**
   * The person signs out, and the server is about to be told. From now on the store gives nothing
   * out to go on with, but keeps the token until the session is over: `clear` follows once the
   * server said so. Without that the store owes the ending and tries it again itself. A store
   * without it only forgets the token; the app keeps what it owes on its own.
   */
  leave?(): Promise<void>;
}

/** What was to end with a sign-out: the session, and what else. */
export interface SignOutScope {
  /** Every session of the account. */
  allSessions: boolean;
  /** Every account of the browser. */
  allAccountsOnDevice: boolean;
}

/**
 * Where a client without a store of its own (the web, whose refresh token is a cookie it cannot see
 * or delete) notes a sign-out the server has not answered yet. It outlives the page and is shared
 * by the tabs, as the cookie is.
 */
export interface OwedSignOut {
  read(): SignOutScope | null;
  write(owed: SignOutScope | null): void;
}

export type SessionState =
  /**
   * `unanswered`: the server could not be asked at the start, and why. Nobody knows then whether
   * somebody is signed in: the device still holds what resumes the session, the server is asked
   * again until it answers (`refresh` asks now), and nobody is sent to sign in meanwhile. It stays
   * said while it is asked again (`asking`), until there is an answer.
   */
  | { status: "unknown"; unanswered?: ConnectError; asking?: boolean }
  /**
   * `setAside`: the session that asks for its account's second factor before it goes on. It has
   * not ended: it is one of the device's accounts, to be continued as with the code.
   */
  | { status: "signedOut"; setAside?: string }
  | { status: "signedIn"; me: Me; sessionId: string };

/**
 * Who was signed in on this device when it was last online, as the app kept it: what a start
 * without the network shows (`Session.restore`).
 */
export interface RememberedAccount {
  me: Me;
  sessionId: string;
}

type Listener = (state: SessionState) => void;
/** Told when the session starts to belong to another account (or another session of it). */
type AccountChangeListener = (next: { userId: string; sessionId: string }) => void;

/** Refresh this long before the access token actually expires. */
const REFRESH_MARGIN_MS = 60_000;

/**
 * The longest a call waits for a refresh. The server's part is a few lookups
 * and one write, well under a second; the rest is for a slow network. Shorter
 * than what a read may take (30 s in the app).
 */
const REFRESH_WAIT_MS = 10_000;

/**
 * The longest the request of a refresh is left to be answered. Longer than any
 * call waits for it, so that a slow connection gets to keep an answer at all.
 * The server counts on it being over by then (`AFTER_FIRST_USE_SECONDS` in
 * `backend/crates/identity/src/sessions.rs`).
 */
const REFRESH_LIMIT_MS = 30_000;

/**
 * The longest a sign-out waits for the server. Then the person is signed out here all the same, and
 * the ending is owed.
 */
const SIGN_OUT_WAIT_MS = 10_000;

/**
 * How long a start waits for the server before it shows the account the app remembers. Shorter than
 * a call waits: on a connection that brings nothing the app opens with what it kept, and the answer
 * still counts when it comes.
 */
const REMEMBERED_WAIT_MS = 3_000;

/**
 * What the pages of a browser and its service worker share: one refresh token, in a cookie none of them sees. The
 * server ends a session whose token comes back once two newer ones were handed out (`docs/domains/identity.md`,
 * "Refreshing"), and a browser does not say which of several requests arrives first, nor whose answer sets the cookie
 * last. So whatever gets this browser another token does it alone, and tells the others what it got
 * (`@tokuly/api/browser-session`: only for code that runs in one).
 */
export interface BrowserSession {
  /**
   * Runs `work` while nobody else in this browser gets a token; a page's own works may overlap. Waits for its turn,
   * which a page that is gone gives up by itself.
   */
  alone<T>(work: () => Promise<T>): Promise<T>;
  /** Tells the others what the server answered: an `AuthResponse` as JSON. */
  tell(answer: SessionAnswer): void;
  /**
   * Hears what others were answered; returns what ends it. Who waited for its turn meanwhile has heard, and is done
   * with it, before its work runs.
   */
  hear(listener: (answer: SessionAnswer) => unknown): () => void;
  /**
   * Has the service worker get the next token, in its own turn, for a page whose request the browser ended: it does so as
   * soon as the page is about to go, also for a download, for which the page stays, and never with a request of the
   * worker. Nothing where no worker can, or it was not answered either.
   */
  outside?(): Promise<SessionAnswer | undefined>;
}

/** An `AuthResponse` in its JSON form, as the server answers a JSON request too. */
export interface SessionAnswer {
  accessToken?: string;
  sessionId?: string;
  /**
   * When it came, by the clock of this device, in milliseconds: with the server's own time in it that says how far the
   * two are apart, also to a tab that hears of it much later.
   */
  cameAtMs?: number;
}

/**
 * The server's clock, as far as this device can tell: the one of the whole app (`@tokuly/core/server/clock`). Whatever
 * ends at a time the server set ends by it, the access token too: a device whose own clock is ahead would take every
 * token for one that ran out.
 */
export interface ServerClock {
  /** Is told what time it is on the server, in milliseconds, and what this device's clock said then (now, unless given). */
  note(serverMs: number, deviceMs?: number): void;
  /** Now, in milliseconds. */
  now(): number;
}

/** That of a session nobody tells the server's time. */
const DEVICE_CLOCK: ServerClock = { note: () => {}, now: () => Date.now() };

/**
 * How `restore()` waits on a rate limit: `unnamed` when the server names no
 * wait, never less than `shortest` or more than `longest` at a time, and
 * `inAll` at most (two of the server's one-minute windows) before it says that it goes unanswered.
 */
const RATE_LIMIT_WAIT_MS = { unnamed: 5_000, shortest: 1_000, longest: 60_000, inAll: 120_000 };

/** How often an answer `ACCOUNT_TOO_YOUNG` may have the session ask again (`noticeTooYoung`). */
const TOO_YOUNG_RECHECK_MS = 60_000;

/**
 * What a refresh came to: adopted or not, rate-limited and to be tried again
 * in so long, or without an answer about the session, with the error.
 */
type Refreshed =
  | boolean
  | { retryInMs: number; limited: ConnectError }
  /** `cut`: the request ended by itself, nobody gave it up. */
  | { unanswered: ConnectError; cut?: boolean };

/** What a refused connection gives, which is how every caller treats it. */
function noAnswer(): ConnectError {
  const error = ConnectError.from(new TypeError("Network request failed"));
  givenUp.add(error);
  return error;
}

/** Those of requests that were not waited for any longer. */
const givenUp = new WeakSet<ConnectError>();

/** `call`, whose signal it is given, answered within `ms`; past that it fails like a refused connection. */
async function answeredWithin<T>(
  ms: number,
  request: AbortController,
  call: (signal: AbortSignal) => Promise<T>,
): Promise<T> {
  const { signal } = request;
  // Raced, not only aborted: not every `fetch` settles when it is aborted.
  const aborted = new Promise<never>((_resolve, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason));
  });
  const cancel = after(ms, () => request.abort(noAnswer()));
  try {
    return await Promise.race([call(signal), aborted]);
  } finally {
    cancel();
  }
}

/** Refusals that are about the session itself: it ended, or is parked. */
const ABOUT_THE_SESSION = new Set([
  Code.Unauthenticated,
  Code.PermissionDenied,
  Code.FailedPrecondition,
]);

/**
 * The refresh failed without a word about the session: no answer, a proxy's
 * page (the server gives a reason with every refusal), a fault of the server, or
 * a refusal of this client's version, which comes before the session is looked at.
 */
function isUnanswered(error: unknown): error is ConnectError {
  if (!(error instanceof ConnectError)) return false;
  if (error.code === Code.Unauthenticated || error.code === Code.ResourceExhausted) return false;
  const reason = errorReason(error);
  return !reason || versionMismatch(reason) !== undefined || !ABOUT_THE_SESSION.has(error.code);
}

/**
 * Holds the signed-in state and the short-lived access token.
 *
 * The access token only ever lives in memory. `accessToken()` hands out a
 * valid one, transparently refreshing (single-flight) when it is about to
 * expire; `restore()` re-establishes the session on app start.
 *
 * A refresh that is not answered in time is no longer waited for: the calls
 * that waited fail as they do without a network, the session stays, and the
 * next call starts another. Its answer is still adopted when it comes late,
 * unless other tokens were adopted since. The server may have rotated the
 * token although no answer comes at all; it takes the previous one again,
 * however much later, until the new access token is used, and answers with the
 * same new one.
 * The tabs of a browser and its service worker share the cookie: they refresh
 * one at a time, and each goes on with what another was given (`BrowserSession`).
 */
export class Session {
  private accessTokenValue: string | null = null;
  /** By the server's clock. */
  private expiresAtMs = 0;
  private refreshing: Promise<Refreshed> | null = null;
  private restoring: Promise<boolean> | null = null;
  private settlingOwed: Promise<void> | null = null;
  private current: SessionState = { status: "unknown" };
  private readonly listeners = new Set<Listener>();
  private readonly accountListeners = new Set<AccountChangeListener>();
  /**
   * Set once a refresh came back as another account: this session object
   * still stands for the previous one (its screen, caches, subscriptions),
   * so it never sends anything again — not as the old account, not as the
   * new one. The app starts over (a web page reloads).
   */
  private stale = false;
  private tooYoungAskedAtMs = 0;
  /**
   * Counts sign-outs: tokens asked for before one (a refresh on its way)
   * are not adopted after it, or they would sign the account back in.
   */
  private signOuts = 0;
  /** Counts adopted tokens: a refresh asked for before the last ones has nothing newer to bring. */
  private adoptions = 0;
  /**
   * Counts sign-ins from the moment they come, before their tokens are kept (which may take a
   * while): from then on an answer to an earlier refresh is about the session before.
   */
  private signIns = 0;
  /** The refreshes that have not ended, also those no call waits for any more. */
  private readonly underWay = new Set<Promise<Refreshed>>();
  /** Their requests. */
  private readonly requests = new Set<AbortController>();
  private readonly auth: Client<typeof AuthService>;

  /**
   * @param transport A transport WITHOUT the auth interceptor (refresh must
   *   not recurse into itself).
   * @param owed For a client without a `store`.
   * @param browser For a client whose session others of the same browser refresh too.
   * @param clock Is told the time of an answer another of them was given; the client tells of its own.
   */
  constructor(
    transport: Transport,
    private readonly store?: RefreshTokenStore,
    private readonly owed?: OwedSignOut,
    private readonly browser?: BrowserSession,
    private readonly clock: ServerClock = DEVICE_CLOCK,
  ) {
    this.auth = createClient(AuthService, transport);
    browser?.hear((answer) => this.adoptOfAnother(answer));
  }

  get state(): SessionState {
    return this.current;
  }

  /** Subscribes to state changes; returns an unsubscribe function. */
  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private setState(state: SessionState): void {
    this.current = state;
    for (const listener of this.listeners) listener(state);
  }

  /**
   * Subscribes to the session moving to another account: a refresh that
   * came back as someone else (another tab switched the active account of
   * this browser) or a switch made here. Everything held for the previous
   * account (caches, subscriptions, the screen) is stale then; a web client
   * reloads. Returns an unsubscribe function.
   */
  onAccountChange(listener: AccountChangeListener): () => void {
    this.accountListeners.add(listener);
    return () => this.accountListeners.delete(listener);
  }

  /**
   * Adopts the tokens of a successful sign-in / sign-up / refresh. Resolves
   * to false, adopting nothing, when they belong to another account (or
   * another session) than the one signed in here: the tokens are dropped,
   * the session goes stale (see `onAccountChange`) and nothing is sent.
   */
  async adopt(response: AuthResponse): Promise<boolean> {
    if (response.accessToken && response.me) {
      this.signIns++;
      // The browser's cookie is this session's now: nothing is left to end the one before with.
      this.owed?.write(null);
    }
    return this.adoptUnlessOver(response, this.signOuts, this.signIns);
  }

  /** Adopts tokens asked for after so many sign-outs and sign-ins, unless there was another since. */
  private async adoptUnlessOver(
    response: AuthResponse,
    signOuts: number,
    signIns: number,
  ): Promise<boolean> {
    if (signOuts !== this.signOuts || signIns !== this.signIns) return false;
    if (this.stale || !response.accessToken || !response.me) return false;
    const previous = this.current;
    const userId = response.me.user?.id ?? "";
    const changed =
      previous.status === "signedIn" &&
      (previous.me.user?.id !== userId || previous.sessionId !== response.sessionId);
    if (changed) {
      this.stale = true;
      this.accessTokenValue = null;
      this.expiresAtMs = 0;
      for (const listener of this.accountListeners)
        listener({ userId, sessionId: response.sessionId });
      return false;
    }
    if (response.refreshToken && this.store) {
      await this.store.set(response.refreshToken);
      // Signed out while it was being kept: the store forgets it again, or ends what it owes with it.
      if (signOuts !== this.signOuts) {
        if (!this.store.leave) await this.store.clear();
        return false;
      }
      // Signed in anew while it was being kept: the store has that sign-in's token to keep now.
      if (signIns !== this.signIns) return false;
    }
    this.accessTokenValue = response.accessToken;
    this.expiresAtMs = toMillis(response.accessTokenExpiresAt);
    this.adoptions++;
    // An older answer still to come would put its cookie over the one adopted now.
    this.abortRequests();
    this.setState({ status: "signedIn", me: response.me, sessionId: response.sessionId });
    return true;
  }

  /**
   * Goes on with the tokens another tab (or the worker) was given for this session, so that this one need not ask.
   * Those of another session are not for it: that the account changed is told by who changed it.
   */
  private async adoptOfAnother(answer: SessionAnswer): Promise<void> {
    const { current } = this;
    // Told twice, by the turn and to who asked for it (`outside`).
    if (answer.accessToken && answer.accessToken === this.accessTokenValue) return;
    const same = current.status === "signedIn" && current.sessionId === answer.sessionId;
    const starting = current.status === "unknown" && this.underWay.size > 0;
    // Asking by now, it is given a newer one.
    if ((!same && !starting) || this.requests.size > 0 || this.owed?.read()) return;
    const response = fromJson(AuthResponseSchema, answer as JsonValue, {
      ignoreUnknownFields: true,
    });
    const serverMs = timeOfAnswer(response);
    if (serverMs !== undefined && answer.cameAtMs !== undefined)
      this.clock.note(serverMs, answer.cameAtMs);
    await this.adoptUnlessOver(response, this.signOuts, this.signIns);
  }

  /** The session went stale: another account became the active one. */
  get isStale(): boolean {
    return this.stale;
  }

  /**
   * A call was refused with `ACCOUNT_TOO_YOUNG` while the account held here
   * does not say so: it answered under the minimum age on another device.
   * A refresh brings the `Me` that says so, and the app shows why. Asked at
   * most once a minute, so a screen full of refused calls asks once.
   */
  noticeTooYoung(): void {
    if (this.current.status !== "signedIn" || this.current.me.tooYoung) return;
    if (Date.now() - this.tooYoungAskedAtMs < TOO_YOUNG_RECHECK_MS) return;
    this.tooYoungAskedAtMs = Date.now();
    void this.refresh();
  }

  /** Replaces the cached account (after a profile update). */
  updateMe(me: Me): void {
    if (this.current.status === "signedIn") this.setState({ ...this.current, me });
  }

  /**
   * Declares that there is no session to resume (e.g. the app knows nobody
   * signed in on this device), skipping the refresh round trip.
   */
  assumeSignedOut(): void {
    if (this.current.status === "unknown") this.setState({ status: "signedOut" });
    if (this.owed?.read()) void this.settleOwed();
  }

  /**
   * Tries to resume a previous session. Resolves to whether it worked. A
   * rate-limited refresh (a school opening the app after the bell) says
   * nothing about the session: the state stays unknown, and the refresh is
   * tried again after the wait the server named. Concurrent callers share
   * one attempt, and so one wait. A server that keeps limiting is like one that
   * cannot be reached: the state stays unknown and says so (`unanswered`), so
   * the person gets a screen, and the server is asked again until it answers.
   *
   * `remembered`: with it, a start the server did not answer (no network, not
   * within `REMEMBERED_WAIT_MS`, or limited) is signed in as that account all
   * the same, without a token: the app shows what it kept of it, nothing is
   * sent in its name, and the first request once the server answers refreshes. A refresh the
   * server refuses signs it out then; one that comes back as anybody else
   * makes the session stale, as always. A refresh token the server refused
   * now is never resumed this way. A function is asked for it only then: another
   * tab may have signed the account out while this one waited.
   */
  restore(
    remembered?: RememberedAccount | (() => Promise<RememberedAccount | undefined>),
  ): Promise<boolean> {
    this.restoring ??= this.doRestore(remembered).finally(() => {
      this.restoring = null;
    });
    return this.restoring;
  }

  private async doRestore(
    remembered?: RememberedAccount | (() => Promise<RememberedAccount | undefined>),
  ): Promise<boolean> {
    const asked = this.resume();
    if (!remembered) return this.settle(await asked);
    let cancel = () => {};
    const tooLong = new Promise<undefined>((resolve) => {
      cancel = after(REMEMBERED_WAIT_MS, () => resolve(undefined));
    });
    const answer = await Promise.race([asked, tooLong]);
    cancel();
    // An answer that settled the session, whichever way, needs nobody remembered.
    if (answer === true || this.current.status !== "unknown") return answer === true;
    const recall = typeof remembered === "function" ? remembered : async () => remembered;
    const account = answer === false ? undefined : await recall();
    if (!account) return this.settle(await asked);
    // The server may have answered while it was read.
    const { state } = this;
    if (state.status !== "unknown") return state.status === "signedIn";
    this.setState({ status: "signedIn", me: account.me, sessionId: account.sessionId });
    return false;
  }

  /** Settles a start without a remembered account as `refreshed` says. */
  private settle(refreshed: Refreshed): boolean {
    // Still unknown: the server did not say no (a refusal signed out already).
    if (refreshed !== true && this.current.status === "unknown") {
      if (typeof refreshed === "object") void this.askUntilAnswered(refreshed);
      // Refused, but for another reason (suspended): there is nothing to resume.
      else this.setState({ status: "signedOut" });
    }
    return refreshed === true;
  }

  /** Says that the start went unanswered, and asks again until the server or the person settles it. */
  private async askUntilAnswered(refreshed: Exclude<Refreshed, boolean>): Promise<void> {
    let last: Refreshed = refreshed;
    for (let tries = 0; typeof last === "object"; tries++) {
      this.setState({
        status: "unknown",
        unanswered: "limited" in last ? last.limited : last.unanswered,
      });
      const waitMs = "limited" in last ? last.retryInMs : untilNextTry(tries);
      await new Promise((resolve) => setTimeout(resolve, waitMs));
      if (this.current.status !== "unknown") return;
      last = await this.refreshOnce();
      if (this.current.status !== "unknown") return;
    }
    this.settle(last);
  }

  /** Asks the server for the session, again after each wait it names, for `RATE_LIMIT_WAIT_MS.inAll` at most. */
  private async resume(): Promise<Refreshed> {
    let refreshed = await this.refreshOnce();
    let waitedMs = 0;
    while (
      typeof refreshed === "object" &&
      "retryInMs" in refreshed &&
      waitedMs + refreshed.retryInMs <= RATE_LIMIT_WAIT_MS.inAll
    ) {
      const { retryInMs } = refreshed;
      const before = this.current;
      await new Promise((resolve) => setTimeout(resolve, retryInMs));
      waitedMs += retryInMs;
      // Signed out or signed in during the wait: the person decided, and that stands.
      if (this.current !== before) return this.current.status === "signedIn";
      refreshed = await this.refreshOnce();
    }
    return refreshed;
  }

  /**
   * Exchanges the refresh token for a new access token. Concurrent callers
   * share one request. Resolves to false when the session is gone, or the
   * refresh did not go through this time (refused for now, or not answered
   * within `REFRESH_WAIT_MS`).
   */
  async refresh(): Promise<boolean> {
    return (await this.refreshOnce()) === true;
  }

  private refreshOnce(): Promise<Refreshed> {
    if (this.stale) return Promise.resolve(false);
    if (!this.refreshing) {
      this.refreshing = this.startRefresh().finally(() => {
        this.refreshing = null;
        this.sayAsking(false);
      });
      this.sayAsking(true);
    }
    return this.refreshing;
  }

  /** Tells who was told that the start went unanswered whether an answer is on its way. */
  private sayAsking(asking: boolean): void {
    const { current } = this;
    if (current.status === "unknown" && current.unanswered) this.setState({ ...current, asking });
  }

  /** Starts a refresh and waits for it, but no longer than a call may. */
  private async startRefresh(): Promise<Refreshed> {
    const refresh = this.doRefresh();
    this.underWay.add(refresh);
    const ended = () => this.underWay.delete(refresh);
    refresh.then(ended, ended);
    let cancel = () => {};
    const tooLong = new Promise<Refreshed>((resolve) => {
      cancel = after(REFRESH_WAIT_MS, () => resolve({ unanswered: noAnswer() }));
    });
    try {
      return await Promise.race([refresh, tooLong]);
    } finally {
      cancel();
    }
  }

  /**
   * Resolves once no refresh is under way, also none that calls stopped
   * waiting for: from then on the store changes only by a new one. For whoever
   * moves the refresh token elsewhere. Never rejects; at most `REFRESH_LIMIT_MS`.
   */
  async settled(): Promise<void> {
    while (this.underWay.size > 0) await Promise.allSettled([...this.underWay]);
  }

  private abortRequests(): void {
    for (const request of this.requests) request.abort(noAnswer());
  }

  /**
   * Asks for the next tokens, for `REFRESH_LIMIT_MS` at most. `SWITCH_REQUIRED` says that another
   * account was made the active one and this device goes on as this one: it never got the answer
   * to that switch. So it switches back, as the server asks for.
   */
  private async requestTokens(refreshToken: string): Promise<AuthResponse> {
    const request = new AbortController();
    this.requests.add(request);
    try {
      const response = await answeredWithin(REFRESH_LIMIT_MS, request, (signal) =>
        this.auth.refreshToken({ refreshToken }, { signal }).catch(async (error) => {
          const inUse = !this.store || this.store.beside;
          if (!inUse || errorReason(error) !== "SWITCH_REQUIRED") throw error;
          const parkedRefreshTokens = (await this.store?.beside?.()) ?? [];
          return this.auth.switchAccount({ refreshToken, parkedRefreshTokens }, { signal });
        }),
      );
      // WebKit ends the request of a page that goes as an answer with nothing in it. The server says no with an error.
      if (!response.accessToken && !response.mfaRequired)
        throw ConnectError.from(new TypeError("The answer came without its content"));
      return response;
    } finally {
      this.requests.delete(request);
    }
  }

  private async doRefresh(): Promise<Refreshed> {
    const { signOuts, signIns, adoptions, browser } = this;
    const ask = () => this.askForTokens(signOuts, signIns, adoptions);
    if (!browser) return ask();
    const refreshed = await browser.alone(ask);
    if (typeof refreshed !== "object" || !("cut" in refreshed) || !refreshed.cut) return refreshed;
    // Whoever waits for the token goes on waiting, and is taken along if the page goes meanwhile (`takeWaiting`).
    const outside = async () => browser.outside?.();
    const answer = await answeredWithin(REFRESH_LIMIT_MS, new AbortController(), outside).catch(
      () => undefined,
    );
    if (signOuts !== this.signOuts) return false;
    if (answer) await this.adoptOfAnother(answer);
    return adoptions === this.adoptions && !this.stale
      ? refreshed
      : this.peekAccessToken() !== null;
  }

  /** A refresh that was asked for after so many sign-outs, sign-ins and adopted tokens. */
  private async askForTokens(
    signOuts: number,
    signIns: number,
    adoptions: number,
  ): Promise<Refreshed> {
    /** Other tokens came meanwhile: a sign-in, another tab's, or an earlier refresh answered late. */
    const superseded = () => signIns !== this.signIns || adoptions !== this.adoptions;
    if (this.signedOutOnDevice()) return false;
    try {
      const refreshToken = this.store ? ((await this.store.get()) ?? "") : "";
      // The store may wait for the person (a keychain that asks for a password): what they did
      // meanwhile stands, and what it says now is about the session before.
      if (signOuts !== this.signOuts) return false;
      if (superseded()) return this.peekAccessToken() !== null;
      if (this.store && !refreshToken) {
        this.forget();
        return false;
      }
      const response = await this.requestTokens(refreshToken);
      const cameAtMs = Date.now();
      if (superseded()) return this.peekAccessToken() !== null;
      if (this.signedOutOnDevice()) return false;
      if (response.mfaRequired) {
        if (signOuts === this.signOuts) this.forget(response.sessionId);
        return false;
      }
      const adopted = await this.adoptUnlessOver(response, signOuts, signIns);
      if (adopted)
        this.browser?.tell({
          ...(toJson(AuthResponseSchema, response) as SessionAnswer),
          cameAtMs,
        });
      return adopted;
    } catch (error) {
      // Signed out meanwhile: the answer is about a session that is gone here.
      if (signOuts !== this.signOuts) return false;
      if (superseded()) return this.peekAccessToken() !== null;
      // Only a definite rejection signs the user out; a network failure keeps
      // the session so the app can retry when it is back online.
      if (isUnauthenticated(error)) {
        await this.store?.clear();
        this.forget();
      }
      if (isRateLimited(error)) {
        const wait = retryAfterMs(error) ?? RATE_LIMIT_WAIT_MS.unnamed;
        const { shortest, longest } = RATE_LIMIT_WAIT_MS;
        return { retryInMs: Math.min(Math.max(wait, shortest), longest), limited: error };
      }
      if (!isUnanswered(error)) return false;
      return { unanswered: error, cut: error.cause instanceof TypeError && !givenUp.has(error) };
    }
  }

  private forget(setAside?: string): void {
    this.accessTokenValue = null;
    this.expiresAtMs = 0;
    this.setState({ status: "signedOut", ...(setAside && { setAside }) });
  }

  /**
   * A valid access token, or `null` when signed out. Throws (code
   * `aborted`) once the session is stale: a request must not go out as an
   * account the screen does not show. Throws the network's error when the
   * refresh it needs is not answered: sent without a token, the request would
   * only be refused as if the account had signed out.
   */
  async accessToken(): Promise<string | null> {
    this.throwIfStale();
    if (this.accessTokenValue && this.clock.now() < this.expiresAtMs - REFRESH_MARGIN_MS) {
      return this.accessTokenValue;
    }
    if (this.current.status === "signedOut") {
      // Before whatever is asked: a sign-in would put its cookie in the place of the one that is left.
      if (this.owed?.read()) await this.settleOwed();
      return null;
    }
    if (this.accessTokenValue && this.clock.now() < this.expiresAtMs) {
      // Still valid: refresh in the background, use the current one now.
      void this.refresh();
      return this.accessTokenValue;
    }
    await this.renew();
    this.throwIfStale();
    return this.accessTokenValue;
  }

  /**
   * In how long the token is replaced behind the scenes by whoever asks for it then (0 or less: now),
   * or nothing where that is of no use: nobody is signed in, or no token was handed out yet. A
   * client whose calls end with the page asks ahead of them: one that has to wait for the next token first
   * is not sent any more once the page is gone.
   */
  renewalInMs(): number | undefined {
    if (this.stale || !this.accessTokenValue) return undefined;
    return this.expiresAtMs - REFRESH_MARGIN_MS - this.clock.now();
  }

  /** `refresh()` for a request that cannot go without it: throws the network's error when it is not answered. */
  async renew(): Promise<boolean> {
    const refreshed = await this.refreshOnce();
    if (typeof refreshed === "object" && "unanswered" in refreshed) throw refreshed.unanswered;
    return refreshed === true;
  }

  private throwIfStale(): void {
    if (this.stale)
      throw new ConnectError("another account became active on this device", Code.Aborted);
  }

  /** The access token if one is cached, without refreshing. */
  peekAccessToken(): string | null {
    if (this.stale) return null;
    return this.accessTokenValue && this.clock.now() < this.expiresAtMs
      ? this.accessTokenValue
      : null;
  }

  /**
   * Signs out on the server and locally. `allAccountsOnDevice`: every
   * account of this browser too (a shared computer; native clients sign
   * their parked accounts out with the tokens they hold).
   *
   * The session is named by its refresh token as well, which outlives the access token: a sign-out
   * long after the last request ends it all the same. Resolves to whether the server said that it
   * is over. Without that the person is signed out here nonetheless, and the ending is owed: by
   * the store (`leave`), or as `OwedSignOut`.
   */
  async signOut(allSessions = false, allAccountsOnDevice = false): Promise<boolean> {
    this.signOuts++;
    this.abortRequests();
    const scope = { allSessions, allAccountsOnDevice };
    const accessToken = this.peekAccessToken();
    // A store that does not give it out (the app has moved it by then) leaves the access token.
    const refreshToken = (await this.store?.get().catch(() => null)) ?? "";
    // Noted before the server is asked: the window may close before it answers.
    this.owed?.write(scope);
    await this.store?.leave?.();
    const ended = await this.endSession(scope, refreshToken, accessToken);
    if (ended) this.owed?.write(null);
    if (ended || !this.store?.leave) await this.store?.clear();
    this.forget();
    return ended;
  }

  /** Tells the server that the session is left; whether it said that it is over. */
  private async endSession(
    scope: SignOutScope,
    refreshToken: string,
    accessToken: string | null,
  ): Promise<boolean> {
    // Without either the server would say yes and end nothing. (A browser's cookie is not seen here.)
    if (this.store && !refreshToken && !accessToken) return false;
    const headers = accessToken ? { authorization: `Bearer ${accessToken}` } : undefined;
    try {
      await answeredWithin(SIGN_OUT_WAIT_MS, new AbortController(), (signal) =>
        this.auth.signOut({ ...scope, refreshToken }, { signal, headers }),
      );
      return true;
    } catch {
      return false;
    }
  }

  /** Ends on the server what a sign-out left owed; it stays owed when that is not answered either. */
  private settleOwed(): Promise<void> {
    this.settlingOwed ??= this.payOwed().finally(() => {
      this.settlingOwed = null;
    });
    return this.settlingOwed;
  }

  private async payOwed(): Promise<void> {
    const scope = this.owed?.read();
    if (scope && (await this.endSession(scope, "", null))) this.owed?.write(null);
  }

  /**
   * Whether this browser was signed out, here or in another tab, and the server has not heard of it:
   * the cookie is still good and is not gone on with. This tab is signed out then too.
   */
  private signedOutOnDevice(): boolean {
    if (!this.owed?.read()) return false;
    this.forget();
    void this.settleOwed();
    return true;
  }
}
