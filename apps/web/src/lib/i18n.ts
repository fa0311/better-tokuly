import { i18nextPluralLocales } from "@tokuly/i18n/i18next";
import {
  applyDocumentLanguage,
  type Language,
  normalizeLanguage,
  preferredLanguage,
  SUPPORTED_LANGUAGES,
} from "@tokuly/i18n/language";
import {
  loadNamespace as loadShared,
  type Namespace,
  NAMESPACES as SHARED,
} from "@tokuly/i18n/load";
import {
  type BackendModule,
  createInstance,
  type i18n as I18n,
  type ResourceLanguage,
} from "i18next";
import { initReactI18next } from "react-i18next";

import { loadNow } from "./load-module";

export { type Language, normalizeLanguage, SUPPORTED_LANGUAGES } from "@tokuly/i18n/language";

/** Cookie remembering the chosen language, so the server renders in it too. */
export const LANGUAGE_COOKIE = "tokuly_lang";

/**
 * The strings, one chunk per namespace and language: the shared namespaces
 * (`@tokuly/i18n`) and one per file in `src/i18n/<language>/` for the
 * screens only the web app has, named after the file. The browser loads the
 * language it shows, and of it only what the page in front of it uses.
 */
const OWN = import.meta.glob<{ default: Record<string, unknown> }>("../i18n/*/*.ts");

function ownFile(language: string, namespace: string): string {
  return `../i18n/${language}/${namespace}.ts`;
}

async function loadNamespace(language: Language, namespace: string) {
  const own = OWN[ownFile(language, namespace)];
  if (own) return (await own()).default;
  if ((SHARED as readonly string[]).includes(namespace)) {
    return loadShared(language, namespace as Namespace);
  }
  throw new Error(`no strings named "${namespace}"`);
}

/**
 * What every page shows: the app's own words, the error texts, and who may see a thing: most areas
 * say that beside what they list, and a mark whose words come later pushes what is under it.
 */
const ALWAYS = ["common", "errors", "audience"];

/** Namespaces whose strings did not arrive, by language: loaded again once the device is back online. */
const notArrived = new Set<string>();

/**
 * A chunk that does not arrive (the connection dropped right then) is tried
 * again a few times (`done(error, true)`). After the last try i18next leaves
 * the namespace unloaded rather than failed, so the next lookup into it loads
 * it again (`parseMissingKeyHandler`), and so does the device coming back
 * online.
 */
const backend: BackendModule = {
  type: "backend",
  init() {},
  read(language, namespace, done) {
    const name = `${language}|${namespace}`;
    loadNamespace(normalizeLanguage(language), namespace).then(
      (strings) => {
        notArrived.delete(name);
        done(null, strings);
      },
      (error: Error) => {
        notArrived.add(name);
        done(error, true);
      },
    );
  },
};

const serverStrings = new Map<Language, ResourceLanguage>();
const pendingStrings = new Map<Language, Promise<void>>();

const ownNamespacePrefix = "../i18n/en/";
const namespaces = [
  ...SHARED,
  ...Object.keys(OWN)
    .filter((path) => path.startsWith(ownNamespacePrefix))
    .map((path) => path.slice(ownNamespacePrefix.length, -".ts".length)),
];

/** Unchanging resource bundles can be shared across SSR requests. Instances cannot. */
export function loadAllStrings(language: Language = "ja"): Promise<void> {
  if (serverStrings.has(language)) return Promise.resolve();
  const pending =
    pendingStrings.get(language) ??
    (async () => {
      const entries = await Promise.all(
        namespaces.map(async (name) => [name, await loadNamespace(language, name)] as const),
      );
      serverStrings.set(language, Object.fromEntries(entries));
      // Some code outside React uses the server's historical Japanese default instance.
      if (language === "ja") {
        for (const [name, strings] of entries) i18n.addResourceBundle(language, name, strings);
      }
    })().finally(() => pendingStrings.delete(language));
  pendingStrings.set(language, pending);
  return pending;
}

const OPTIONS = {
  fallbackLng: false,
  load: "currentOnly",
  defaultNS: "common",
  interpolation: { escapeValue: false },
  returnNull: false,
  // A text empty on purpose (a word one language does without) is an answer, not a missing key.
  returnEmptyString: true,
} as const;

