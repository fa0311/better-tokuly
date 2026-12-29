import { type Language, matchLanguage, SUPPORTED_LANGUAGES } from "@tokuly/i18n/language";
import { readSecureNow, writeSecure } from "#/platform/secure-storage";
import i18n, { deviceLanguage, LANGUAGE_KEY } from "./i18n";

/** The language chosen in the app; `null` while it follows the device's. */
export const chosenLanguage = (): Language | null =>
  matchLanguage(readSecureNow(LANGUAGE_KEY)) ?? null;

/**
 * Shows the app in the language chosen, from now on also where the device has another; `null` chooses
 * none, and it follows the device again. One the app does not have changes nothing. Returns the language shown.
 */
export async function setAppLanguage(chosen: Language | null): Promise<Language> {
  if (chosen && !SUPPORTED_LANGUAGES.includes(chosen)) return i18n.language as Language;
  const language = chosen ?? deviceLanguage();
  await i18n.changeLanguage(language);
  await writeSecure(LANGUAGE_KEY, chosen);
  return language;
}
