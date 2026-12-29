import { type UnicodeTable, UnicodeTables, unicodeTable } from "@tokuly/core/emoji";
import { type Language, normalizeLanguage } from "@tokuly/i18n";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";

/**
 * Every Unicode emoji in the shown language (emojibase-data, CLDR), read
 * the first time a picker wants it rather than at start-up.
 */
function loadData(language: Language) {
  const github = import("emojibase-data/en/shortcodes/github.json");
  return Promise.all(
    language === "ja"
      ? [import("emojibase-data/ja/data.json"), import("emojibase-data/ja/messages.json"), github]
      : [import("emojibase-data/en/data.json"), import("emojibase-data/en/messages.json"), github],
  ).then(([emojis, messages, shortcodes]) =>
    unicodeTable(emojis.default, messages.default, shortcodes.default),
  );
}

const tables = new UnicodeTables(loadData);

/** The Unicode emoji in the shown language; `undefined` for the instant it takes to read them. */
export function useUnicodeTable(enabled = true): UnicodeTable | undefined {
  const { i18n } = useTranslation();
  const language = normalizeLanguage(i18n.language);
  // Held in state, not read on render: a render must see the table arrive.
  const [loaded, setLoaded] = useState(() => tables.held(language));
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    tables.get(language).then(
      (table) => {
        if (live) setLoaded(table);
      },
      // It did not come: until somebody asks again there are the custom ones.
      () => {},
    );
    return () => {
      live = false;
    };
  }, [enabled, language]);
  return enabled ? loaded : undefined;
}
