// @vitest-environment jsdom
import { createInstance } from "i18next";
import { act, memo } from "react";
import { createRoot } from "react-dom/client";
import { I18nextProvider, initReactI18next } from "react-i18next";
import { afterEach, expect, it, vi } from "vitest";
import { lateWords } from "./late-words";
import { useTranslation } from "./use-translation";

/** As the browser's instance (`lib/i18n.ts`): words of a namespace come when `arrive` is called for it. */
async function late() {
  const arriving = new Map<string, () => void>();
  const instance = createInstance();
  const words = lateWords();
  await instance
    .use(words.module)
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
      ...words.options,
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

it("is not drawn again as words arrive that it never looked for, however many", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const { instance, arrive } = await late();
  let drawn = 0;
  function Known() {
    const { t } = useTranslation("known" as never);
    drawn += 1;
    return t("said" as never) as string;
  }
  /** Looks into an area that is not there, twice at a time. */
  function Late() {
    const { t } = useTranslation("known" as never);
    return (t("sought:said" as never) as string) + (t("sought:age.now" as never) as string);
  }
  const place = document.createElement("div");
  const root = createRoot(place);
  const show = (late: boolean) =>
    act(() =>
      root.render(
        <I18nextProvider i18n={instance}>
          <Known />
          {late && <Late />}
        </I18nextProvider>,
      ),
    );
  show(false);
  const others = ["one", "two", "three"];
  const loaded = instance.loadNamespaces(others);
  await act(async () => {
    others.forEach(arrive);
    await loaded;
  });
  expect(drawn).toBe(1);

  const load = vi.spyOn(instance, "loadNamespaces");
  show(true);
  expect(load).toHaveBeenCalledTimes(1);
  await act(async () => {
    arrive("sought");
    await load.mock.results[0]?.value;
  });
  expect(place.textContent).toBe("known (en)sought (en)now (en)");
  act(() => root.unmount());
});

it("draws a component whose own area arrives while others are still on their way", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const { instance, arrive } = await late();
  function Own() {
    const { t, i18n } = useTranslation("own" as never);
    return i18n.exists("own:said") ? (t("said" as never) as string) : "…";
  }
  const place = document.createElement("div");
  const root = createRoot(place);
  // All of them are asked for together, as in the background of a visit.
  void instance.loadNamespaces(["own", "slow"]);
  act(() =>
    root.render(
      <I18nextProvider i18n={instance}>
        <Own />
      </I18nextProvider>,
    ),
  );
  expect(place.textContent).toBe("…");
  await act(async () => arrive("own"));
  expect(place.textContent).toBe("own (en)");
  act(() => root.unmount());
});
