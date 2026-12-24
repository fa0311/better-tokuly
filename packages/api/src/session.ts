import { type Client, Code, ConnectError, createClient, type Transport } from "@connectrpc/connect";
import { errorReason, isRateLimited, isUnauthenticated, retryAfterMs } from "./errors.js";
import { type AuthResponse, AuthService, type Me } from "./gen/tokuly/identity/v1/identity_pb.js";
import { toMillis } from "./time.js";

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
}

export type SessionState =
  | { status: "unknown" }
  /**
   * `resumable`: the server could not be asked at the start, so the device still
   * holds what resumes the session, and the next start tries again.
   */
  | { status: "signedOut"; resumable?: true }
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
 * The longest a refresh waits for its answer. The server's part is a few
 * lookups and one write, well under a second; the rest is for a slow network.
 * Every call of the account waits for it, so it is shorter than what a read
 * may take (30 s in the app), and short enough to be repeated several times
 * while the server still takes the token of a refresh whose answer was lost
 * (`ROTATION_GRACE_SECONDS` in `backend/crates/identity/src/sessions.rs`).
 */
const REFRESH_LIMIT_MS = 10_000;

/** A timer this late did not run on time: the device slept, or the app was in the background. */
const SLEPT_MS = 2_000;

/**
 * How `restore()` waits on a rate limit: `unnamed` when the server names no
 * wait, never less than `shortest` or more than `longest` at a time, and
 * `inAll` at most (two of the server's one-minute windows) before it gives up.
 */
const RATE_LIMIT_WAIT_MS = { unnamed: 5_000, shortest: 1_000, longest: 60_000, inAll: 120_000 };

/** How often an answer `ACCOUNT_TOO_YOUNG` may have the session ask again (`noticeTooYoung`). */
const TOO_YOUNG_RECHECK_MS = 60_000;

/**
 * What a refresh came to: adopted or not, rate-limited and to be tried again
 * in so long, or never answered, with the error of the request.
 */
type Refreshed = boolean | { retryInMs: number } | { unanswered: ConnectError };

/** `ask`, given up (its request aborted) when no answer came within `REFRESH_LIMIT_MS`. */
async function withinLimit<T>(ask: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const request = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  // Raced, not only aborted: not every `fetch` settles when it is aborted.
  const tooLong = new Promise<never>((_resolve, reject) => {
    const giveUp = () => {
      // What a refused connection gives, which is how every caller treats it.
      const error = ConnectError.from(new TypeError("Network request failed"));
      reject(error);
      request.abort(error);
    };
    const armedAtMs = Date.now();
    timer = setTimeout(() => {
      // Asleep meanwhile: the answer may have arrived and not been read yet, so it
      // gets the time once more. Given up, it would be asked for after the server's grace.
      if (Date.now() - armedAtMs > REFRESH_LIMIT_MS + SLEPT_MS)
        timer = setTimeout(giveUp, REFRESH_LIMIT_MS);
      else giveUp();
    }, REFRESH_LIMIT_MS);
  });
  try {
    return await Promise.race([ask(request.signal), tooLong]);
  } finally {
    clearTimeout(timer);
  }
}

/** The request got no answer from the server, which gives a reason with every refusal. */
function isUnanswered(error: unknown): error is ConnectError {
  return (
    error instanceof ConnectError &&
    !errorReason(error) &&
    !isUnauthenticated(error) &&
    !isRateLimited(error)
  );
}

/**
 * Holds the signed-in state and the short-lived access token.
 *
 * The access token only ever lives in memory. `accessToken()` hands out a
 * valid one, transparently refreshing (single-flight) when it is about to
 * expire; `restore()` re-establishes the session on app start.
 *
 * A refresh that is not answered in time is given up: the calls that waited
 * fail as they do without a network, the session stays, and the next call
 * starts another. The server may have rotated the token all the same; it takes
 * the previous one again for a short while and answers with the same new one.
 * Tabs of a browser, which share the cookie, need nothing else to refresh at
 * the same time.
 */
export class Session {
  private accessTokenValue: string | null = null;
  private expiresAtMs = 0;
  private refreshing: Promise<Refreshed> | null = null;
  private restoring: Promise<boolean> | null = null;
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
  private readonly auth: Client<typeof AuthService>;

  /**
   * @param transport A transport WITHOUT the auth interceptor (refresh must
   *   not recurse into itself).
   */
  constructor(
    transport: Transport,
    private readonly store?: RefreshTokenStore,
  ) {
    this.auth = createClient(AuthService, transport);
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
    return this.adoptUnlessSignedOut(response, this.signOuts);
  }

