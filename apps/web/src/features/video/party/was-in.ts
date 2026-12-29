/**
 * The parties somebody was in, as far as this tab knows: their pages say so once they are over, also
 * after a reload. The server tells a link's holder only that a party ended.
 */

/** Who: the account, or a guest of this tab. */
const keyOf = (code: string, userId = "guest") => `tokuly.party.in.${userId}.${code}`;

export function rememberIn(code: string, userId?: string): void {
  try {
    window.sessionStorage.setItem(keyOf(code, userId), "1");
  } catch {
    // Private mode: the page then says only that the party is over.
  }
}

export function wasIn(code: string, userId?: string): boolean {
  try {
    return window.sessionStorage.getItem(keyOf(code, userId)) !== null;
  } catch {
    return false;
  }
}
