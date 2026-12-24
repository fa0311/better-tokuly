import type { Page } from "@playwright/test";
import { expect, make, pressInToast, rpc, test } from "./support";

/**
 * A brand-new account: every page and list it finds empty says what will be here and leads on, and
 * what it makes first says the next step (`docs/develop/ui.md`, "Navigation"). `id` is of `EMPTY` in
 * `@tokuly/core/actions/empty`. Pages that show what everybody made are not here: the other tests
 * fill them.
 */
const EMPTY_PAGES: Record<string, [path: string, id: string][]> = {
  friends: [
    ["/friends", "friends"],
    ["/circles", "circles"],
    ["/chat", "chats"],
    ["/chat/calls", "calls"],
    ["/communities", "communities"],
  ],
  notes: [
    ["/notes", "notesHome"],
    ["/notes?tab=mentions", "mentions"],
    ["/notes/lists", "noteLists"],
    ["/notes/antennas", "antennas"],
    ["/notes/drafts", "drafts"],
    ["/bookmarks", "bookmarks"],
    ["/stories/archive", "stories"],
    ["/moments/calendar", "momentsMonth"],
  ],
  places: [
    ["/places", "myPlaces"],
    ["/places?tab=saved", "savedPlaces"],
    ["/plans", "plans"],
    ["/school/assignments", "assignments"],
    ["/school/exams", "exams"],
  ],
  questions: [
    ["/ask/inbox", "questions"],
    ["/ask/sent", "questionsSent"],
    ["/ask/flames", "flames"],
    ["/ask/prompts", "prompts"],
    ["/quest/streaks", "streaks"],
    ["/wallet/purchases", "purchases"],
  ],
  videos: [
    ["/watch/history", "watchHistory"],
    ["/watch/channels", "subscriptions"],
    ["/shorts/saved", "savedShorts"],
  ],
};

const NOTES = "tokuly.notes.v1.NoteService";
const composer = (page: Page) => page.getByRole("dialog").getByRole("textbox").first();

/** The one way on of an empty page, in full view of nothing covering it. */
const wayOn = (page: Page, id: string) =>
  page.getByTestId(`nothing-${id}`).locator("a[href], button");

for (const [area, pages] of Object.entries(EMPTY_PAGES))
  test(`the empty pages about ${area} lead somebody new on`, async ({ page, me: _ }) => {
    for (const [path, id] of pages)
      await test.step(path, async () => {
        await page.goto(path);
        const way = wayOn(page, id);
        await expect(way).toHaveCount(1);
        await expect(way).toHaveText(/\S/);
        await way.click({ trial: true });
      });
  });

test("the map's list of friends leads somebody new on", async ({ page, me: _ }) => {
  await page.goto("/map");
  await page.getByRole("button", { name: "ともだち", exact: true }).click();
  // On a wide screen the strip over the map says it as well.
  await expect(
    page.getByTestId("nothing-mapFriends").getByRole("link", { name: "ともだちをさがす" }),
  ).toHaveAttribute("href", "/friends?tab=find");
});

test("a first note says where it can be read", async ({ page, request, me }) => {
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, me);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, me);
  await page.goto("/notes");
  await make(page, "ノートを書く");
  await composer(page).fill("e2e はじめて");
  await page.getByRole("dialog").getByRole("button", { name: "ノートする" }).click();
  await pressInToast(page.getByRole("button", { name: "ひらく" }));
  await expect(page).toHaveURL(/\/notes\/[^/?]+$/);
});
