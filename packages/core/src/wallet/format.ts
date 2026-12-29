import { formatterLocale } from "@tokuly/i18n/language";

/** Digits after the decimal point of a currency's major unit (JPY 0, USD 2). */
function fractionDigits(currency: string): number {
  try {
    return (
      new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions()
        .maximumFractionDigits ?? 2
    );
  } catch {
    return 2;
  }
}

/** Money given in the minor unit of an ISO 4217 currency: 1000 JPY → "¥1,000", 499 USD → "$4.99". */
export function formatMoney(minor: bigint, currency: string, language: string): string {
  const digits = fractionDigits(currency);
  const amount = Number(minor) / 10 ** digits;
  try {
    return new Intl.NumberFormat(formatterLocale(language, Intl.NumberFormat), {
      style: "currency",
      currency,
    }).format(amount);
  } catch {
    // Not a currency code `Intl` knows how to write.
    return `${amount.toLocaleString(language, { minimumFractionDigits: digits, maximumFractionDigits: digits })} ${currency}`;
  }
}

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
