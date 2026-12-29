import { Code, ConnectError, type identity } from "@tokuly/api";
import { reloadAppAsync } from "expo";
import { api, authClient, resetApi, settleApi } from "#/lib/api";
import { CHOSEN_SERVER_KEY, SERVER_URL } from "#/lib/config";
import { prepareRealtime, resetRealtime } from "#/lib/realtime";
import { DEVICE_ID_KEY } from "#/platform/device";
import { forgetPreviousInstall } from "#/platform/install";
import { readSecure, writeSecure } from "#/platform/secure-storage";
import {
  featureSecureKeys,
  runBeforeEnd,
  runBeforeLeave,
  runForget,
  runWhileNobodyIn,
} from "#/seams/lifecycle";
import { type Account, currentAccount } from "./account";
import { rememberedAccount, rememberSession } from "./kept";
import { unlessGone, withParkedTokens } from "./parked";
import { usePendingLink } from "./routing";
import { useSessionStore } from "./store";
import { sweepAccounts } from "./sweep";
import {
  activeTokenStore,
  addDeparted,
  adoptUnscopedVault,
  departedTokens,
  departPreviousInstall,
  dropDepartedActive,
  forgetDeparted,
  forgetParked,
  parkActive,
  parkedTokens,
  previousInstallKeys,
  rememberServer,
  rotateParked,
} from "./vault";

let unbind: (() => void) | null = null;

/**
 * The app started as the account it remembers, or without knowing of one, and the server has not said
 * yet whose session it is. What is kept of other accounts is not swept on that memory alone: secret talks do not come back.
 */
let remembered = false;

/** The store follows the active API's session; `nextGeneration`: it is another account's tree now. */
function bindStore(nextGeneration = false): void {
  unbind?.();
  const session = api().session;
  unbind = session.subscribe((state) => {
    const leaving = currentAccount();
    rememberSession(state);
    useSessionStore.setState({ state });
    if (state.status === "signedIn" && remembered) {
      remembered = false;
      void sweepAccounts();
    }
    // Ended by the server, or here: `signOut` waits for its own.
    if (state.status === "signedOut" && !state.setAside) void sweepAccounts();
    if (state.status === "signedOut" && state.setAside)
      // At a start nobody was in use yet, and an earlier launch may have left something to take back.
      void parkSetAside(leaving ?? { sessionId: state.setAside, userId: "", api: api() });
  });
  rememberSession(session.state);
  useSessionStore.setState((s) => ({
    state: session.state,
    generation: nextGeneration ? s.generation + 1 : s.generation,
  }));
}

/**
 * On app start: resumes the active account from the refresh token in secure
 * storage, unless this is a new install (its keychain may hold a previous
 * one's accounts: they are ended on the server, best effort, and forgotten). A server that does not
 * answer leaves the session unknown where the device remembers nobody, and says so (`unanswered`:
 * the root layout shows it): when the device's storage fails, the app starts
 * signed out. With no server chosen yet, nobody is signed in (the app asks for one).
 */
export async function startSession(): Promise<void> {
  try {
    // First, so that a reinstall departs them with the rest of their server's accounts.
    await adoptUnscopedVault();
    await forgetPreviousInstall(
      [...(await previousInstallKeys()), DEVICE_ID_KEY, ...(await featureSecureKeys())],
      departPreviousInstall,
    );
    if (!SERVER_URL) {
      bindStore();
      api().session.assumeSignedOut();
      return;
    }
    await rememberServer(SERVER_URL);
    await dropDepartedActive();
    await prepareRealtime();
    bindStore();
    // Without the network the app starts as the account it remembers, with what it kept of it.
    remembered = false;
    if (await activeTokenStore.get()) {
      const answered = await api().session.restore(await rememberedAccount());
      remembered = !answered && api().session.state.status !== "signedOut";
    } else api().session.assumeSignedOut();
    if (!remembered) void sweepAccounts();
    void settleDeparted();
    if (api().session.state.status === "signedOut") void runWhileNobodyIn();
  } catch (error) {
    // Not knowing whose tokens storage holds (this install's or a previous one's), nobody is signed in by itself.
    console.warn("Could not resume the session; starting signed out.", error);
    if (!unbind) bindStore();
    api().session.assumeSignedOut();
  }
}

/** The account in use leaves (`#/seams/lifecycle`); nobody signed in, nobody leaves. */
async function leave(): Promise<void> {
  const account = currentAccount();
  if (account) await runBeforeLeave(account);
}

/**
 * Starts the app over as the account of `response` (or signed out): a new API, connection and
 * cache. The screens change once, when the next account is known: its state and its generation
 * reach the store in one update, so the signed-in tree mounts once, as that account. A
 * signed-in tree on screen goes at once all the same: from here on `api()` speaks for the next
 * account, and nothing may pair it with the one that tree shows (`currentAccount()`).
 */
