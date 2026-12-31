import { rmSync } from "node:fs";
import { create, toBinary } from "@bufbuild/protobuf";
import type { APIRequestContext, Page } from "@playwright/test";
import { chat, federation } from "@tokuly/api";
import { unique } from "./communities";
import { tokyoDate } from "./school";
import type { Server } from "./server";
import {
  type Account,
  adminAccount,
  befriend,
  createAccount,
  expect,
  refreshAccount,
  rpc,
  signInAs,
  test,
} from "./support";
import { makeTestVideo, makeVideo, makeVideoChannel } from "./videos";

// A page that saves and stays asks before what was typed and not saved is lost, wherever it is
// (`src/components/leave-guard.tsx`).

const question = (page: Page) => page.getByRole("dialog", { name: "保存していない変更があるよ" });

/** What leads away within the app: もどる of the page, or the app's own navigation. */
const wayOut = (page: Page) =>
  page
    .getByRole("link", { name: "もどる" })
    .or(page.getByRole("button", { name: "もどる" }))
    .or(page.getByRole("navigation", { name: "main" }).getByRole("link", { name: /^チャット/ }))
    .filter({ visible: true })
    .first();

/** Leaving asks once: kept, the page is as it was (`as`); given up, another page is there. */
async function asks(page: Page, as: () => Promise<void>) {
  const here = page.url();
  await wayOut(page).click();
  await question(page).getByRole("button", { name: "つづける" }).click();
  await expect(question(page)).toBeHidden();
  await expect(page).toHaveURL(here);
  await as();
  await wayOut(page).click();
  await question(page).getByRole("button", { name: "やめる" }).click();
  await expect(page).not.toHaveURL(here);
  await expect(question(page)).toBeHidden();
}

/** Nothing is unsaved: another page is there without a question. */
async function leaves(page: Page) {
  const here = page.url();
  await wayOut(page).click();
  await expect(page).not.toHaveURL(here);
  await expect(question(page)).toBeHidden();
}

interface Field {
  /** Its address, or what makes the thing it is about and answers with it. */
  path: string | ((request: APIRequestContext, me: Account, reader: Account) => Promise<string>);
  label: string;
  typed: string;
  /** The form it is in, where another on the page has a field of the same name. */
  form?: string;
  /** Who gets there, where it is not the person of the test. */
  as?: (request: APIRequestContext) => Promise<Account>;
  /** What stands in for something this server has not. */
  before?: (server: Server) => Promise<unknown>;
  /** What the form shows its fields after. */
  first?: (page: Page) => Promise<void>;
}

interface AppealPage {
  appeals?: { id: string; action: { id: string } }[];
  page?: { nextCursor?: string };
}

/** Moving an account belongs to federation, which is off on most servers tests run against. */
const federated = (server: Server) =>
  server.route("**/GetMoveSettings", (route) =>
    route.fulfill({
      contentType: "application/proto",
      body: Buffer.from(
        toBinary(
          federation.GetMoveSettingsResponseSchema,
          create(federation.GetMoveSettingsResponseSchema, {
            settings: { enabled: true, address: "@yui@tokuly.example", maxAliases: 10 },
          }),
        ),
      ),
    }),
  );

