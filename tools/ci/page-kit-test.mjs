#!/usr/bin/env node
// Tests of `page-kit.mjs`: what it reports and what it lets pass.
import { deepEqual } from "node:assert/strict";
import { test } from "node:test";
import { byHandIn } from "./page-kit.mjs";

/** The parts reported of one piece of a page of the web or of the app. */
const reported = (jsx, client = "web") =>
  byHandIn([
    { name: `apps/${client}/src/features/x/x.tsx`, text: `const X = () => (\n${jsx}\n);` },
  ]).map((line) => line.split("`")[1]);

test("a row: a padded line whose words take the room that is left", () => {
  deepEqual(
    reported(`<li className="flex items-center gap-3 px-3 py-2">
      <Icon /><div className="min-w-0 flex-1"><p>{name}</p></div>
    </li>`),
    ["Row"],
  );
  deepEqual(
    reported(
      `<Pressable className={\`flex-row items-center gap-3 p-4 \${on ? "bg-brand-soft" : ""}\`}>
        <View className="flex-1"><Text>{name}</Text></View>
      </Pressable>`,
      "mobile",
    ),
    ["Row"],
  );
});

test("a line that is no row: a field with its button, a line without padding", () => {
  deepEqual(
    reported(
      `<div className="flex items-center gap-2 p-2"><input className="flex-1" /><Send /></div>`,
    ),
    [],
  );
  deepEqual(
    reported(`<div className="flex items-center gap-2"><p className="flex-1"><b>{a}</b></p></div>`),
    [],
  );
});

test("a heading, by its element or by what it is announced as", () => {
  deepEqual(reported(`<h2 className="text-lg">{title}</h2>`), ["Heading"]);
  deepEqual(reported("<h1>{title}</h1>"), []);
  deepEqual(reported(`<Text accessibilityRole="header">{title}</Text>`, "mobile"), ["Heading"]);
  deepEqual(reported(`<Text className="text-lg font-black text-ink">{t("a.b")}</Text>`, "mobile"), [
    "Heading",
  ]);
  // A number or a name as large as that is none.
  deepEqual(reported(`<Text className="text-lg font-black text-ink">{count}</Text>`, "mobile"), []);
});

test("a notice, and what only has its colour", () => {
  deepEqual(reported(`<p className="rounded-2xl bg-danger/10 px-4 py-3">{text}</p>`), ["Notice"]);
  deepEqual(reported(`<button className="rounded-2xl bg-danger/10 px-4 py-3">{text}</button>`), []);
  deepEqual(reported(`<div className="sticker rounded-card bg-sun p-4">{text}</div>`), []);
});

test("a number with its caption, over or under it", () => {
  deepEqual(
    reported(`<div className="min-w-0">
      <div className="text-2xl font-black">{value}</div>
      <div className="text-xs font-bold">{label}</div>
    </div>`),
    ["StatTile"],
  );
  deepEqual(
    reported(`<div className="flex flex-col-reverse">
      <dt className="text-xs">{t("a.b")}</dt>
      <dd className="text-lg font-black tabular-nums">{season.rank}</dd>
      <dd className="text-[11px]">{hint}</dd>
    </div>`),
    ["StatTile", "Fact"],
  );
  deepEqual(
    reported(
      `<View className="flex-1">
        <Text className="text-xl font-black">{studyTime(total, language)}</Text>
        <Text className="text-xs">{label}</Text>
      </View>`,
      "mobile",
    ),
    ["StatTile"],
  );
});

test("no number tile: a name, words, a label beside its value, a number over its chart", () => {
  const box = (large, classes = "", more = "") =>
    reported(`<div className="${classes}">
      <p className="text-lg font-black">${large}</p><p className="text-sm">{note}</p>${more}
    </div>`);
  deepEqual(box("{list.name}"), []);
  deepEqual(box(`{t("ended")}`), []);
  deepEqual(box(`{open ? t("inside", { count: room.insideCount }) : t("nobody")}`), []);
  deepEqual(box("{value}", "flex items-baseline justify-between"), []);
  deepEqual(box("{value}", "", "<Chart />"), []);
});

test("a progress bar", () => {
  deepEqual(reported(`<div role="progressbar" />`), ["ProgressBar"]);
  deepEqual(reported(`<View accessibilityRole="progressbar" />`, "mobile"), ["ProgressBar"]);
});

test("a label with its value", () => {
  deepEqual(reported(`<dl><div><dt>{label}</dt><dd>{value}</dd></div></dl>`), ["Fact"]);
});

test("a chip of the app, and words over a picture", () => {
  const chip = (paper) =>
    `<Text className="rounded-full px-2 py-0.5 text-xs ${paper}">{word}</Text>`;
  deepEqual(reported(chip("bg-lime"), "mobile"), ["Chip"]);
  deepEqual(reported(chip("bg-black/60 text-white"), "mobile"), []);
  // The web's `Chip` takes its colours as classes.
  deepEqual(reported(chip("bg-lime")), []);
});

test("what says that it is something else", () => {
  deepEqual(
    reported(`<div>
      {/* Drawn by hand: the name of a stage, as large as the stage. */}
      <h2>{title}</h2>
    </div>`),
    [],
  );
  deepEqual(reported(`<div>\n{/* The name of a stage. */}\n<h2>{title}</h2>\n</div>`), ["Heading"]);
});
