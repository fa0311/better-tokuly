import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { discPicture, uploadPicture } from "./pictures";
import { type Account, befriend, createVerifiedAccount, expect, rpc, test } from "./support";

/**
 * People are shown by one set of components everywhere (`docs/develop/ui.md`): a verified
 * person's name carries the verified mark, and the name opens their profile.
 */

const PLAN = "tokuly.plans.v1.PlanService";
const COMMENTS = "tokuly.engagement.v1.CommentService";
const SEARCH = "tokuly.search.v1.SearchService";
const NOTES = "tokuly.notes.v1.NoteService";
const STORIES = "tokuly.notes.v1.StoryService";
const CONVERSATIONS = "tokuly.chat.v1.ConversationService";
const MESSAGES = "tokuly.chat.v1.MessageService";
const COMMUNITY = "tokuly.community.v1.CommunityService";
const BOARD = "tokuly.community.v1.CommunityBoardService";

const unique = (prefix: string) =>
  `${prefix}${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 6)}`;

/** The name of `person` inside `scope`, as a link. */
const nameLink = (scope: Locator | Page, person: Account) =>
  scope.getByTestId("user-name").filter({ hasText: person.displayName }).first();

/** The name carries the one verified mark, and opens the profile. */
async function expectVerifiedName(page: Page, scope: Locator | Page, person: Account) {
  const name = nameLink(scope, person);
  await expect(name.getByTestId("verified-mark")).toBeVisible();
  await expect(name.getByRole("img", { name: "認証済み" })).toBeVisible();
  await name.click();
  await expect(page).toHaveURL(new RegExp(`/u/${person.handle}$`));
}

function tokyoDay(offset = 0): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(
    new Date(Date.now() + offset * 86_400_000),
  );
}

async function verifiedPerson(request: APIRequestContext): Promise<Account> {
  return createVerifiedAccount(request, unique("Vera"));
}

test("a profile shows the verified mark after the name", async ({ page, request, me: _me }) => {
  const vera = await verifiedPerson(request);
  await page.goto(`/u/${vera.handle}`);
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toContainText(vera.displayName);
  await expect(heading.getByRole("img", { name: "認証済み" })).toBeVisible();
});

test("a comment by a verified person carries the mark, and the name opens the profile", async ({
  page,
  request,
  me,
}) => {
  const vera = await verifiedPerson(request);
  await befriend(request, vera, me);
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    `${PLAN}/CreatePlan`,
    {
      title: "みんなでごはん",
      emoji: "🍜",
      time: { startDate: tokyoDay(2), timeZone: "Asia/Tokyo" },
      inviteeIds: [me.userId],
    },
    vera,
  );
  const text = unique("たのしみ");
  await rpc(
    request,
    `${COMMENTS}/CreateComment`,
    { subject: { type: "SUBJECT_TYPE_PLAN", id: plan.id }, text },
    vera,
  );

  await page.goto(`/plans/${plan.id}`);
  const comment = page.getByTestId("comment").filter({ hasText: text });
  await expectVerifiedName(page, comment, vera);
});

test("a search hit for a verified person carries the mark", async ({ page, request, me }) => {
  const vera = await verifiedPerson(request);
  await expect
    .poll(
      async () =>
        (
          await rpc<{ hits?: unknown[] }>(
            request,
            `${SEARCH}/Search`,
            { query: vera.displayName, skipHistory: true },
            me,
          )
        ).hits?.length ?? 0,
      { timeout: 30_000, message: "the person becomes searchable" },
    )
    .toBeGreaterThan(0);

  await page.goto(`/search?q=${vera.displayName}`);
  const hit = page.getByTestId("search-hit").filter({ hasText: `@${vera.handle}` });
  await expect(hit.getByRole("img", { name: "認証済み" })).toBeVisible();
  await hit.click();
  await expect(page).toHaveURL(new RegExp(`/u/${vera.handle}$`));
});

test("a note by a verified person carries the mark, and the name opens the profile", async ({
  page,
  request,
  me: _me,
}) => {
  const vera = await verifiedPerson(request);
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, vera);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, vera);
  const text = unique("きょうのこと");
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text, visibility: "VISIBILITY_PUBLIC" },
    vera,
  );

  await page.goto(`/notes/${note.id}`);
  const card = page.getByTestId("note").filter({ hasText: text });
  await expectVerifiedName(page, card, vera);
});

test("a chat message from a verified person carries the mark, and the name opens the profile", async ({
  page,
  request,
  me,
}) => {
  const vera = await verifiedPerson(request);
  await befriend(request, vera, me);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    `${CONVERSATIONS}/CreateGroup`,
    { name: "なかよし", memberIds: [me.userId] },
    vera,
  );
  const text = unique("やっほー");
  await rpc(
    request,
    `${MESSAGES}/SendMessage`,
    { conversationId: conversation.id, clientId: crypto.randomUUID(), text },
    vera,
  );

  await page.goto(`/chat/${conversation.id}`);
  const message = page.getByTestId("message").filter({ hasText: text });
  await expectVerifiedName(page, message, vera);
});

test("a community post by a verified person carries the mark, and the name opens the profile", async ({
  page,
  request,
  me: _me,
}) => {
  const vera = await verifiedPerson(request);
  const suffix = unique("");
  const { community } = await rpc<{ community: { id: string; handle: string } }>(
    request,
    `${COMMUNITY}/CreateCommunity`,
    {
      name: `認証部 ${suffix}`,
      handle: `e2e_${suffix}`,
      description: "ブラウザテスト用のコミュニティ",
      category: "COMMUNITY_CATEGORY_CLUB",
      visibility: "COMMUNITY_VISIBILITY_PUBLIC",
    },
    vera,
  );
  const { channels } = await rpc<{ channels: { id: string }[] }>(
    request,
    `${BOARD}/ListChannels`,
    { communityId: community.id },
    vera,
  );
  const { thread } = await rpc<{ thread: { shortId: string } }>(
    request,
    `${BOARD}/CreateThread`,
    { channelId: channels[0]?.id, title: unique("おしらせ"), body: "本文です" },
    vera,
  );

  await page.goto(`/g/${community.handle}/t/${thread.shortId}`);
  await expectVerifiedName(page, page.getByRole("main"), vera);
});

test("a story by a verified person names them with the mark, and the name opens the profile", async ({
  page,
  request,
  me,
}) => {
  test.setTimeout(120_000);
  const vera = await verifiedPerson(request);
  await befriend(request, vera, me);
  const assetId = await uploadPicture(
    request,
    vera,
    discPicture("story.png", [255, 92, 157], 360),
    "ASSET_PURPOSE_STORY",
  );
  const { story } = await rpc<{ story: { id: string } }>(
    request,
    `${STORIES}/CreateStory`,
    { title: unique("きおく"), items: [{ assetId, caption: "e2e ひとこと" }] },
    vera,
  );

  await page.goto(`/stories/${story.id}`);
  // Space holds the story: a photo moves on after five seconds, and the viewer closes after the
  // last one, maybe before the name is pressed (a toast over it is waited out first).
  const viewer = page.getByTestId("story-viewer");
  await expect(viewer).toBeVisible();
  await page.keyboard.press("Space");
  await expect(viewer).toHaveAttribute("data-paused", "true");
  await expectVerifiedName(page, viewer, vera);
});
