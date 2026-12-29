import type { Locator } from "@playwright/test";
import { createCommunity, createThread, firstChannelId } from "./communities";
import { expect, rpc, test } from "./support";

const NOTES = "tokuly.notes.v1.NoteService";

// What a person changed is shown at once, and the server has it also when they left the page before
// it answered.

/** Presses it and leaves the page for another in one go, before anything could be answered. */
const pressAndLeave = (control: Locator) =>
  control.evaluate((element: HTMLElement) => {
    element.click();
    location.replace("about:blank");
  });

test("a switch that was flipped stays flipped", async ({ page, request, me }) => {
  await page.goto("/news/interests");
  const training = page.getByRole("switch", { name: /おすすめの改善に協力する/ });
  await expect(training).not.toBeChecked();
  await pressAndLeave(training);
  await page.waitForURL("about:blank");
  await expect
    .poll(async () => {
      const { consent } = await rpc<{ consent: { enabled?: boolean } }>(
        request,
        "tokuly.feed.v1.NewsService/GetNewsTrainingConsent",
        {},
        me,
      );
      return consent.enabled;
    })
    .toBe(true);
});

test("a thread that was followed stays followed", async ({ page, request, me }) => {
  const community = await createCommunity(request, me);
  const channelId = await firstChannelId(request, community, me);
  const thread = await createThread(request, channelId, me, "文化祭の出し物");
  await page.goto(`/g/${community.handle}/t/${thread.shortId}`);
  // Its author follows it from the start.
  await pressAndLeave(page.getByRole("button", { name: "フォロー中" }));
  await page.waitForURL("about:blank");
  await expect
    .poll(async () => {
      const read = await rpc<{ thread: { viewer?: { following?: boolean } } }>(
        request,
        "tokuly.community.v1.CommunityBoardService/GetThread",
        { threadId: thread.id },
        me,
      );
      return read.thread.viewer?.following ?? false;
    })
    .toBe(false);
});

test("a note that was liked stays liked", async ({ page, request, me }) => {
  const { version } = await rpc<{ version: string }>(request, `${NOTES}/GetNoteRules`, {}, me);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, me);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text: "きょうの夕焼けすごい", visibility: "VISIBILITY_FRIENDS" },
    me,
  );
  await page.goto(`/notes/${note.id}`);
  await pressAndLeave(page.getByRole("button", { name: "いいね" }).first());
  await page.waitForURL("about:blank");
  await expect
    .poll(async () => {
      const read = await rpc<{ note: { viewer?: { liked?: boolean } } }>(
        request,
        `${NOTES}/GetNote`,
        { noteId: note.id },
        me,
      );
      return read.note.viewer?.liked ?? false;
    })
    .toBe(true);
});