const FIELDS: Record<string, Field> = {
  "the profile": { path: "/settings/profile", label: "ひとこと", typed: "ねこがすき" },
  "a new password": {
    path: "/settings/account",
    label: "新しいパスワード",
    typed: "a new one 123",
  },
  "the question box": { path: "/ask/settings", label: "ひとこと", typed: "なんでもきいて" },
  "the spending limit": { path: "/wallet/limit", label: "金額を入力（円）", typed: "1234" },
  "the memo of a day": {
    path: async () => `/history/${tokyoDate()}`,
    form: "この日のメモ",
    label: "この日のメモ",
    typed: "いい日だった",
  },
  "an anniversary": {
    path: async (request, me) => {
      const friend = await createAccount(request, "Aoi");
      await befriend(request, me, friend);
      const { anniversary } = await rpc<{ anniversary: { id: string } }>(
        request,
        "tokuly.plans.v1.AnniversaryService/StartFriendshipCounter",
        { userId: friend.userId },
        me,
      );
      return `/plans/anniversaries/${anniversary.id}`;
    },
    label: "なまえ",
    typed: "ふたりの日",
  },
  "the account one moves to": {
    path: "/settings/move",
    before: federated,
    label: "引っ越し先のアカウント",
    typed: "@yui@new.example",
  },
  "the account one had before": {
    path: "/settings/move",
    before: federated,
    label: "前のアカウント",
    typed: "@yui@old.example",
  },
  "an app": { path: app, label: "アプリ名", typed: "わりかん" },
  "a mini app": { path: app, label: "名前", typed: "わりかん" },
  "a bot": {
    path: async (request, me) => {
      const { bot } = await rpc<{ bot: { user: { id: string } } }>(
        request,
        "tokuly.dev.v1.BotService/CreateBot",
        { handle: `bot_${unique()}`, displayName: "おてつだい" },
        me,
      );
      return `/developers/bots/${bot.user.id}`;
    },
    label: "なまえ",
    typed: "おてつだい２号",
  },
  "a webhook": {
    path: async (request, me) => {
      const { webhook } = await rpc<{ webhook: { id: string } }>(
        request,
        "tokuly.dev.v1.WebhookService/CreateWebhook",
        { url: "https://example.com/hook", eventTypes: ["friend.added"] },
        me,
      );
      return `/developers/webhooks/${webhook.id}`;
    },
    label: "メモ",
    typed: "テスト用",
  },
  "the AI keys": {
    path: "/settings/chat-ai",
    before: (server) =>
      server.route("**/GetAssistSettings", (route) =>
        route.fulfill({
          contentType: "application/proto",
          body: Buffer.from(
            toBinary(
              chat.GetAssistSettingsResponseSchema,
              create(chat.GetAssistSettingsResponseSchema, {
                settings: {
                  providers: [
                    {
                      provider: chat.AiProvider.OPENAI,
                      recipient: "OpenAI",
                      model: "e2e-model",
                      acceptsOwnKey: true,
                    },
                  ],
                },
              }),
            ),
          ),
        }),
      ),
    label: "OpenAI: APIキーを貼りつけ",
    typed: "not-a-real-key",
  },
  "the server's AI": {
    path: "/admin/chat-ai",
    as: adminAccount,
    form: "OpenAI互換（LM Studio など）",
    label: "モデル",
    typed: "e2e-model",
  },
  "an announcement": {
    path: "/admin/announcements/new",
    as: adminAccount,
    form: "日本語",
    label: "タイトル",
    typed: "e2e: お知らせ",
  },
  // Those that leave once they are saved.
  "a new community": { path: "/communities/new", label: "なまえ", typed: "写真部" },
  "a new plan": { path: "/plans/new", label: "なにする？", typed: "放課後カラオケ" },
  "a new date poll": { path: "/plans/polls/new", label: "なんの日程？", typed: "文化祭の打ち上げ" },
  "a new place": { path: "/places/new", label: "なまえ", typed: "いつものカフェ" },
  "a place": {
    path: async (request, me) => {
      const { place } = await rpc<{ place: { id: string } }>(
        request,
        "tokuly.geo.v1.PlaceService/CreatePlace",
        {
          name: "いつものベンチ",
          emoji: "🌳",
          label: "PLACE_LABEL_CUSTOM",
          center: { latitude: 35.68, longitude: 139.76 },
          radiusMeters: 60,
          visibility: "VISIBILITY_PRIVATE",
        },
        me,
      );
      return `/places/${place.id}/edit`;
    },
    label: "なまえ",
    typed: "日かげのベンチ",
  },
  "an appeal": {
    path: async (request, me) => `/decisions/${await warned(request, me)}`,
    label: "もう一度確認してほしい理由",
    typed: "冗談でした",
  },
  "the answer to an appeal": {
    path: async (request, _me, reader) => {
      const member = await createAccount(request, "appeal");
      const decisionId = await warned(request, member);
      await rpc(
        request,
        "tokuly.admin.v1.DecisionService/AppealDecision",
        { decisionId, text: "e2e: 冗談でした" },
        member,
      );
      // The longest waiting first: this one is at the end.
      let cursor: string | undefined = "";
      while (cursor !== undefined) {
        const { appeals, page }: AppealPage = await rpc<AppealPage>(
          request,
          "tokuly.admin.v1.AppealService/ListAppeals",
          { page: { limit: 50, cursor } },
          reader,
        );
        const mine = appeals?.find((appeal) => appeal.action.id === decisionId);
        if (mine) return `/admin/appeals/${mine.id}`;
        cursor = page?.nextCursor || undefined;
      }
      throw new Error("the appeal is not in the list");
    },
    as: moderator,
    label: "本人に伝える回答",
    typed: "e2e: 確認しました",
  },
  "the reason a case is resolved with": {
    path: async (request) => {
      const owner = await createAccount(request, "reported");
      await rpc(
        request,
        "tokuly.engagement.v1.ReportService/CreateReport",
        {
          subject: { type: "SUBJECT_TYPE_USER", id: owner.userId },
          category: "REPORT_CATEGORY_IMPERSONATION",
          text: "e2e",
        },
        await createAccount(request, "reporter"),
      );
      const admin = await adminAccount(request);
      let id: string | undefined;
      await expect(async () => {
        const { cases } = await rpc<{ cases?: { id: string }[] }>(
          request,
          "tokuly.admin.v1.ModerationService/ListCases",
          { ownerId: owner.userId },
          admin,
        );
        id = cases?.[0]?.id;
        expect(id).toBeDefined();
      }).toPass({ timeout: 20_000 });
      return `/admin/moderation/${id}`;
    },
    as: adminAccount,
    first: (page) => page.getByRole("radio", { name: /^警告/ }).click(),
    label: "ユーザーに伝える理由",
    typed: "e2e: なりすまさないでね",
  },
};

