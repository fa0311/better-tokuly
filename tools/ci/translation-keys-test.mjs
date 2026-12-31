#!/usr/bin/env node
// Tests of `translation-keys.mjs`: which keys it reports and which it lets pass.
import { deepEqual } from "node:assert/strict";
import { test } from "node:test";
import { missingKeys } from "./translation-keys.mjs";

const CATALOGUES = {
  common: { actions: { retry: "もう一度" }, state: { gone: "ないよ" } },
  map: {
    world: "せかい",
    friend: { stale: "むかし" },
    seen_one: "ひとり",
    seen_other: "{{count}}人",
    tips: ["a", "b"],
  },
  history: { kind: { note: "ノート", plan: "予定" } },
};

/** The keys reported of one source. */
const reported = (text) =>
  missingKeys([{ name: "screen.tsx", text }], CATALOGUES).map((line) => line.split(" ")[1]);

test("a key is looked for in the namespace its t reads", () => {
  deepEqual(
    reported(`function Screen() {
      const { t } = useTranslation("map");
      const { t: tc } = useTranslation();
      return [t("world"), t("actions.retry"), t("friend.gone"), tc("actions.retry"), tc("world"),
        t("seen", { count: 1 }), t("tips", { returnObjects: true }), t("common:state.gone"), t("common:gone")];
    }`),
    ["actions.retry", "friend.gone", "world", "common:gone"],
  );
});

test("one file's functions each read their own", () => {
  deepEqual(
    reported(`
      const NS = "map";
      function One() { const { t } = useTranslation(NS); return t("actions.retry"); }
      function Two() { const { t } = useTranslation(["common", "map"]); return [t("actions.retry"), t("world")]; }`),
    ["actions.retry", "world"],
  );
});

test("outside a component: the instance, a t of one's own, a t with its type", () => {
  deepEqual(
    reported(`
      const t = (key: string, options?: object) => i18n.t(key, { ns: "map", ...options });
      const fixed = () => { const t = i18n.getFixedT(null, "history"); return t("kind.note") + t("world"); };
      function named(t: TFunction<"map">) { return t("kind.note"); }
      export const all = [t("world"), t("friend.failed"), i18n.t("world"), i18n.t("world", { ns: "map" })];`),
    ["world", "kind.note", "friend.failed", "world"],
  );
});

test("options with several namespaces, and with one from elsewhere", () => {
  deepEqual(
    reported(`
      const ns = { ns: ["map", "history"] } as const;
      export const all = [i18n.t("kind.note", ns), i18n.t("world", { ...ns, a: 1 }), i18n.t("actions.retry", ns),
        i18n.t("kind.note", { ns: ELSEWHERE }), i18n.t("nowhere", { ns: ELSEWHERE })];`),
    ["actions.retry", "nowhere"],
  );
});

test("a t that is handed over may read any namespace", () => {
  deepEqual(reported(`const label = (t: (key: string) => string) => t("world") + t("wrld");`), [
    "wrld",
  ]);
});

test("a key put together of parts needs one text that fits; each of two possible ones is asked", () => {
  deepEqual(
    reported(`function Screen({ kind, old }) {
      const { t } = useTranslation("history");
      return [t(\`kind.\${kind}\`), t(\`sort.\${kind}\`), t(old ? "kind.note" : "kind.nte"), t(kind)];
    }`),
    ["sort.…", "kind.nte"],
  );
});

test("a default text, or another key to fall back on, is an answer", () => {
  deepEqual(
    reported(`function Screen() {
      const { t } = useTranslation("map");
      return [t("later", { defaultValue: "そのうち" }), t(["friend.new", "world"]), t(["friend.new", "wrld"])];
    }`),
    ["friend.new", "wrld"],
  );
});

test("a table of names read elsewhere", () => {
  deepEqual(
    reported(
      `export const HUB = [{ label: "common:state.gone" }, { label: "common:hub.lost" }, { at: "https://a.b" }];`,
    ),
    ["common:hub.lost"],
  );
});

test("a text its English has for a count alone needs one", () => {
  const words = { note: { stats: { likes: "いいね", views: "表示" }, all: "ぜんぶ" } };
  const english = {
    note: {
      stats: { likes_one: "like", likes_other: "likes", views_one: "view", views_other: "views" },
      all: "All",
    },
  };
  const text = `function Screen({ key, count, rest }) {
    const { t } = useTranslation("note");
    return [t("stats.likes"), t(\`stats.\${key}\`), t("stats.views", { name: 1 }), t(\`\${key}.likes\`, { count }),
      t("stats.likes", { count: 2 }), t("stats.likes", rest), t("all")];
  }`;
  const found = missingKeys([{ name: "a.tsx", text }], words, english);
  deepEqual(
    found.map((line) => line.replace(/^a\.tsx:\d+ /, "").replace(/ \(.*$/, "")),
    ["stats.likes", "stats.…", "stats.views"],
  );
});