  private async adoptUnlessSignedOut(response: AuthResponse, signOuts: number): Promise<boolean> {
    if (signOuts !== this.signOuts) return false;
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
      // Signed out while it was being kept: the store forgets it again.
      if (signOuts !== this.signOuts) {
        await this.store.clear();
        return false;
      }
    }
    this.accessTokenValue = response.accessToken;
    this.expiresAtMs = toMillis(response.accessTokenExpiresAt);
    this.setState({ status: "signedIn", me: response.me, sessionId: response.sessionId });
    return true;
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
  }

  /**
   * Tries to resume a previous session. Resolves to whether it worked. A
   * rate-limited refresh (a school opening the app after the bell) says
   * nothing about the session: the state stays unknown, and the refresh is
   * tried again after the wait the server named. Concurrent callers share
   * one attempt, and so one wait. A server that keeps limiting is given up
   * on like one that cannot be reached: signed out here (`resumable`), the
   * refresh token kept, so the person gets a screen and the next start resumes.
   *
   * `remembered`: with it, a start the server could not answer (no network, or
   * limited for too long) is signed in as that account all the same, without
   * a token: the app shows what it kept of it, nothing is sent in its name,
   * and the first request once the server answers refreshes. A refresh the
   * server refuses signs it out then; one that comes back as anybody else
   * makes the session stale, as always. A refresh token the server refused
   * now is never resumed this way.
   */
  restore(remembered?: RememberedAccount): Promise<boolean> {
    this.restoring ??= this.doRestore(remembered).finally(() => {
      this.restoring = null;
    });
    return this.restoring;
  }

  private async doRestore(remembered?: RememberedAccount): Promise<boolean> {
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
    const resumed = refreshed === true;
    // Still unknown: the server did not say no (a refusal signed out above).
    if (!resumed && this.current.status === "unknown")
      this.setState(
        remembered
          ? { status: "signedIn", me: remembered.me, sessionId: remembered.sessionId }
          : { status: "signedOut", resumable: true },
      );
    return resumed;
  }

  /**
   * Exchanges the refresh token for a new access token. Concurrent callers
   * share one request. Resolves to false when the session is gone, or the
   * refresh did not go through this time (refused for now, or not answered
   * within `REFRESH_LIMIT_MS`).
   */
  async refresh(): Promise<boolean> {
    return (await this.refreshOnce()) === true;
  }

  private refreshOnce(): Promise<Refreshed> {
    if (this.stale) return Promise.resolve(false);
    this.refreshing ??= this.doRefresh().finally(() => {
      this.refreshing = null;
    });
    return this.refreshing;
  }

  private async doRefresh(): Promise<Refreshed> {
    const signOuts = this.signOuts;
    try {
      const refreshToken = this.store ? ((await this.store.get()) ?? "") : "";
      if (this.store && !refreshToken) {
        this.forget();
        return false;
      }
      const response = await withinLimit((signal) =>
        this.auth.refreshToken({ refreshToken }, { signal }),
      );
      return await this.adoptUnlessSignedOut(response, signOuts);
    } catch (error) {
      // Signed out meanwhile: the answer is about a session that is gone here.
      if (signOuts !== this.signOuts) return false;
      // Only a definite rejection signs the user out; a network failure keeps
      // the session so the app can retry when it is back online.
      if (isUnauthenticated(error)) {
        await this.store?.clear();
        this.forget();
      }
      if (isRateLimited(error)) {
        const wait = retryAfterMs(error) ?? RATE_LIMIT_WAIT_MS.unnamed;
        const { shortest, longest } = RATE_LIMIT_WAIT_MS;
        return { retryInMs: Math.min(Math.max(wait, shortest), longest) };
      }
      return isUnanswered(error) ? { unanswered: error } : false;
    }
  }

  private forget(): void {
    this.accessTokenValue = null;
    this.expiresAtMs = 0;
    this.setState({ status: "signedOut" });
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
    if (this.accessTokenValue && Date.now() < this.expiresAtMs - REFRESH_MARGIN_MS) {
      return this.accessTokenValue;
    }
    if (this.current.status === "signedOut") return null;
    if (this.accessTokenValue && Date.now() < this.expiresAtMs) {
      // Still valid: refresh in the background, use the current one now.
      void this.refresh();
      return this.accessTokenValue;
    }
    await this.renew();
    this.throwIfStale();
    return this.accessTokenValue;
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
    return this.accessTokenValue && Date.now() < this.expiresAtMs ? this.accessTokenValue : null;
  }

  /**
   * Signs out on the server and locally. `allAccountsOnDevice`: every
   * account of this browser too (a shared computer; native clients sign
   * their parked accounts out with the tokens they hold).
   */
  async signOut(allSessions = false, allAccountsOnDevice = false): Promise<void> {
    this.signOuts++;
    const token = this.peekAccessToken();
    try {
      await this.auth.signOut(
        { allSessions, allAccountsOnDevice },
        { headers: token ? { authorization: `Bearer ${token}` } : undefined },
      );
    } catch {
      // Signing out locally must always succeed.
    }
    await this.store?.clear();
    this.forget();
  }
}
