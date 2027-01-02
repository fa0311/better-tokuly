import { i18nextPluralLocales } from "@tokuly/i18n/i18next";
import { type Language, matchLanguage, preferredLanguage } from "@tokuly/i18n/language";
import { resources } from "@tokuly/i18n/native";
import { getLocales } from "expo-localization";
import { createInstance } from "i18next";
import { initReactI18next } from "react-i18next";
import { appLanguage } from "#/platform/app-language";
import { readSecureNow, writeSecure } from "#/platform/secure-storage";

/**
 * The app's i18next instance: the shared namespaces of `@tokuly/i18n`
 * (session, map, friends, profile, the mobile screens…), Japanese first, in
 * the language chosen in the account settings, else the device's.
 */
export const LANGUAGE_KEY = "tokuly.language";

/** The language of the device, among those the app has. */
export const deviceLanguage = (): Language =>
  preferredLanguage(appLanguage?.device() ?? getLocales().map(({ languageTag }) => languageTag));

/** What the app kept itself. Read while the app loads: a storage that cannot be read has kept none. */
function keptLanguage(): string | null {
  try {
    return readSecureNow(LANGUAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * The language chosen for the app; `null` while it follows the device's. Where the platform remembers
 * it, that is the one place: its own settings change it too.
 */
export const chosenLanguage = (): Language | null =>
  matchLanguage(appLanguage?.remembered ? appLanguage.chosen() : keptLanguage()) ?? null;

export async function keepLanguage(chosen: Language | null): Promise<void> {
  appLanguage?.choose(chosen);
  if (!appLanguage?.remembered) await writeSecure(LANGUAGE_KEY, chosen);
}

// What the app remembered itself: the platform is told at each start, or takes it over for good.
const kept = appLanguage && matchLanguage(keptLanguage());
if (kept) {
  appLanguage?.choose(kept);
  if (appLanguage?.remembered) void writeSecure(LANGUAGE_KEY, null);
}

const i18n = createInstance();
const language = chosenLanguage() ?? deviceLanguage();
void i18n
  .use(i18nextPluralLocales)
  .use(initReactI18next)
  .init({
    resources,
    lng: language,
    fallbackLng: false,
    load: "currentOnly",
    defaultNS: "common",
    interpolation: { escapeValue: false },
    returnNull: false,
    // A text empty on purpose (a word one language does without) is an answer, not a missing key.
    returnEmptyString: true,
    initAsync: false,
  });

export default i18n;
