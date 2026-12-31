import { formatterLocale } from "@tokuly/i18n/language";

const formats = new Map<string, Intl.NumberFormat>();

function formatOf(language: string, options: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `${language} ${JSON.stringify(options)}`;
  let format = formats.get(key);
  if (!format) {
    format = new Intl.NumberFormat(formatterLocale(language, Intl.NumberFormat), options);
    formats.set(key, format);
  }
  return format;
}

/** Hermes' `Intl.NumberFormat` throws at a BigInt, which the API's 64-bit counts are. */
function write(format: Intl.NumberFormat, value: number | bigint): string {
  // An empty sum of the server is -0, which would be written with its sign.
  const number = Number(value);
  return format.format(number === 0 ? 0 : number);
}

/**
 * 12345 → "12,345", with up to three decimals or as many as `decimals` allows; `padded` writes all of
 * those, so that "8.0" stands beside "8.5".
 */
export function formatNumber(
  language: string,
  value: number | bigint,
  { decimals, padded = false }: { decimals?: number; padded?: boolean } = {},
): string {
  return write(
    formatOf(language, {
      minimumFractionDigits: padded ? decimals : undefined,
      maximumFractionDigits: decimals,
    }),
    value,
  );
}

/** 1234 → "1,234"; from ten thousand on "1.2万" (ja) / "12K" (en): counts in cards and on axes stay short. */
export function compactNumber(language: string, value: number | bigint): string {
  if (value < 10_000) return formatNumber(language, value);
  return write(formatOf(language, { notation: "compact", maximumFractionDigits: 1 }), value);
}
