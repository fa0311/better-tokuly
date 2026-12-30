import { createInstance } from "i18next";
import { expect, it } from "vitest";
import { lateWords } from "./late-words";

/** An instance whose areas come when `arrive` is called for them, and how often it asked to be drawn again. */
async function late() {
  const reads = new Map<string, (error: Error | null, words: object | boolean) => void>();
  const instance = createInstance();
  const words = lateWords();
  await instance
    .use(words.module)
    .use({
      type: "backend",
      init() {},
      read(
        language: string,
        namespace: string,
        done: (error: Error | null, words: object | boolean) => void,
      ) {
        if (namespace === "known") done(null, { said: "known" });
        else reads.set(`${language}|${namespace}`, done);
      },
    } as never)
    .init({ ...words.options, lng: "en", ns: ["known"], fallbackLng: false, maxRetries: 0 });
  let draws = 0;
  const [, came = ""] = (words.options.react?.bindI18n || "").split(" ");
  instance.on(came, () => {
    draws += 1;
  });
  const settle = async (name: string, error: Error | null = null) => {
    reads.get(name)?.(error, error ? true : { said: name });
    await Promise.resolve();
  };
  return { instance, settle, draws: () => draws };
}

it("says so once for an area looked for in vain, also while others are on their way", async () => {
  const { instance, settle, draws } = await late();
  void instance.loadNamespaces(["one", "two", "sought"]);
  expect(instance.t("sought:said" as never)).toBe("");
  expect(instance.t("sought:other" as never)).toBe("");
  await settle("en|one");
  expect(draws()).toBe(0);
  await settle("en|sought");
  expect(draws()).toBe(1);
  expect(instance.t("sought:said" as never)).toBe("en|sought");
});

it("asks again for an area that did not come", async () => {
  const { instance, settle, draws } = await late();
  expect(instance.t("sought:said" as never)).toBe("");
  await settle("en|sought", new Error("the connection broke"));
  expect(draws()).toBe(1);
  expect(instance.t("sought:said" as never)).toBe("");
  await settle("en|sought");
  expect(draws()).toBe(2);
  expect(instance.t("sought:said" as never)).toBe("en|sought");
});

it("leaves a change of language to that change", async () => {
  const { instance, settle, draws } = await late();
  void instance.loadNamespaces("one");
  await settle("en|one");
  const changed = instance.changeLanguage("ja");
  await settle("ja|one");
  await changed;
  expect(draws()).toBe(0);
  expect(instance.t("one:said" as never)).toBe("ja|one");
});
