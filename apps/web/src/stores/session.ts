import type { identity, SessionState } from "@tokuly/api";
import type { FirstRead } from "@tokuly/core/query";
import { useMemo } from "react";
import { create } from "zustand";
import { api } from "#/lib/api";
import { leaveWaitingWrites } from "#/lib/late-writes";
import { loadNow } from "#/lib/load-module";
import { owedSignOut } from "#/lib/owed-sign-out";
import { keepTokenAhead } from "#/lib/token-ahead";
import { forgetSignedOutAccount } from "#/seams/sign-out";

interface SessionStore {
  state: SessionState;
}

/**
 * React-facing mirror of the API session. `startSession` wires it up once on
 * the client and restores the previous sign-in from the refresh cookie.
 */
export const useSessionStore = create<SessionStore>(() => ({ state: { status: "unknown" } }));

/**
 * Remembers that this browser has (or had) a session. The refresh token
 * itself is in an HttpOnly cookie we cannot see, so without this hint every
 * signed-out visit would cost a failing refresh request.
 */
const SESSION_HINT_KEY = "tokuly.signedIn";

let started = false;

/**
 * The removal of what the last signed-out account left in this browser. It
 * loads every feature's cleanup first, so it ends a moment after the session
 * does; `signOut` waits for it, or the next screen (or a closed tab) would
 * come before it.
 */
let forgetting: Promise<void> = Promise.resolve();

/**
 * What this browser keeps of the account signed in (`./kept`). It loads while the session is being
 * restored: no first page waits for it.
 */
export const loadKept = () => loadNow(() => import("./kept"));

/** A signed-out page is up by then. */
const FORGET_AFTER_MS = 3_000;

/** How long the next screen waits for the removal of what was kept. */
const FORGET_WAIT_MS = 2_000;

/**
 * Removes what this browser kept of the account (of `sessionId` only when given). Where the code
 * for it does not load or the storage refuses, the whole database goes.
 */
export function forgetKept(sessionId?: string): Promise<void> {
  const removed = loadKept()
    .then((kept) => kept.forgetAccount(sessionId))
    .catch(() => {
      if (typeof indexedDB !== "undefined") indexedDB.deleteDatabase("tokuly-kept");
    });
  const late = new Promise<void>((resolve) => setTimeout(resolve, FORGET_WAIT_MS));
  return Promise.race([removed, late]);
}

/** A start that finds nobody signed in: nothing may be left here of whoever was, whatever ended it. */
function forgetWhenIdle(): void {
  setTimeout(() => {
    if (useSessionStore.getState().state.status === "signedOut") void forgetKept();
  }, FORGET_AFTER_MS);
}

/**
 * Says that this browser has a session again, before a reload that must
 * resume it (another account on this device became the active one). Its cookie is
 * another one now: a sign-out still owed is not for it.
 */
export function rememberSession(): void {
  owedSignOut.write(null);
  window.localStorage.setItem(SESSION_HINT_KEY, "1");
}

/** Tabs of this browser tell each other when the active account changed. */
const ACCOUNT_CHANNEL = "tokuly.account";
const ACCOUNT_CHANGED_KEY = "tokuly.accountChanged";
let announcing = false;

/**
 * Starts this tab over as whoever is active now. Nothing of the previous
 * account (cached lists, realtime subscriptions, an open screen) may go on
 * acting under the new one, and the start that follows remembers nobody.
 */
function reloadAsActiveAccount(): void {
  const { state } = useSessionStore.getState();
  window.localStorage.setItem(SESSION_HINT_KEY, "1");
  void forgetKept(state.status === "signedIn" ? state.sessionId : undefined).then(() => {
    if (!movingOn) window.location.reload();
  });
}

/** This page is about to open another one as the next account (`enterAccount`): no reload may win over that. */
let movingOn = false;
export function moveOn(): void {
  movingOn = true;
}

/**
 * Tells the other tabs that this browser's active account changed (a switch,
 * an added account, signing every account out), so they reload instead of
 * acting under an account their screen no longer shows.
 */
export function announceAccountChange(): void {
  // This tab moves on by itself; the message is for the others.
  announcing = true;
  try {
    const channel = new BroadcastChannel(ACCOUNT_CHANNEL);
    channel.postMessage("changed");
    channel.close();
  } catch {
    // No BroadcastChannel: the storage event below reaches the other tabs.
  }
  window.localStorage.setItem(ACCOUNT_CHANGED_KEY, String(Date.now()));
}

function listenForAccountChanges(): void {
  try {
    new BroadcastChannel(ACCOUNT_CHANNEL).onmessage = () => {
      if (!announcing) reloadAsActiveAccount();
    };
  } catch {
    window.addEventListener("storage", (event) => {
      if (event.key === ACCOUNT_CHANGED_KEY) reloadAsActiveAccount();
    });
  }
}

/**
 * Wires the store up and settles the session. `handedOff`: the server render
 * found the app's hand-off hint (`/api/auth/handoff` sets it beside the
 * refresh cookie, see `request-start.ts`), so a fresh in-app web view with
 * no hint of its own still restores the session waiting for it.
 */
