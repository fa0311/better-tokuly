import { readdirSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

// Vitest runs in the web's folder.
const sources = readdirSync("src", { recursive: true, encoding: "utf8" })
  .filter((file) => file.endsWith(".tsx") && !file.includes(".test."))
  .map((file) => ({ file, text: readFileSync(`src/${file}`, "utf8") }));

/** What a condition puts there: `&& <p`, `? <p`, `: <p`, in brackets or not. */
const CONDITION = String.raw`(?:&&|\?|:)\s*\(?\s*(?:\/\/[^\n]*\n\s*)?`;

/** How often a source matches, by file. */
function counted(pattern: string): Record<string, number> {
  return Object.fromEntries(
    sources
      .map(({ file, text }) => [file, [...text.matchAll(new RegExp(pattern, "g"))].length] as const)
      .filter(([, count]) => count > 0),
  );
}

/**
 * Red words a condition puts there which are no form's, and how many each file has: a new one in a
 * file named here is seen too. A form's error is not added here: a field's stands under its field,
 * any other is a `FormError`.
 */
const NO_FORM: Record<string, number> = {
  "components/ui/form.tsx": 1, // the words in `FormError`, whose room is always there
  // In the place of what could not be shown.
  "features/chat/assist.tsx": 2,
  "features/chat/bot-instructions.tsx": 1,
  "features/chat/panels.tsx": 1,
  "features/community/event-screen.tsx": 1,
  "features/community/mod-dialogs.tsx": 1,
  "features/federation/federation-screen.tsx": 1,
  "features/media/editor/trim-tool.tsx": 1,
  // The state of a row or a card, there when it is.
  "features/admin/settings/settings-screen.tsx": 1,
  "features/footprints/import-screen.tsx": 1,
  "features/news/admin/admin-news-screen.tsx": 1,
  "features/notes/drafts-screen.tsx": 1,
  "features/notes/poll.tsx": 1,
  "features/search/admin/indexes.tsx": 1,
  "features/shorts/studio/my-shorts-screen.tsx": 1,
  "features/wallet/admin/payout-queue.tsx": 1,
  // The whole dialog becomes another.
  "features/map/sos-countdown.tsx": 1,
  // Known when the form opens: an address that could not be read, what closes the fields.
  "features/places/place-editor-screen.tsx": 1,
  "features/spaces/space-form.tsx": 1,
};

/** The developer console's notices: a list that did not load, or what became of an app or a bot. */
const NO_FORM_NOTICES: Record<string, number> = {
  "features/dev/apps.tsx": 2,
  "features/dev/authorized.tsx": 1,
  "features/dev/bots.tsx": 3,
  "features/dev/mini-app.tsx": 3,
  "features/dev/reference/reference-screen.tsx": 3,
  "features/dev/tokens.tsx": 1,
  "features/dev/webhooks.tsx": 4,
};

// docs/develop/ui.md: an error has its room from the start, so no condition decides that it is there.
it("has no form whose error comes with room of its own", () => {
  expect(counted(String.raw`${CONDITION}<FormError\b`)).toEqual({});
});

it("has no feature that draws a form's error itself", () => {
  expect(counted(String.raw`${CONDITION}<p\b[^>]*\btext-danger\b`)).toEqual(NO_FORM);
  expect(counted(String.raw`${CONDITION}<Notice\b[^>]*\btone="danger"`)).toEqual(NO_FORM_NOTICES);
});