/** The server's instance for one request (after `loadAllStrings()`). */
export function createI18n(language: Language): I18n {
  const resources = serverStrings.get(language);
  if (!resources) throw new Error("loadAllStrings() has not finished");
  return createServerI18n(language, resources);
}

function createServerI18n(language: Language, resources: ResourceLanguage): I18n {
  const instance = createInstance();
  void instance.use(i18nextPluralLocales).init({
    ...OPTIONS,
    resources: { [language]: resources },
    lng: language,
    initAsync: false,
  });
  return instance;
}

/**
 * The browser's instance. It starts in the language the server rendered
 * (`<html lang>`), so hydration always matches. A component's namespaces
 * load when `useTranslation(namespace)` first asks; a component that is
 * hydrating suspends for them, so it says what the server said
 * (`#/lib/use-translation`). A lookup into a namespace nobody has
 * loaded yet (`t("chat:…")` from another feature, `i18n.t` outside a
 * component) shows nothing, starts loading it, and every `useTranslation`
 * renders again once it is there, with a new `t`: the React Compiler keeps
 * what a component showed until `t` changes, so a `t` that stayed would keep
 * the empty text. Effects therefore never depend on `t` (`lint/`). A
 * namespace whose strings did not arrive shows nothing the same way, and
 * loads again (`backend`).
 */
function createBrowserI18n(language: Language): I18n {
  const instance = createInstance();
  void instance
    .use(backend)
    .use(i18nextPluralLocales)
    .use(initReactI18next)
    .init({
      ...OPTIONS,
      lng: language,
      ns: ALWAYS,
      partialBundledLanguages: true,
      react: { bindI18n: "languageChanged loaded" },
      appendNamespaceToMissingKey: true,
      parseMissingKeyHandler(missing, defaultValue) {
        const separator = missing.indexOf(":");
        const namespace = missing.slice(0, separator);
        // Not `hasLoadedNamespace`: that also counts a namespace whose strings did not arrive.
        if (!instance.hasResourceBundle(instance.language, namespace)) {
          void instance.loadNamespaces(namespace);
          return "";
        }
        return defaultValue ?? missing.slice(separator + 1);
      },
    });
  instance.on("languageChanged", (next) => {
    applyDocumentLanguage(document.documentElement, normalizeLanguage(next));
  });
  window.addEventListener("online", () => {
    for (const name of notArrived) {
      const [missingLanguage = "", namespace = ""] = name.split("|");
      if (missingLanguage === instance.language) void instance.loadNamespaces(namespace);
    }
  });
  return instance;
}

/**
 * The instance code outside React uses (`i18n.t`): the browser's, or on the
 * server one in Japanese, filled by `loadAllStrings()`.
 */
const i18n =
  typeof document === "undefined"
    ? createServerI18n("ja", {})
    : createBrowserI18n(normalizeLanguage(document.documentElement.lang));

/** Runs `task` once the browser has nothing else to do (Safari has no idle callback: a moment later). */
function whenIdle(task: () => void): void {
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(task, { timeout: 2_000 });
  } else setTimeout(task, 1_500);
}

/** The namespaces named like a part of `path` (`/quest/ranking`: `quest`), and those `AREAS` adds. */
function namespacesOfPath(path: string): string[] {
  const parts = path.split("/").filter(Boolean);
  return [...parts, ...parts.flatMap((part) => AREAS[part] ?? [])].filter((name) =>
    namespaces.includes(name),
  );
}

/** A profile shows a part of many areas. */
const PROFILE = [
  "profile",
  "follows",
  "notes",
  "polls",
  "engagement",
  "stories",
  "ask",
  "plans",
  "quest",
  "school",
  "spaces",
  "stamps",
  "shorts",
  "community",
  "footprints",
];

