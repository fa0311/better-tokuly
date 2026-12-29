import { formatterLocale } from "@tokuly/i18n/language";
import { formatNumber } from "./numbers";

/** How many decimals a currency is written with (0 for yen, 2 for dollars). */
export function minorDigits(currency: string): number {
  try {
    return (
      new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions()
        .maximumFractionDigits ?? 2
    );
  } catch {
    return 2;
  }
}

/**
 * Money given in the minor unit of an ISO 4217 currency: 1000 JPY → "¥1,000", 499 USD → "$4.99".
 * `receipt` writes it the way a receipt among friends is: "1,000円" in Japanese, and the short sign
 * of the currency ("$" for "US$") in every language.
 */
export function formatMoney(
  minor: bigint,
  currency: string,
  language: string,
  { receipt = false }: { receipt?: boolean } = {},
): string {
  const digits = minorDigits(currency);
  const amount = Number(minor) / 10 ** digits;
  if (receipt && currency === "JPY" && language.startsWith("ja"))
    return `${formatNumber(language, amount)}円`;
  const locale = formatterLocale(language, Intl.NumberFormat);
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      currencyDisplay: receipt ? "narrowSymbol" : "symbol",
    }).format(amount);
  } catch {
    // Not a currency code `Intl` knows how to write.
    const number = new Intl.NumberFormat(locale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    });
    return `${number.format(amount)} ${currency}`;
  }
}
