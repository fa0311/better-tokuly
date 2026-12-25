// Node's modules, without Node's types in this project (as `destinations.test.ts` reads the routes).
const { readdirSync, readFileSync } = require("node:fs") as {
  readdirSync(folder: string, options: { recursive: true }): string[];
  readFileSync(file: string, encoding: "utf8"): string;
};

// Jest runs in the app's folder.
const sources = readdirSync("src", { recursive: true })
  .filter((file) => file.endsWith(".tsx") && !file.includes("__tests__"))
  .map((file) => ({ file, text: readFileSync(`src/${file}`, "utf8") }));

/** Red words a condition puts there, which are no form's: each stands where something else would. */
const NO_FORM = [
  "components/page.tsx", // `ErrorNote` itself
  "components/text-field.tsx", // the fields' and the form's own
  "features/chat/assist.tsx", // a translation's, in the translation's place
  "features/chat/new-group-screen.tsx", // one line that says how many or what is wrong
  "features/map/happenings/replay.tsx", // how the day stands, in the line that says it
  "features/notifications/push-card.tsx", // a card's state
  "features/places/check-in-screen.tsx", // no position, in the place of where one is
  "features/shorts/mine-screen.tsx", // a short that failed, in its row
];

/** Known when the form opens, so nothing moves for it: an address whose spot could not be read. */
const KNOWN_AT_OPENING = ["features/places/place-editor-screen.tsx"];

// docs/develop/ui.md: an error has its room from the start, so no condition decides that it is there.
it("has no form whose error comes with room of its own", () => {
  const conditional = /(?:&&|\?|:)\s*\(?\s*(?:\/\/[^\n]*\n\s*)?<(?:FormError|ErrorNote)\b/;
  const files = sources.filter(({ text }) => conditional.test(text)).map(({ file }) => file);
  expect(files).toEqual(KNOWN_AT_OPENING);
});

it("has no feature that draws a form's error itself", () => {
  const drawn = [
    /<Text\b[^>]*accessibilityRole="alert"[^>]*\btext-danger\b/,
    /<Text\b[^>]*accessibilityLiveRegion="polite"[^>]*"[^"{]*\btext-danger\b/,
  ];
  const files = sources
    .filter(({ text }) => drawn.some((pattern) => pattern.test(text)))
    .map(({ file }) => file)
    .sort();
  expect(files).toEqual(NO_FORM);
});
