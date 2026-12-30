import type { i18n as I18n, InitOptions, ThirdPartyModule } from "i18next";

/** What the instance says once words came (or failed to) that somebody had looked for in vain. */
const CAME = "wordsCame";

/**
 * For an instance whose words load per area: a lookup into an area nobody has loaded yet shows nothing and loads it,
 * and whatever is on screen is drawn again once that is over, with another `t`; the same for a component whose own area
 * was not there (`useTranslation`).
 *
 * Not at i18next's own `loaded`, which it says for every area that arrives: a visit loads all of them in the background,
 * some fifty, and each drew the whole page again although nobody had looked into it.
 */
export function lateWords(): { module: ThirdPartyModule; options: InitOptions } {
  let i18n: I18n;
  /** `language|namespace`: one load of an area, however many texts of a page are looked for in it. */
  const asked = new Set<string>();
  const over = (language: string, namespace: string) => {
    const missed = asked.delete(`${language}|${namespace}`);
    // A language that is being changed to is drawn once, when all of it is there.
    if (language !== i18n.language) return;
    if (!missed && !i18n.reportNamespaces?.getUsedNamespaces().includes(namespace)) return;
    // Said while i18next still notes that it is over.
    queueMicrotask(() => i18n.emit(CAME));
  };
  return {
    module: {
      type: "3rdParty",
      init(instance) {
        i18n = instance;
        // Of each area by itself: `loadNamespaces` ends with the last of all that were ever asked for.
        i18n.store.on("added", over);
        i18n.on("failedLoading", over);
      },
    },
    options: {
      react: { bindI18n: `languageChanged ${CAME}` },
      appendNamespaceToMissingKey: true,
      parseMissingKeyHandler(missing, defaultValue) {
        const separator = missing.indexOf(":");
        const namespace = missing.slice(0, separator);
        // Not `hasLoadedNamespace`: that also counts a namespace whose strings did not arrive.
        if (i18n.hasResourceBundle(i18n.language, namespace))
          return defaultValue ?? missing.slice(separator + 1);
        const name = `${i18n.language}|${namespace}`;
        if (!asked.has(name)) {
          asked.add(name);
          void i18n.loadNamespaces(namespace);
        }
        return "";
      },
    },
  };
}
