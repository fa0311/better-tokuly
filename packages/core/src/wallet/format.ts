import { formatMoney } from "../format/money";

/** Yen, which the spending limit counts in. */
export const formatYen = (yen: bigint, language: string): string =>
  formatMoney(yen, "JPY", language);

/** A plain coin count with thousands separators, for running text. `signed`: a gain says so with a "+". */
export function formatCoins(coins: bigint, signed = false): string {
  const negative = coins < 0n;
  const digits = (negative ? -coins : coins).toString();
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `${negative ? "−" : signed && coins > 0n ? "+" : ""}${grouped}`;
}

/**
 * The context a domain attached to a ledger entry (`memo_json`), flattened to
 * text for display. Nested values are skipped; a broken memo is empty.
 */
export function parseMemo(memoJson: string): Record<string, string> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(memoJson || "{}");
  } catch {
    return {};
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return {};
  const memo: Record<string, string> = {};
  for (const [key, value] of Object.entries(parsed)) {
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean")
      memo[key] = String(value);
  }
  return memo;
}

/** A key of the `wallet` namespace with its values. */
export interface WalletLine {
  key: string;
  values: Record<string, string | number | undefined>;
}

/** The hours and minutes left until `until`, rounded up to the minute so it never reads "0 minutes" early. */
export function timeLeft(
  until: number,
  now: number,
  hoursKey: string,
  minutesKey: string,
): WalletLine {
  const left = Math.max(0, Math.ceil((until - now) / 60_000));
  const hours = Math.floor(left / 60);
  const minutes = left % 60;
  return hours > 0
    ? { key: hoursKey, values: { hours, minutes } }
    : { key: minutesKey, values: { minutes } };
}

/** The values of a line that counts coins: the number that picks the plural, and the coins as they are written. */
export const coinValues = (coins: bigint) => ({ count: Number(coins), coins: formatCoins(coins) });

/**
 * What an amount rolling from `from` to `to` reads at `progress` (0 to 1) of its time: fast at first, slower as it
 * arrives, and exactly `to` at the end.
 */
export function coinsRolling(from: bigint, to: bigint, progress: number): bigint {
  if (progress >= 1) return to;
  return from + BigInt(Math.round(Number(to - from) * (1 - (1 - progress) ** 3)));
}