/** The words of an area whose address is not the name of its namespace. */
const AREAS: Record<string, readonly string[]> = {
  lookback: ["history", "stories", "moments", "notes", "plans"],
  // A note with a poll, and a post of another server.
  notes: ["polls", "federation"],
  notifications: ["permissions"],
  friends: ["follows", "circles"],
  "share-in": ["pwa", "chat"],
  // Pages a link from outside opens, which offer the phone app (`OpenInApp`).
  invite: ["pwa"],
  join: ["pwa", "invites"],
  q: ["pwa"],
  // The operator's documents, and the pages that link to them (`LegalLinks`).
  terms: ["legal"],
  privacy: ["legal"],
  rules: ["legal"],
  login: ["legal"],
  signup: ["legal"],
  "reset-password": ["legal"],
  settings: ["legal", "map", "permissions"],
  watch: ["video"],
  c: ["video", "live", "shorts"],
  studio: ["video", "media", "permissions"],
  live: ["media", "permissions"],
  u: PROFILE,
  g: ["community", "plans"],
  communities: ["community", "plans"],
  // What a group does together: its rooms, a watch party, a study room, its plans and polls.
  chat: ["spaces", "video", "school", "plans", "polls"],
  me: PROFILE,
};

let every: Promise<unknown> | undefined;

/** Every namespace of the language shown: the words of any page that can be opened from here. */
export function loadEveryNamespace(): Promise<unknown> {
  every ??= i18n.loadNamespaces(namespaces);
  return every;
}

/** How long a navigation waits for the words before it shows the page without them. */
const WORDS_WAIT_MS = 1_500;

let opened = false;

/**
 * A page arrives with its words (the root route's `beforeLoad`): text that
 * came in after the page showed moved everything under it.
 *
 * The page the visit starts on begins loading the namespaces its address
 * names while its code loads, and the rest follow once the browser is idle
 * (in the signed-in frame with the code of its tabs, `usePreloadWhenIdle`).
 * Every navigation after that waits for them, for at most `WORDS_WAIT_MS`,
 * with the page being left still on screen. A connection that saves data
 * keeps loading a namespace only when a page asks for it.
 */
export function wordsFor(path: string): Promise<unknown> | undefined {
  if (typeof document === "undefined") return undefined;
  const saving = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
  if (!opened) {
    opened = true;
    void i18n.loadNamespaces(namespacesOfPath(path));
    if (!saving) whenIdle(() => void loadEveryNamespace());
    return undefined;
  }
  const words = saving ? i18n.loadNamespaces(namespacesOfPath(path)) : loadEveryNamespace();
  return Promise.race([
    words.catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, WORDS_WAIT_MS)),
  ]);
}

/**
 * The words of the address a page drawn only in the browser opens on (the signed-in layout's
 * `beforeLoad`): nothing hydrates there, so nothing else would wait for them, and a loading
 * state that takes the room of its words would start without any.
 */
export function wordsOfPath(path: string): Promise<unknown> | undefined {
  if (typeof document === "undefined") return undefined;
  return Promise.race([
    i18n.loadNamespaces(namespacesOfPath(path)).catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, WORDS_WAIT_MS)),
  ]);
}

/**
 * The namespaces of some `namespace:key` keys, for `useTranslation(…)` to
 * load before a list of other features' names (the hub, the settings) shows.
 */
export function namespacesOf(keys: readonly string[]): string[] {
  return [...new Set(keys.map((key) => key.slice(0, key.indexOf(":"))))];
}

/** The language this browser asks for, which a page without a chosen one is shown in. */
export const deviceLanguage = (): Language => preferredLanguage(navigator.languages);

/**
 * Shows the app in the language chosen, from now on also where the browser asks for another;
 * `null` chooses none, and it follows the browser again. One the app does not have changes nothing. Returns the language shown.
 */
export function setLanguage(chosen: Language | null): Language {
  if (chosen && !SUPPORTED_LANGUAGES.includes(chosen)) return i18n.language as Language;
  const language = chosen ?? deviceLanguage();
  // Remembered for the next page the server renders; the page itself changes at once.
  void loadNow(() => import("./cookies")).then(
    ({ writeCookie }) =>
      writeCookie({
        name: LANGUAGE_COOKIE,
        value: chosen ?? "",
        path: "/",
        maxAge: chosen ? 31_536_000 : 0,
        sameSite: "lax",
      }),
    () => {},
  );
  void i18n.changeLanguage(language);
  return language;
}

export default i18n;
