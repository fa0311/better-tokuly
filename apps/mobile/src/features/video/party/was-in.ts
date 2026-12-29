import { currentAccount } from "#/features/session/account";

/**
 * The parties the account in use was in since the app started: their pages say so once they are over.
 * The server tells a link's holder only that a party ended.
 */
const seats = new Set<string>();

const keyOf = (code: string) => `${currentAccount()?.sessionId ?? ""}:${code}`;

export const rememberIn = (code: string): void => {
  seats.add(keyOf(code));
};

export const wasIn = (code: string): boolean => seats.has(keyOf(code));
