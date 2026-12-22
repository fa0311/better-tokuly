import { asOwner, type Ownership } from "@tokuly/core/query";
import { type Account, currentAccount, isActive } from "./account";
import { useSessionStore } from "./store";

/** What belongs to `account`: sent, and told, only while it is the one in use. */
function ownedBy(account: Account): Ownership {
  const active = () => isActive(account);
  return { maySend: active, mayHear: active };
}

/**
 * One write as the account signed in now (`send` is called at once, before
 * any await, so `api()` in it is that account's). Its answer — or its
 * refusal — belongs to that account: once another one took over it is
 * `undefined`, so nothing of it is shown under the next account (README,
 * "Accounts"). `send` may use the account's own captured API object.
 *
 * A mutation is bound to the account that tapped by the query client
 * (`ownerOf`), so inside a `mutationFn` this names that account. A write
 * outside of one that runs later than the tap (a question was answered, a file
 * went up) names its `owner`, captured before: it is not sent once another
 * account took over, instead of being sent as that one.
 */
export async function asAccount<T>(
  send: (account: Account) => Promise<T>,
  owner?: Account | null,
): Promise<T | undefined> {
  const account = owner === undefined ? currentAccount() : owner;
  return account ? asOwner(ownedBy(account), () => send(account)) : undefined;
}

/**
 * Whose a write is that starts now, for the query client made in `generation` of the session
 * (`./store`): every account has a client of its own, so what a screen of an account that left
 * still asks for (a question answered late) is nobody's, and is not sent.
 */
export function ownerOf(generation: number): Ownership {
  const now = useSessionStore.getState();
  if (now.generation !== generation) return { maySend: () => false, mayHear: () => false };
  const account = currentAccount();
  if (account) return ownedBy(account);
  // Nobody is signed in: continuing with an account of this phone is asked for from here.
  return {
    maySend: () => {
      const { state, generation: current } = useSessionStore.getState();
      return state.status === "signedOut" && current === generation;
    },
    mayHear: () => true,
  };
}
