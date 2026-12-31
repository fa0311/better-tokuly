import { deleteStores, heldStore, heldStores } from "@tokuly/secret-talk/idb";
import { useSessionStore } from "#/stores/session";
import { authClient } from "./api";
import { owedSignOut } from "./owed-sign-out";

/**
 * Deletes every secret-talk store of a session that is over: of a sign-out whose deletion was cut off,
 * of an account taken off this browser, or of a session that ended while no page was open. `stores/kept`
 * runs it when a start finds nobody signed in and when an account enters.
 *
 * Which sessions this browser has is in a cookie no page reads, so the server says it; it is asked only
 * where there is a store of another account than the one signed in. An account set aside keeps its store.
 */
export async function sweepSecretStores(): Promise<void> {
  const { state } = useSessionStore.getState();
  const own = state.status === "signedIn" ? state : undefined;
  const stores = await heldStores();
  const others = stores.filter(({ userId }) => userId !== own?.me.user?.id);
  const alive = own ? [{ userId: own.me.user?.id, sessionId: own.sessionId }] : [];
  let over = stores.filter((store) => !others.includes(store));
  // While a sign-out is owed, the server still counts its session: the next start asks.
  if (others.length > 0 && !owedSignOut.read()) {
    const { accounts } = await authClient().listDeviceAccounts({});
    alive.push(...accounts.map(({ user, sessionId }) => ({ userId: user?.id, sessionId })));
    over = stores;
  }
  over = over.filter(
    ({ userId, session }) =>
      !alive.some(
        (account) => account.userId === userId && (!session || session === account.sessionId),
      ),
  );
  await Promise.all(
    over.map(({ userId, session }) =>
      alone(userId, async () => {
        // Signed in again meanwhile: the store is the new session's.
        const now = await heldStore(userId);
        if (now && now.session === session) await deleteStores(userId);
      }),
    ),
  );
}

/** Not while a page of the account works with its store (`features/chat/secret/runtime.ts`). */
const alone = (userId: string, work: () => Promise<void>): Promise<void> =>
  navigator.locks ? navigator.locks.request(`tokuly-secret-${userId}`, work) : work();