export function startSession({ handedOff = false }: { handedOff?: boolean } = {}): void {
  if (started || typeof window === "undefined") return;
  started = true;
  const session = api().session;
  // A refresh that came back as another account: another tab switched.
  session.onAccountChange(() => reloadAsActiveAccount());
  listenForAccountChanges();
  // Another tab signed out (its hint went, or storage was cleared): this tab holds the same
  // session, so it asks the server now. Otherwise it would go on showing the account (friends
  // on the map, chats) until its next request or the realtime connection's next check.
  window.addEventListener("storage", (event) => {
    if (event.key !== SESSION_HINT_KEY && event.key !== null) return;
    if (window.localStorage.getItem(SESSION_HINT_KEY)) return;
    if (useSessionStore.getState().state.status === "signedIn") void session.refresh();
  });
  session.subscribe((state) => {
    const previous = useSessionStore.getState().state;
    useSessionStore.setState({ state });
    if (state.status === "signedIn") window.localStorage.setItem(SESSION_HINT_KEY, "1");
    // A server that could not be asked did not end the session: its state is unknown then.
    else if (state.status === "signedOut") window.localStorage.removeItem(SESSION_HINT_KEY);
    if (state.status === "signedIn")
      loadKept().then(
        (kept) => kept.rememberAccount(state, previous.status !== "signedIn"),
        () => {},
      );
    // Only an account that was signed in leaves.
    if (previous.status === "signedIn" && state.status === "signedOut")
      forgetting = Promise.all([
        forgetKept(),
        forgetSignedOutAccount(everyAccount ? {} : { userId: previous.me.user?.id }).catch(
          (error) => console.error("sign-out: the cleanup could not run", error),
        ),
      ]).then(() => {});
    // Refused at the start: the session ended while this browser was away.
    else if (state.status === "signedOut") forgetWhenIdle();
  });
  keepTokenAhead(session);
  leaveWaitingWrites(api());
  const settle = () => {
    // The hand-off may have brought another account than the one kept here: the server says who.
    if (handedOff) {
      // Its cookie is new, and no sign-out from before is for it.
      owedSignOut.write(null);
      void session.restore();
    } else if (window.localStorage.getItem(SESSION_HINT_KEY)) {
      const loading = loadKept();
      // Read only once it is needed: by then another tab may have signed the account out.
      void session.restore(() =>
        loading.then(
          (kept) => kept.rememberedAccount(),
          () => undefined,
        ),
      );
    } else session.assumeSignedOut();
  };
  // An account's fields open with its drafts, so those of an older version are moved first, once. Where the
  // code for it does not load, the next start tries again.
  if (Object.keys(window.localStorage).some((key) => /^tokuly\.(chat|notes)\.draft/.test(key)))
    void loadNow(() => import("#/lib/drafts-before"))
      .then((before) => before.takeOverDrafts())
      .finally(settle);
  else settle();
}

/** The signed-in account, or `null` while unknown / signed out. */
export function useMe(): identity.Me | null {
  return useSessionStore((s) => (s.state.status === "signedIn" ? s.state.me : null));
}

export function useSessionStatus(): SessionState["status"] {
  return useSessionStore((s) => s.state.status);
}

/**
 * Who is signed in, as a read: what a page that has to know it first draws through `NotRead` while
 * the status is "unknown". It fails where the server does not answer and this browser remembers
 * nobody; the session is asked for again by itself, and at once with `refetch`.
 */
export function useSessionRead(): FirstRead {
  const state = useSessionStore((s) => s.state);
  return useMemo(() => {
    const error = state.status === "unknown" ? state.unanswered : undefined;
    return {
      isPending: state.status === "unknown" && !error,
      isLoadingError: error !== undefined,
      error,
      isFetching: !error || (state.status === "unknown" && Boolean(state.asking)),
      refetch: () => api().session.refresh(),
    };
  }, [state]);
}

/**
 * Someone without an account reading a public page (`features/guest`). What the server
 * answers only to an account (the viewer's own channels, coins, a person's follow numbers)
 * is not asked for then: such a query takes `enabled: !guest`, and an action asks to sign
 * up (`askToSignUp`) before it sends anything.
 */
export function useGuest(): boolean {
  return useSessionStore((s) => s.state.status === "signedOut");
}

type BeforeSignOut = () => Promise<void> | void;
const beforeSignOut = new Set<BeforeSignOut>();

/**
 * Registers something to finish while the session still exists (telling the
 * server that this device stopped sharing its location, for example).
 * Returns the function that takes it out again.
 */
export function onBeforeSignOut(hook: BeforeSignOut): () => void {
  beforeSignOut.add(hook);
  return () => beforeSignOut.delete(hook);
}

/** The sign-out under way is of every account of this browser. */
let everyAccount = false;

/** How long sign-out waits for a hook. */
const HOOK_TIMEOUT_MS = 3000;

/**
 * Runs one hook, never longer than the time limit and never throwing —
 * whether it fails at once, later, or not at all.
 */
function runHook(hook: BeforeSignOut): Promise<void> {
  return new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, HOOK_TIMEOUT_MS);
    const done = () => {
      clearTimeout(timer);
      resolve();
    };
    try {
      Promise.resolve(hook()).then(done, done);
    } catch {
      done();
    }
  });
}

/**
 * Signs out, after giving the registered hooks their moment, and returns once
 * nothing of the account is left in this browser. Signing out always
 * completes: a hook that fails or hangs is left behind, and a server that does not answer is told
 * later. Resolves to whether it was told now.
 */
export async function signOut(allSessions = false, allAccountsOnDevice = false): Promise<boolean> {
  await Promise.all([...beforeSignOut].map(runHook));
  everyAccount = allAccountsOnDevice;
  const ended = await api().session.signOut(allSessions, allAccountsOnDevice);
  // Before the wait: a cleanup that cannot load starts this page anew instead of returning.
  if (allAccountsOnDevice) announceAccountChange();
  everyAccount = false;
  await forgetting;
  return ended;
}
