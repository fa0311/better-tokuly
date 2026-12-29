import { type Language, SUPPORTED_LANGUAGES } from "@tokuly/i18n/language";
import { useSyncExternalStore } from "react";
import { appLanguage } from "#/platform/app-language";
import i18n, { chosenLanguage, deviceLanguage, keepLanguage } from "./i18n";

/** Told of every choice, also one that leaves the language shown as it is. */
const watchers = new Set<() => void>();
const followers = new Set<(language: Language) => void>();

function watchChoice(changed: () => void): () => void {
  watchers.add(changed);
  return () => void watchers.delete(changed);
}

const tell = () => {
  for (const changed of watchers) changed();
};

/** The language chosen for the app; `null` while it follows the device's. */
export const useChosenLanguage = (): Language | null =>
  useSyncExternalStore(watchChoice, chosenLanguage);

/**
 * Shows the app in the language chosen, from now on also where the device has another; `null` chooses
 * none, and it follows the device again. One the app does not have changes nothing. Returns the language shown.
 */
export async function setAppLanguage(chosen: Language | null): Promise<Language> {
  if (chosen && !SUPPORTED_LANGUAGES.includes(chosen)) return i18n.language as Language;
  const language = chosen ?? deviceLanguage();
  await i18n.changeLanguage(language);
  await keepLanguage(chosen);
  tell();
  return language;
}

/** Calls `followed` with the new language when it was changed outside the app, in the platform's settings. */
export function onLanguageFollowed(followed: (language: Language) => void): () => void {
  followers.add(followed);
  return () => void followers.delete(followed);
}

appLanguage?.watch(() => {
  tell();
  const language = chosenLanguage() ?? deviceLanguage();
  if (language === i18n.language) return;
  void i18n.changeLanguage(language).then(() => {
    for (const followed of followers) followed(language);
  });
});