async function startOver(response: identity.AuthResponse | null): Promise<void> {
  resetRealtime();
  resetApi();
  runForget();
  unbind?.();
  unbind = null;
  const session = api().session;
  if (response && activeSessionId()) useSessionStore.setState({ state: { status: "unknown" } });
  if (!response || !(await session.adopt(response))) session.assumeSignedOut();
  bindStore(true);
  // Not waited for: it takes its turn in the queue of the device's tokens, which this may be running in.
  if (!response) void runWhileNobodyIn();
}

/**
 * Parks the account in use. Its API is settled first: the token that is
 * parked is the one its session ended up with, not one a refresh is spending.
 */
function park(sessionId: string): Promise<void> {
  return settleApi(() => parkActive(sessionId));
}

/**
 * The account in use asks for its second factor before it goes on (`SessionState.setAside`): it
 * joins the parked ones, which the signed-out app offers to continue as. Until then its token
 * stays the active one, so a start in between comes here again. It leaves as on a switch, only
 * that the server no longer listens to it: what the features could not tell stays owed.
 */
async function parkSetAside(account: Account): Promise<void> {
  try {
    await withParkedTokens(async () => {
      // A switch or a sign-in on its way went through meanwhile, and dealt with the token.
      if (activeSessionId()) return;
      await park(account.sessionId);
      await runBeforeLeave(account);
      // Somebody may have signed in while the features took their leave.
      if (!activeSessionId()) await startOver(null);
    });
  } catch (error) {
    console.warn("Could not set the account aside; the next start tries again.", error);
  }
}

function activeSessionId(): string | null {
  const { state } = useSessionStore.getState();
  return state.status === "signedIn" ? state.sessionId : null;
}

/**
 * Enters the account a sign-in or sign-up answered with. Signed in already
 * (`add_account`), the account in use is parked beside it. The app starts over at `next`, a path
 * of its own, when given.
 */
export async function enterAccount(response: identity.AuthResponse, next?: string): Promise<void> {
  const current = activeSessionId();
  if (current) {
    await leave();
    await withParkedTokens(() => park(current));
  }
  if (next) usePendingLink.getState().remember(next);
  await startOver(response);
}

export type SwitchResult = "switched" | "needsCode";

/**
 * Makes a parked account the active one. An account with two-factor
 * authentication may answer `needsCode`: ask for it and call again. Switched, the app starts
 * over at `next`, a path of its own, when given.
 */
export function switchAccount(
  sessionId: string,
  totpCode = "",
  next?: string,
): Promise<SwitchResult> {
  return withParkedTokens(() => switchTo(sessionId, totpCode, next));
}

async function switchTo(
  sessionId: string,
  totpCode: string,
  next: string | undefined,
): Promise<SwitchResult> {
  const token = (await parkedTokens())[sessionId];
  if (!token) {
    await forgetParked(sessionId);
    throw new ConnectError("that account is not on this device", Code.NotFound, {
      "x-tokuly-error": "ACCOUNT_NOT_ON_DEVICE",
    });
  }
  const current = activeSessionId();
  // A wrong code, a cancel or a network failure leaves the account in use as it was:
  // it leaves (stops sharing, tells the server) only once the switch went through.
  const response = await authClient().switchAccount({ refreshToken: token, totpCode });
  if (response.mfaRequired) return "needsCode";
  // The switch rotated the parked account's token: it is kept before anything
  // else may take time (leave hooks wait up to 3 s), or the app dying meanwhile
  // would leave the spent one behind and the next switch would get the session revoked.
  await rotateParked(sessionId, response.refreshToken);
  if (current) {
    await leave();
    await park(current);
  }
  await forgetParked(sessionId);
  if (next) usePendingLink.getState().remember(next);
  await startOver(response);
  return "switched";
}

/** Signs a parked account out of this device, with what is kept of it here; the others stay. */
export async function removeParkedAccount(sessionId: string): Promise<void> {
  await withParkedTokens(async () => {
    const token = (await parkedTokens())[sessionId];
    if (token) await authClient().removeDeviceAccount({ refreshToken: token }).catch(unlessGone);
    await forgetParked(sessionId);
  });
  await sweepAccounts();
}

/**
 * Signs the active account out of this device (and, with `allSessions`, out
 * of every device). Parked accounts stay and can be continued with. The app
 * is signed out at once; the session's refresh token is kept aside until the
 * server is known to have ended it (offline, the sign-out does not reach it):
 * see `settleDeparted`. `everywherePending`: every session was to end, and
 * the server has not done it yet — the person is told it will be.
 *
 * It takes its turn in the queue of the device's tokens, behind a switch
 * that may be on its way: the account it ends is the one in use when it was
 * asked. When a switch went through meanwhile, that account is parked by
 * then; it leaves the device all the same and the new one stays signed in.
 * Asked while nobody is signed in (an account is still being adopted), it
 * ends nobody: whoever comes next did not ask.
 */
