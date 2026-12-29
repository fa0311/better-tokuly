// @vitest-environment jsdom
import { createInstance } from "i18next";
import { act, memo } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider, initReactI18next } from "react-i18next";
import { afterEach, expect, it, vi } from "vitest";
import { useTranslation } from "./use-translation";

/** As the browser's instance (`lib/i18n.ts`): words of a namespace come when `arrive` is called for it. */
async function late() {
  const arriving = new Map<string, () => void>();
  const instance = createInstance();
  await instance
    .use({
      type: "backend",
      init() {},
      read(language: string, namespace: string, done: (error: null, words: object) => void) {
        const words = { said: `${namespace} (${language})`, age: { now: `now (${language})` } };
        if (namespace === "known") done(null, words);
        else arriving.set(namespace, () => done(null, words));
      },
    } as never)
    .use(initReactI18next)
    .init({
      lng: "en",
      ns: ["known"],
      fallbackLng: false,
      react: { bindI18n: "languageChanged loaded" },
      appendNamespaceToMissingKey: true,
      parseMissingKeyHandler: () => "",
    });
  return { instance, arrive: (namespace: string) => arriving.get(namespace)?.() };
}

afterEach(() => vi.unstubAllGlobals());

/** Keeps what it drew while it is given the same, as the React Compiler does with what a helper made. */
const Kept = memo(function Kept({ i18n }: { i18n: ReturnType<typeof useTranslation>["i18n"] }) {
  return i18n.t("other:said" as never) as string;
});

function Line() {
  const { i18n } = useTranslation("known" as never);
  return <Kept i18n={i18n} />;
}

it("hands out another `i18n` as words of any area arrive, and as the language changes", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const { instance, arrive } = await late();
  const place = document.createElement("div");
  const root = createRoot(place);
  act(() =>
    root.render(
      <I18nextProvider i18n={instance}>
        <Line />
      </I18nextProvider>,
    ),
  );
  expect(place.textContent).toBe("");

  const loaded = instance.loadNamespaces("other");
  await act(async () => {
    arrive("other");
    await loaded;
  });
  expect(place.textContent).toBe("other (en)");

  const changed = instance.changeLanguage("ja");
  await act(async () => {
    arrive("other");
    await changed;
  });
  expect(place.textContent).toBe("other (ja)");
  act(() => root.unmount());
});

it("keeps its `i18n` while nothing arrived", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const { instance } = await late();
  const seen = new Set<unknown>();
  function Watch({ times }: { times: number }) {
    const { i18n } = useTranslation("known" as never);
    seen.add(i18n);
    return times;
  }
  const root = createRoot(document.createElement("div"));
  for (const times of [1, 2, 3])
    act(() =>
      root.render(
        <I18nextProvider i18n={instance}>
          <Watch times={times} />
        </I18nextProvider>,
      ),
    );
  expect(seen.size).toBe(1);
  act(() => root.unmount());
});