/** A new app of `me`, as its page's address. */
async function app(request: APIRequestContext, me: Account): Promise<string> {
  const made = await rpc<{ app: { id: string } }>(
    request,
    "tokuly.dev.v1.AppService/CreateApp",
    {
      name: "割り勘",
      redirectUris: ["https://example.com/callback"],
      scopes: ["notes:read"],
      clientType: "APP_CLIENT_TYPE_PUBLIC",
    },
    me,
  );
  return `/developers/apps/${made.app.id}`;
}

/** A moderator who decided nothing yet: nobody answers an appeal against their own decision. */
async function moderator(request: APIRequestContext): Promise<Account> {
  const account = await createAccount(request, "second");
  await rpc(
    request,
    "tokuly.admin.v1.UserAdminService/SetUserRoles",
    { userId: account.userId, roles: ["moderator"] },
    await adminAccount(request),
  );
  return refreshAccount(request, account);
}

/** Warns `member`: the id of the decision. */
async function warned(request: APIRequestContext, member: Account): Promise<string> {
  const { action } = await rpc<{ action: { id: string } }>(
    request,
    "tokuly.admin.v1.UserAdminService/WarnUser",
    { userId: member.userId, reason: "e2e: 言葉づかいについて" },
    await adminAccount(request),
  );
  return action.id;
}

for (const [what, { path, label, typed, form, as, before, first }] of Object.entries(FIELDS))
  test(`${what} asks before what was typed is lost, and not over an untouched page`, async ({
    page,
    server,
    me,
    request,
  }) => {
    const reader = as ? await as(request) : me;
    if (as) await signInAs(page, reader);
    await before?.(server);
    const address = typeof path === "string" ? path : await path(request, me, reader);
    const field = (
      form
        ? page.getByRole("form", { name: form }).or(page.getByRole("region", { name: form }))
        : page
    )
      .getByLabel(label, { exact: true })
      .first();
    const open = async () => {
      await page.goto(address);
      await first?.(page);
      await expect(field).toBeVisible();
    };
    await page.goto(address);
    await expect(first ? page.getByRole("main") : field).toBeVisible();
    await leaves(page);

    await open();
    await field.fill(typed);
    await asks(page, () => expect(field).toHaveValue(typed));
  });

test("the profile's forms ask once together, and no more once each is saved", async ({
  page,
  me: _,
}) => {
  await page.goto("/settings/profile");
  const bio = page.getByLabel("ひとこと", { exact: true }).first();
  const mbti = page.getByLabel("MBTI", { exact: true });
  await bio.fill("ねこがすき");
  await mbti.fill("ENFP");
  const save = page.getByRole("button", { name: "保存する" });
  const saved = page.waitForResponse(/\/UpdateProfile$/);
  await save.first().click();
  expect((await saved).ok()).toBe(true);
  // The other form is not saved yet.
  await wayOut(page).click();
  await question(page).getByRole("button", { name: "つづける" }).click();
  await expect(mbti).toHaveValue("ENFP");

  const extras = page.waitForResponse(/\/UpdateProfileExtras$/);
  await page.locator("#profile-book").getByRole("button", { name: "保存する" }).first().click();
  expect((await extras).ok()).toBe(true);
  await expect(page.locator("[data-sonner-toast]").filter({ hasText: "プロフ帳" })).toBeVisible();
  await leaves(page);
});

test("answers to a date poll ask before they are lost", async ({ page, me, request }) => {
  const owner = await createAccount(request, "Aoi");
  await befriend(request, me, owner);
  const day = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
  const { poll } = await rpc<{ poll: { id: string; shortId: string } }>(
    request,
    "tokuly.plans.v1.PollService/CreatePoll",
    { title: "ごはん", openToFriends: true, slots: [{ date: day(7) }, { date: day(8) }] },
    owner,
  );
  await page.goto(`/plans/polls/${poll.shortId}`);
  const comment = page.getByLabel("ひとこと", { exact: true });
  await comment.fill("夜ならいける");
  await asks(page, () => expect(comment).toHaveValue("夜ならいける"));
});

test("a clip cut from a video asks before its title is lost, not over an untouched one", async ({
  page,
  request,
}) => {
  test.slow();
  const owner = await createAccount(request, "maker");
  await makeVideoChannel(request, owner, "文化祭チャンネル");
  const file = makeTestVideo("clip-of", { width: 320, height: 180, seconds: 4 });
  const video = await makeVideo(request, owner, file, "e2e 文化祭").finally(() => rmSync(file));
  await signInAs(page, await createAccount(request, "viewer"));
  const title = page.getByLabel("タイトル", { exact: true });
  await page.goto(`/live/clips/new?video=${video.id}`);
  await expect(title).toBeVisible();
  await leaves(page);

  await page.goto(`/live/clips/new?video=${video.id}`);
  await title.fill("いいところ");
  await asks(page, () => expect(title).toHaveValue("いいところ"));
});