export async function signOut(allSessions = false): Promise<{ everywherePending: boolean }> {
  const sessionId = activeSessionId();
  if (!sessionId) return { everywherePending: false };
  await withParkedTokens(async () => {
    if (activeSessionId() === sessionId) await signOutActive(sessionId, allSessions);
    else await departParked(sessionId, allSessions);
  });
  await sweepAccounts();
  await settleDeparted();
  const pending = (await departedTokens())[sessionId];
  return { everywherePending: Boolean(allSessions && pending) };
}

/**
 * Signs every account of this device out of it, the parked ones first and the one in use last
 * (a phone that is lent, sold or shared); other devices stay as they are. Like `signOut` it
 * works offline: what the server was not told waits for the next start.
 */
export async function signOutDevice(): Promise<void> {
  await withParkedTokens(async () => {
    for (const sessionId of Object.keys(await parkedTokens())) await departParked(sessionId, false);
    // Whoever is in use now: a switch that was on its way has gone through or failed by here.
    const current = activeSessionId();
    if (current) await signOutActive(current, false);
  });
  await sweepAccounts();
  await settleDeparted();
}

/** The account in use leaves and the app starts over signed out. Runs in the queue of the device's tokens. */
async function signOutActive(sessionId: string, allSessions: boolean): Promise<void> {
  await leave();
  // The token set aside is the one the session ended up with (a refresh on its way lands first).
  await settleApi(async () => {
    const token = await activeTokenStore.get();
    if (token) await addDeparted(sessionId, { token, allSessions });
  });
  // Set aside, the account has left: the app is signed out even when the phone refuses to
  // empty the active store (the next start does not resume what is left there).
  try {
    await api().session.signOut(allSessions);
  } catch (error) {
    console.warn("Could not empty the active token store; signed out all the same.", error);
  }
  await startOver(null);
}

/**
 * A parked account leaves the device the way a signed-out one does: its
 * token goes aside as departed (before it is forgotten as parked, so it is
 * never lost), for `settleDeparted` to end it on the server.
 */
async function departParked(sessionId: string, allSessions: boolean): Promise<void> {
  const token = (await parkedTokens())[sessionId];
  if (token) await addDeparted(sessionId, { token, allSessions });
  await forgetParked(sessionId);
}

/**
 * Finishes the sessions that left this device while the server may not know
 * (`departedTokens`): each is signed out on the server by its refresh token,
 * whether it is parked there or was in use, and its push registrations stop
 * with it, so its pushes do not reach the phone in someone else's hands. The
 * features let go of what the device holds for it first (`beforeEnd` of
 * `#/seams/lifecycle`). A session the server already ended is simply
 * forgotten; when the server cannot be told, it waits for the next start.
 * Runs in the queue of the device's tokens.
 */
export function settleDeparted(): Promise<void> {
  return withParkedTokens(async () => {
    for (const [sessionId, { token, allSessions }] of Object.entries(await departedTokens())) {
      try {
        await runBeforeEnd();
        await authClient()
          .removeDeviceAccount({ refreshToken: token, allSessions })
          .catch(unlessGone);
        await forgetDeparted(sessionId);
      } catch {
        // Offline again: the next start tries once more.
      }
    }
  });
}

/**
 * Moves this install to the server at `origin` (checked to be one already):
 * the account in use leaves as on a switch (its features stop sending for it)
 * and is parked in this server's vault, where it is found again on coming
 * back. The app then starts over on the other server, with that server's
 * own accounts. Nothing changes when the account cannot be parked. When the
 * move fails after that (the phone refuses to write which server is chosen),
 * the app stays on this server signed out, with the account among those to
 * continue as: never signed in with no token behind it. The server it had
 * chosen stays the chosen one, so what the next start opens is what is on
 * screen now (a refused restart would otherwise leave the other one saved).
 */
export async function switchServer(origin: string): Promise<void> {
  const previous = await readSecure(CHOSEN_SERVER_KEY);
  const parked = await withParkedTokens(async () => {
    const current = activeSessionId();
    if (!current) return false;
    await leave();
    await park(current);
    return true;
  });
  try {
    await rememberServer(origin);
    await writeSecure(CHOSEN_SERVER_KEY, origin);
    await reloadAppAsync("The server changed");
  } catch (error) {
    try {
      await writeSecure(CHOSEN_SERVER_KEY, previous);
    } catch {
      // Refused again: the next start opens the other server, signed out there as here.
    }
    if (parked) await startOver(null);
    throw error;
  }
}
