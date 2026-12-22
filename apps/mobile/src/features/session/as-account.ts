import { type Account, currentAccount, isActive } from "./account";

/**
 * One write as the account signed in now (`send` is called at once, before
 * any await, so `api()` in it is that account's). Its answer — or its
 * refusal — belongs to that account: once another one took over it is
 * `undefined`, so nothing of it is shown under the next account (README,
 * "Accounts"). `send` may use the account's own captured API object.
 *
 * A write that may run later than the tap (a mutation that waits for the network or is sent
 * again, a question answered) names its `owner`, captured before: it is not sent once another
 * account took over, instead of being sent as that one.
 */
export async function asAccount<T>(
  send: (account: Account) => Promise<T>,
  owner?: Account | null,
): Promise<T | undefined> {
  const account = owner === undefined ? currentAccount() : owner;
  if (!account || (owner && !isActive(owner))) return undefined;
  try {
    const answer = await send(account);
    return isActive(account) ? answer : undefined;
  } catch (error) {
    if (isActive(account)) throw error;
    return undefined;
  }
}
