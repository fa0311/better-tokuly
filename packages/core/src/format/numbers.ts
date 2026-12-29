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

/** 12345 → "12,345", with up to three decimals or as many as `decimals` allows. */
export function formatNumber(
  language: string,
  value: number | bigint,
  { decimals }: { decimals?: number } = {},
): string {
  return formatOf(language, { maximumFractionDigits: decimals }).format(value);
}

/** 1234 → "1,234"; from ten thousand on "1.2万" (ja) / "12K" (en): counts in cards and on axes stay short. */
export function compactNumber(language: string, value: number | bigint): string {
  if (value < 10_000) return formatNumber(language, value);
  return formatOf(language, { notation: "compact", maximumFractionDigits: 1 }).format(value);
}
