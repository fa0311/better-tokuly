import { crc32, deflateSync } from "node:zlib";
import type { APIRequestContext, Page } from "@playwright/test";
import { atRest, holdAnswers } from "./answers";
import { createCommunity } from "./communities";
import { keepAsIs } from "./media";
import {
  type Account,
  adminAccount,
  befriend,
  createAccount,
  expect,
  expectSamePlaces,
  PASSWORD,
  pressFocused,
  RpcError,
  refreshAccount,
  rpc,
  signInAs,
  test,
  tokyoDay,
} from "./support";

const USERS = "tokuly.admin.v1.UserAdminService";
const MODERATION = "tokuly.admin.v1.ModerationService";
const DECISIONS = "tokuly.admin.v1.DecisionService";
const FLAGS = "tokuly.admin.v1.FeatureFlagService";
const ANNOUNCEMENTS = "tokuly.admin.v1.AnnouncementService";
const ACCESS_BLOCKS = "tokuly.admin.v1.AccessBlockService";

/** A short random tag that makes the things a test creates findable among everyone else's. */
const tag = () => `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 6)}`;

/** A valid PNG of one colour, so image uploads need no fixture file. */
function solidPng(
  width: number,
  height: number,
  [red, green, blue]: [number, number, number],
): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type, "latin1"), data]);
    const length = Buffer.alloc(4);
    length.writeUInt32BE(data.length);
    const checksum = Buffer.alloc(4);
    checksum.writeUInt32BE(crc32(body));
    return Buffer.concat([length, body, checksum]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header.set([8, 2, 0, 0, 0], 8); // 8-bit RGB, no interlacing
  const row = Buffer.concat([
    Buffer.from([0]),
    Buffer.alloc(width * 3, Buffer.from([red, green, blue])),
  ]);
  const pixels = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(pixels)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/** Signs the browser in as the deployment's admin. */
async function asAdmin(page: Page, request: APIRequestContext): Promise<Account> {
  const admin = await adminAccount(request);
  await signInAs(page, admin);
  return admin;
}

/** The console's own navigation (a sidebar on wide screens, a scroller on phones). */
const consoleNav = (page: Page) => page.getByRole("navigation", { name: "管理コンソール" });

test.describe("who gets in", () => {
  test("an account without a staff role finds a friendly dead end, and the API refuses it too", async ({
    page,
    request,
    me,
  }) => {
    await page.goto("/admin");
    await expect(page.getByText("ここはスタッフ専用だよ")).toBeVisible();
    await expect(consoleNav(page)).toHaveCount(0);

    // A deep link fares no better.
    await page.goto("/admin/users");
    await expect(page.getByText("ここはスタッフ専用だよ")).toBeVisible();
    await page.getByRole("link", { name: "マップにもどる" }).click();
    await expect(page).toHaveURL(/\/map$/);

    await expect(rpc(request, `${USERS}/SearchUsers`, {}, me)).rejects.toMatchObject({
      reason: "FORBIDDEN",
    });
  });

  test("a moderator gets moderation and users, but not the admin-only sections", async ({
    page,
    request,
  }) => {
    const admin = await adminAccount(request);
    const moderator = await createAccount(request, "mod");
    await rpc(
      request,
      `${USERS}/SetUserRoles`,
      { userId: moderator.userId, roles: ["moderator"], note: "e2e" },
      admin,
    );
    await signInAs(page, moderator);

    await page.goto("/admin");
    await expect(page.getByText("おつかれさま！")).toBeVisible();
    await expect(consoleNav(page).getByRole("link", { name: "モデレーション" })).toBeVisible();
    await expect(consoleNav(page).getByRole("link", { name: "ユーザー" })).toBeVisible();
    await expect(consoleNav(page).getByRole("link", { name: "登録のブロック" })).toBeVisible();
    await expect(consoleNav(page).getByRole("link", { name: "機能フラグ" })).toHaveCount(0);
    await expect(consoleNav(page).getByRole("link", { name: "監査ログ" })).toHaveCount(0);

    await page.goto("/admin/flags");
    await expect(page.getByText("このページは管理者だけが開けるよ")).toBeVisible();
    // The pages other areas have in the console say so in the same words.
    for (const path of ["/admin/chat-ai", "/admin/search", "/admin/badges"]) {
      await page.goto(path);
      await expect(page.getByText("このページは管理者だけが開けるよ")).toBeVisible();
    }

    // Roles are the admins' to change; sanctioning fellow staff is too.
    await page.goto(`/admin/users/${admin.userId}`);
    await expect(page.getByRole("button", { name: "警告を送る" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "ロールを変更" })).toHaveCount(0);
    await expect(
      page.getByText("スタッフへの警告・停止・ログアウトは管理者だけができるよ。"),
    ).toBeVisible();
  });
});

test.describe("the console's own navigation", () => {
  test("the open section is in view, and every section can be scrolled to", async ({
    page,
    request,
  }) => {
    await asAdmin(page, request);
    await page.setViewportSize({ width: page.viewportSize()?.width ?? 1280, height: 640 });
    // The last ones: beyond the edge of the row on a phone, below the window in the column on a wide screen.
    await page.goto("/admin/federation");
    const nav = consoleNav(page);
    const open = nav.getByRole("link", { name: "ほかのサーバー" });
    await expect(open).toHaveAttribute("aria-current", "page");
    await expect(open).toBeInViewport({ ratio: 1 });
    await page.goto("/admin");
    await expect(nav.getByRole("link", { name: "ダッシュボード" })).toBeInViewport({ ratio: 1 });
    await expect(open).not.toBeInViewport();
    await nav.getByRole("list").hover();
    await page.mouse.wheel(4000, 4000);
    await expect(nav.getByRole("listitem").last()).toBeInViewport({ ratio: 1 });
  });
});

test.describe("badges by hand", () => {
  test("the record names who got one and who gave it", async ({ page, request }) => {
    const admin = await asAdmin(page, request);
    const player = await createAccount(request, "player");
    const reason = `e2e: ${tag()}`;
    await rpc(
      request,
      "tokuly.quest.v1.QuestAdminService/AwardBadge",
      { userId: player.userId, badgeKey: "early_adopter", reason },
      admin,
    );
    await page.goto("/admin/badges");
    const entry = page.getByRole("listitem").filter({ hasText: reason });
    await expect(entry.getByText(`@${player.handle}`)).toBeVisible();
    await expect(entry.getByText(`@${admin.handle}`)).toBeVisible();
    await expect(entry).not.toContainText(player.userId);
    await expect(entry).toContainText("初期メンバー");
    await expect(entry).not.toContainText("early_adopter");
    await entry
      .getByRole("link")
      .filter({ hasText: `@${player.handle}` })
      .click();
    await expect(page).toHaveURL(new RegExp(`/admin/users/${player.userId}`));
  });
});

test.describe("dashboard", () => {
  test("shows the deployment in numbers and refreshes on request", async ({ page, request }) => {
    await asAdmin(page, request);
    await page.goto("/admin");
    await expect(page.getByRole("heading", { name: "ダッシュボード" })).toBeVisible();

    // Accounts, activity, the moderation queue, content volume, queues and the backing services.
    await expect(page.getByText("アカウント数")).toBeVisible();
    await expect(
      page.getByRole("list", { name: "アクティブユーザー" }).getByRole("listitem"),
    ).toHaveCount(3);
    await expect(
      page.getByRole("region", { name: "モデレーション" }).getByText("対応待ち"),
    ).toBeVisible();
    await expect(
      page.getByRole("list", { name: "コンテンツ数" }).getByRole("listitem").first(),
    ).toBeVisible();
    await expect(
      page.getByRole("region", { name: "キューの状態" }).getByRole("heading", { name: "EVENTS" }),
    ).toBeVisible();
    await expect(
      page.getByRole("region", { name: "つながり先" }).getByText("postgres"),
    ).toBeVisible();

    const stats = page.waitForResponse(
      (response) => response.url().endsWith("SystemService/GetServerStats") && response.ok(),
    );
    const refresh = page.getByRole("button", { name: "更新" });
    await refresh.press("Enter");
    await stats;
    await expect(page.getByText("アカウント数")).toBeVisible();
    // Who pressed it with the keyboard can press it again.
    await expect(refresh).toBeFocused();
  });

  test("giving badges is a page of the console, with the console's navigation", async ({
    page,
    request,
  }) => {
    await asAdmin(page, request);
    await page.goto("/admin");
    const badges = consoleNav(page).getByRole("link", { name: "バッジ" });
    await badges.click();
    await expect(page).toHaveURL(/\/admin\/badges$/);
    await expect(page.getByRole("heading", { name: "バッジの付与・取り消し" })).toBeVisible();
    await expect(badges).toHaveAttribute("aria-current", "page");
  });
});

test.describe("users", () => {
  test("who copies an ID with the keyboard stays on the button", async ({ page, request, me }) => {
    await asAdmin(page, request);
    // Without the clipboard API, the way that selects the text in a field of its own.
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", { value: undefined });
    });
    await page.goto(`/admin/users/${me.userId}`);
    const copy = page.getByRole("button", { name: "コピー", exact: true });
    await copy.press("Enter");
    await expect(page.getByRole("button", { name: "コピーしたよ！" })).toBeFocused();
  });

  test("searching an account, suspending it locks it out, lifting the suspension lets it back in", async ({
    page,
    request,
    browser,
    baseURL,
  }) => {
    await asAdmin(page, request);
    const target = await createAccount(request, "sus");

    await page.goto("/admin/users");
    // The newest accounts are listed first, this one among them: its row is pressed once the list is the search's.
    const found = page.waitForResponse(
      (response) =>
        response.url().endsWith("/SearchUsers") &&
        Boolean(response.request().postDataBuffer()?.includes(target.handle)),
    );
    await page.getByRole("searchbox", { name: "ユーザーをさがす" }).fill(target.handle);
    await found;
    await page.getByRole("link", { name: new RegExp(`@${target.handle}`) }).click();
    await expect(page).toHaveURL(new RegExp(`/admin/users/${target.userId}$`));
    const identity = page.getByRole("region", { name: "ユーザー", exact: true });
    await expect(identity.getByText("有効", { exact: true })).toBeVisible();

    // Suspend for a day, with the reason the user will be told.
    await page.getByRole("button", { name: "アカウントを停止" }).click();
    const suspend = page.getByRole("dialog");
    await suspend.getByRole("button", { name: "停止する", exact: true }).click();
    await expect(suspend.getByText("理由を入力してね")).toBeVisible();
    await suspend.getByLabel("停止する期間").selectOption({ label: "1日" });
    await suspend.getByLabel("ユーザーに伝える理由").fill("e2e: スパム投稿のため");
    await suspend.getByRole("button", { name: "停止する", exact: true }).click();
    await expect(page.getByText("アカウントを停止したよ")).toBeVisible();
    // The next step is offered, and can be left out.
    const offer = page.getByRole("dialog", { name: /さんが使ったアドレスもブロックする？/ });
    await offer.getByRole("button", { name: "しない" }).click();
    await expect(offer).toHaveCount(0);
    await expect(identity.getByText("停止中", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("region", { name: "アカウント停止中" }).getByText("e2e: スパム投稿のため"),
    ).toBeVisible();

    // The suspended user is turned away at the login form.
    const visitorContext = await browser.newContext({ baseURL, locale: "ja-JP" });
    const visitor = await visitorContext.newPage();
    // The login page is server-rendered: let it become interactive before typing.
    await visitor.goto("/login", { waitUntil: "networkidle" });
    await visitor.locator('input[autocomplete~="username"]').fill(target.handle);
    await visitor.locator('input[type="password"]').fill(PASSWORD);
    await visitor.locator('form button[type="submit"]').click();
    await expect(
      visitor.getByRole("heading", { name: "アカウントは停止されています" }),
    ).toBeVisible();
    await expect(visitor.getByTestId("decision").getByText("e2e: スパム投稿のため")).toBeVisible();
    await expect(visitor).toHaveURL(/\/login/);
    await visitorContext.close();
    await expect(
      rpc(request, "tokuly.identity.v1.AuthService/SignIn", {
        identifier: target.handle,
        password: PASSWORD,
      }),
    ).rejects.toMatchObject({ reason: "ACCOUNT_BANNED" });

    // Lifting it shows at once, and the account can sign in again.
    await page
      .getByRole("region", { name: "アカウント停止中" })
      .getByRole("button", { name: "停止を解除" })
      .click();
    await page.getByRole("dialog").getByRole("button", { name: "解除する" }).click();
    await expect(page.getByText("停止を解除したよ！")).toBeVisible();
    await expect(identity.getByText("有効", { exact: true })).toBeVisible();
    await expect(page.getByRole("region", { name: "アカウント停止中" })).toHaveCount(0);
    expect((await refreshAccount(request, target)).userId).toBe(target.userId);

    // Both actions are on the account's record.
    const recent = page.getByRole("region", { name: "最近の対応" });
    await expect(recent.getByText("一時停止", { exact: true })).toBeVisible();
    await expect(recent.getByText("停止を解除", { exact: true })).toBeVisible();
  });

  test("a press on a result further down ends the typing, and the list stays where it is", async ({
    page,
    request,
  }) => {
    await asAdmin(page, request);
    await page.goto("/admin/settings");
    const search = page.getByRole("searchbox");
    await search.fill("tokuly");
    const last = page.getByRole("main").getByText("TOKULY_", { exact: false }).last();
    // The list is drawn anew once the typing rests.
    await expect(async () => {
      await last.scrollIntoViewIfNeeded({ timeout: 1_000 });
      await page.waitForTimeout(400);
      await expect(last).toBeInViewport({ timeout: 100 });
    }).toPass();
    const { x, y } = (await last.boundingBox())!;
    await page.mouse.click(x, y);
    await expect(page).toHaveURL(/q=tokuly/);
    expect((await last.boundingBox())!.y).toBe(y);
  });

  test("an admin grants a role and takes it away again", async ({ page, request }) => {
    await asAdmin(page, request);
    const target = await createAccount(request, "role");
    await page.goto(`/admin/users/${target.userId}`);
    const identity = page.getByRole("region", { name: "ユーザー", exact: true });
    await expect(identity.getByText(`@${target.handle}`)).toBeVisible();

    await page.getByRole("button", { name: "ロールを変更" }).click();
    const grant = page.getByRole("dialog");
    await grant.getByRole("switch", { name: /モデレーター/ }).click();
    await grant.getByRole("button", { name: "ロールを保存" }).click();
    await expect(page.getByText("ロールを変更したよ")).toBeVisible();
    await expect(identity.getByText("モデレーター", { exact: true })).toBeVisible();
    expect((await refreshAccount(request, target)).roles).toEqual(["moderator"]);

    await page.getByRole("button", { name: "ロールを変更" }).click();
    const revoke = page.getByRole("dialog");
    await expect(revoke.getByRole("switch", { name: /モデレーター/ })).toBeChecked();
    await revoke.getByRole("switch", { name: /モデレーター/ }).click();
    await expect(revoke.getByText("外したロールは、すぐに使えなくなるよ。")).toBeVisible();
    await revoke.getByRole("button", { name: "ロールを保存" }).click();
    // The dialog closes once the save went through; until then the page under it is out of reach.
    await expect(revoke).toHaveCount(0);
    await expect(identity.getByText("モデレーター", { exact: true })).toHaveCount(0);
    expect((await refreshAccount(request, target)).roles).toEqual([]);
  });

  test("correcting a birthdate says what the server answers for the date, before it can be saved", async ({
    page,
    server,
    request,
  }) => {
    await asAdmin(page, request);
    const target = await createAccount(request, "born", { birthdate: "1990-01-01" });
    const { me } = await rpc<{ me: { minAge: number } }>(
      request,
      "tokuly.identity.v1.AccountService/GetMe",
      {},
      target,
    );
    await page.goto(`/admin/users/${target.userId}`);
    await page.getByRole("button", { name: "生年月日を修正する" }).click();
    const dialog = page.getByRole("dialog");
    const effects = dialog.getByTestId("birthdate-effects");
    const save = dialog.getByRole("button", { name: "修正する", exact: true });
    // Turned that age on the first of January, whatever today is where the account lives.
    const born = (age: number) => `${Number(tokyoDay().slice(0, 4)) - age}-01-01`;
    await expect(save).toBeDisabled();
    await expect(effects).toHaveCount(0);

    await dialog.getByLabel("生年月日").fill(born(me.minAge - 1));
    await expect(effects).toContainText(`${me.minAge - 1}歳になるよ`);
    await expect(effects).toContainText(`${me.minAge}歳の誕生日まで`);
    await dialog.getByLabel("生年月日").fill(born(40));
    await expect(effects).toContainText("使える機能も制限も、いまと同じまま");
    await dialog.getByLabel("生年月日").fill(born(17));
    await expect(effects).toContainText("17歳になるよ");
    await expect(effects).toContainText("18歳以上向けのものは出てこなくて");

    // Without the answer nothing is saved, and why is said.
    await server.route("**/PreviewUserBirthdate", (route) => route.abort());
    await dialog.getByLabel("生年月日").fill(born(20));
    await expect(dialog.getByRole("alert").filter({ hasText: /./ })).toBeVisible();
    await expect(effects).toHaveCount(0);
    await expect(save).toBeDisabled();
    await server.unroute("**/PreviewUserBirthdate");
    await dialog.getByLabel("生年月日").fill(born(17));

    await dialog.getByLabel("根拠").fill("e2e: 本人から連絡があった");
    await save.click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByText(`${born(17)}（17歳）`)).toBeVisible();
  });

  test("warning, the verified badge and signing out everywhere each ask first and show their result", async ({
    page,
    request,
  }) => {
    await asAdmin(page, request);
    const target = await createAccount(request, "acts");
    await page.goto(`/admin/users/${target.userId}`);
    const identity = page.getByRole("region", { name: "ユーザー", exact: true });

    await page.getByRole("button", { name: "警告を送る" }).click();
    const warn = page.getByRole("dialog");
    await warn.getByLabel("ユーザーに伝える理由").fill("e2e: 言葉づかいに気をつけてね");
    await warn.getByLabel("内部メモ").fill("e2e: 通報をもとに警告");
    await warn.getByRole("button", { name: "警告を送る" }).click();
    await expect(page.getByText("警告を送ったよ")).toBeVisible();
    await expect(
      page.getByRole("region", { name: "最近の対応" }).getByText("e2e: 言葉づかいに気をつけてね"),
    ).toBeVisible();

    await page.getByRole("button", { name: "認証バッジを付ける" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "バッジを付ける" }).click();
    await expect(page.getByText("認証バッジを付けたよ！")).toBeVisible();
    await expect(identity.getByRole("img", { name: "認証済み" })).toBeVisible();
    await expect(page.getByRole("button", { name: "認証バッジを外す" })).toBeVisible();

    // The account signed up once, so one device is signed in.
    await page.getByRole("button", { name: "全デバイスからログアウトさせる" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "ログアウトさせる" }).click();
    await expect(page.getByText(/\d+台をログアウトさせたよ/)).toBeVisible();
    await expect(
      rpc(request, "tokuly.identity.v1.AccountService/GetMe", {}, target),
    ).rejects.toBeInstanceOf(RpcError);
  });
});

test.describe("appeals", () => {
  test("a suspended account appeals at the login form, and signs in once a moderator takes the decision back", async ({
    page,
    request,
    browser,
    baseURL,
    server,
  }) => {
    const admin = await asAdmin(page, request);
    const target = await createAccount(request, "appeal");
    const reason = `e2e: 宣伝が続いたため ${tag()}`;
    await rpc(
      request,
      `${USERS}/SuspendUser`,
      { userId: target.userId, reason, permanent: true },
      admin,
    );

    const visitorContext = await browser.newContext({ baseURL, locale: "ja-JP" });
    const visitor = await visitorContext.newPage();
    const signIn = async () => {
      await visitor.goto("/login", { waitUntil: "networkidle" });
      await visitor.locator('input[autocomplete~="username"]').fill(target.handle);
      await visitor.locator('input[type="password"]').fill(PASSWORD);
      await visitor.locator('form button[type="submit"]').click();
    };
    await signIn();
    const decision = visitor.getByTestId("decision");
    await expect(decision.getByText(reason)).toBeVisible();
    const words = `e2e: 宣伝ではありません ${tag()}`;
    await decision.getByLabel("もう一度確認してほしい理由").fill(words);
    await decision.getByRole("button", { name: "異議を申し立てる" }).click();
    await expect(decision.getByTestId("decision-state")).toHaveText("異議を受け付けました");
    await expect(decision.getByText(words)).toBeVisible();
    // Once: the form is gone, and there is still no session.
    await expect(decision.getByRole("textbox")).toHaveCount(0);
    await visitor.goto("/settings");
    await expect(visitor).toHaveURL(/\/login/);

    await page.goto("/admin/appeals");
    await page.getByRole("link", { name: reason }).click();
    await expect(page.getByTestId("appeal-text")).toHaveText(words);
    // Another moderator may be on the stack or not: the admin decided this one, so the answer comes
    // from whoever the server lets.
    const answering = page.getByRole("region", { name: "回答する" });
    await expect(answering).toBeVisible();
    if (await page.getByTestId("appeal-blocked").count()) {
      const other = await createAccount(request, "second");
      await rpc(
        request,
        `${USERS}/SetUserRoles`,
        { userId: other.userId, roles: ["moderator"] },
        admin,
      );
      const address = page.url();
      await signInAs(page, await refreshAccount(request, other));
      await page.goto(address);
    }
    // Taken on, the form under it stays where it is.
    const take = page.getByRole("button", { name: "自分が確認する" });
    const under = async () => (await answering.boundingBox())!.y - (await takenBy.boundingBox())!.y;
    const takenBy = page.getByRole("region", { name: "確認している人" });
    const before = await under();
    await take.click();
    await expect(page.getByText("あなたが確認中になったよ")).toBeVisible();
    await expect(take).toHaveCount(0);
    expect(await under()).toBe(before);
    await answering.getByRole("radio", { name: /判断を取り消し/ }).click();
    await answering.getByLabel("本人に伝える回答").fill("e2e: 確認の結果、取り消します。");
    await answering.getByRole("button", { name: "回答する" }).click();
    const question = page.getByRole("dialog");
    await expect(question.getByText("通報した人には伝わらないよ", { exact: false })).toBeVisible();
    const said = await holdAnswers(server, "tokuly.admin.v1.AppealService/AnswerAppeal");
    const answer = question.getByRole("button", { name: "回答する" });
    await answer.click();
    await expect.poll(said.held).toBe(1);
    await expect(answer).toHaveAttribute("aria-busy", "true");
    await said.release();
    await expect(question).toHaveCount(0);
    await expect(page.getByText("回答したよ！")).toBeVisible();
    await expect(page.getByRole("region", { name: "回答", exact: true })).toBeVisible();

    // The account is free again, and its notice leads to the answer.
    await signIn();
    await expect(visitor).not.toHaveURL(/\/login/);
    await visitor.goto("/decisions");
    await visitor.getByRole("link", { name: /アカウントを無期限で停止しました/ }).click();
    await expect(visitor.getByTestId("decision-state")).toHaveText("判断を取り消しました");
    await expect(visitor.getByText("e2e: 確認の結果、取り消します。")).toBeVisible();
    await visitorContext.close();
  });

  test("a suspended account asks for its deletion at the login form, and takes it back", async ({
    page,
    request,
  }) => {
    const target = await createAccount(request, "leaving");
    await rpc(
      request,
      `${USERS}/SuspendUser`,
      { userId: target.userId, reason: "e2e", permanent: true },
      await adminAccount(request),
    );
    const signIn = async () => {
      await page.goto("/login", { waitUntil: "networkidle" });
      await page.locator('input[autocomplete~="username"]').fill(target.handle);
      await page.locator('input[type="password"]').fill(PASSWORD);
      await page.locator('form button[type="submit"]').click();
      await expect(page.getByTestId("decision")).toBeVisible();
    };
    await signIn();
    const back = page.getByRole("button", { name: "ログインにもどる" });
    const start = page.getByRole("button", { name: "アカウントを削除する" });
    await expect(start).toBeVisible();
    // On the page, wherever it is scrolled to.
    const places = () =>
      Promise.all(
        [
          page.getByTestId("decision"),
          back,
          page.getByRole("heading", { name: "アカウントの削除" }),
        ].map((each) =>
          each.evaluate((element) => element.getBoundingClientRect().y + window.scrollY),
        ),
      );
    // The page comes up into its place as it opens.
    await atRest(page);
    const before = await places();

    await start.click();
    const dialog = page.getByRole("dialog", { name: "アカウントを削除しますか？" });
    const confirm = dialog.getByRole("button", { name: "削除を予約する" });
    await dialog.getByLabel(/確認のため/).fill(target.handle);
    await dialog.getByLabel("いまのパスワード").fill("not my password");
    await confirm.click();
    await expect(dialog.getByText("パスワードが違います")).toBeVisible();
    await dialog.getByLabel("いまのパスワード").fill(PASSWORD);
    await confirm.click();
    await expect(dialog).toHaveCount(0);
    const scheduled = page.getByTestId("deletion-scheduled");
    await expect(scheduled).toContainText("に削除されます");
    await expect(scheduled).toContainText(/あと(29|30)日/);
    expectSamePlaces(await places(), before);

    // It is kept on the server: whoever comes back finds the date, and the way to keep the account.
    await signIn();
    await expect(scheduled).toContainText("に削除されます");
    await page.getByRole("button", { name: "削除を取り消す" }).click();
    await expect(start).toBeVisible();
    await expect(scheduled).toHaveCount(0);
    await signIn();
    await expect(start).toBeVisible();
    // There is still no session.
    await page.goto("/settings");
    await expect(page).toHaveURL(/\/login/);
  });

  test("a warned member appeals from the notice, once", async ({ page, request, me }) => {
    const admin = await adminAccount(request);
    const { action } = await rpc<{ action: { id: string } }>(
      request,
      `${USERS}/WarnUser`,
      { userId: me.userId, reason: "e2e: 言葉づかいについて" },
      admin,
    );
    await page.goto("/notifications");
    await page.getByRole("link", { name: /e2e: 言葉づかいについて/ }).click();
    await expect(page).toHaveURL(new RegExp(`/decisions/${action.id}$`));
    await expect(page.getByTestId("decision-state")).toHaveText("異議を申し立てられます");
    await page.getByLabel("もう一度確認してほしい理由").fill("e2e: 冗談でした");
    await page.getByRole("button", { name: "異議を申し立てる" }).click();
    await expect(page.getByTestId("decision-state")).toHaveText("異議を受け付けました");
    await expect(
      rpc(request, `${DECISIONS}/AppealDecision`, { decisionId: action.id, text: "もう一度" }, me),
    ).rejects.toMatchObject({ reason: "APPEAL_ALREADY_SENT" });
  });
});

test.describe("feature flags", () => {
  /** On narrow screens the flag list and the per-user check are two tabs; wide screens show both. */
  const show = async (page: Page, tab: "フラグ一覧" | "ユーザーで確認") => {
    if ((page.viewportSize()?.width ?? 0) < 1024)
      await page.getByRole("tab", { name: tab }).click();
  };
  /** The row of one flag in the "evaluate for a user" result. */
  const evaluation = (page: Page, name: string) =>
    page
      .getByRole("list", { name: "フラグの判定結果" })
      .getByRole("listitem")
      .filter({ hasText: name });

  test("a flag is created, evaluated for a user and switched off", async ({ page, request }) => {
    const admin = await asAdmin(page, request);
    const subject = await createAccount(request, "flag");
    const name = `e2e_flag_${tag()}`;

    try {
      await page.goto("/admin/flags");
      await page.getByRole("button", { name: "新しいフラグ" }).click();
      const create = page.getByRole("dialog");
      await create.getByLabel("フラグ名").fill("Not a valid name");
      await create.getByRole("button", { name: "作成する" }).click();
      await expect(create.getByText(/フラグ名は英字で始めて/)).toBeVisible();
      await create.getByLabel("フラグ名").fill(name);
      await create.getByLabel("説明").fill("e2e: 作ってすぐ消すフラグ");
      await create.getByRole("switch", { name: /有効にする/ }).click();
      // A share stands as typed, and is within its bounds once the field is left.
      const share = create.getByRole("textbox", { name: /^公開率/ });
      await share.fill("150");
      await expect(share).toHaveValue("150");
      await share.blur();
      await expect(share).toHaveValue("100");
      await create.getByRole("button", { name: "作成する" }).click();
      await expect(page.getByText("フラグを作成したよ！")).toBeVisible();
      await page.getByRole("searchbox", { name: "フラグ名でさがす" }).fill(name);
      await expect(page.getByText(name, { exact: true })).toBeVisible();

      // Enabled at 100%: on for everyone.
      await show(page, "ユーザーで確認");
      await page.getByRole("combobox", { name: "確認するユーザー" }).fill(subject.handle);
      await page.getByRole("option", { name: new RegExp(`@${subject.handle}`) }).click();
      await expect(evaluation(page, name).getByText("全員に公開中なのでオン")).toBeVisible();

      // Switched off in the list, the same check turns to "off".
      await show(page, "フラグ一覧");
      await page.getByRole("switch", { name: `${name} を有効にする` }).click();
      await expect(page.getByText(`${name} を無効にしたよ`)).toBeVisible();
      await show(page, "ユーザーで確認");
      await expect(evaluation(page, name).getByText("フラグが無効なのでオフ")).toBeVisible();
    } finally {
      await rpc(request, `${FLAGS}/DeleteFlag`, { name }, admin).catch(() => {});
    }
  });

  test("a flag's allow-list is edited by user search, and the flag is deleted", async ({
    page,
    request,
  }) => {
    const admin = await asAdmin(page, request);
    const subject = await createAccount(request, "allow");
    const name = `e2e_flag_${tag()}`;
    await rpc(
      request,
      `${FLAGS}/CreateFlag`,
      { name, description: "e2e: 許可リストのテスト", enabled: false },
      admin,
    );

    try {
      // Opened from an account's page, the check starts with that account: the flag is off for it.
      await page.goto(`/admin/flags?q=${name}&evaluate=${subject.userId}`);
      await expect(evaluation(page, name).getByText("フラグが無効なのでオフ")).toBeVisible();

      // On the allow-list, the account gets the flag even though it is switched off.
      await show(page, "フラグ一覧");
      await page.getByRole("button", { name: `${name} を編集` }).click();
      const edit = page.getByRole("dialog");
      await edit.getByRole("combobox", { name: "ユーザーを追加" }).fill(subject.handle);
      await edit.getByRole("option", { name: new RegExp(`@${subject.handle}`) }).click();
      await edit.getByRole("textbox", { name: "公開率（%）" }).fill("30");
      await edit.getByRole("button", { name: "保存する" }).click();
      await expect(page.getByText("フラグを更新したよ")).toBeVisible();
      await expect(page.getByText("30%")).toBeVisible();
      await show(page, "ユーザーで確認");
      await expect(
        evaluation(page, name).getByText("許可リストに入っているのでオン"),
      ).toBeVisible();

      await show(page, "フラグ一覧");
      await page.getByRole("button", { name: `${name} を削除` }).click();
      await page.getByRole("dialog").getByRole("button", { name: "削除する" }).click();
      await expect(page.getByText("フラグを削除したよ")).toBeVisible();
      await expect(page.getByText(name, { exact: true })).toHaveCount(0);
      expect(
        (await rpc<{ flags?: unknown[] }>(request, `${FLAGS}/ListFlags`, { query: name }, admin))
          .flags ?? [],
      ).toEqual([]);
    } finally {
      await rpc(request, `${FLAGS}/DeleteFlag`, { name }, admin).catch(() => {});
    }
  });
});

test.describe("announcements", () => {
  test("an announcement is written, published to the update log and taken back to draft", async ({
    page,
    request,
  }) => {
    const admin = await asAdmin(page, request);
    const title = `e2e お知らせ ${tag()}`;
    let id: string | undefined;

    try {
      await page.goto("/admin/announcements/new");

      // Japanese is required; English rides along.
      await page.getByRole("button", { name: "下書きを保存" }).click();
      const japanese = page.getByRole("region", { name: "日本語" });
      await expect(japanese.getByText("日本語のタイトルを1〜120文字で入力してね")).toBeVisible();
      await japanese.getByLabel("タイトル").fill(title);
      await japanese
        .getByLabel("本文")
        .fill("## 変更点\n\n- **速く**なったよ\n- [ヘルプ](https://tokuly.example/help)");
      await page
        .getByRole("region", { name: "English" })
        .getByLabel("タイトル")
        .fill(`${title} (EN)`);

      // The preview shows the article as readers will see it.
      const preview = page.getByRole("region", { name: "プレビュー" });
      await expect(preview.getByRole("heading", { name: title }).first()).toBeVisible();
      await expect(preview.getByRole("heading", { name: "変更点" })).toBeVisible();

      await page.getByRole("button", { name: "下書きを保存" }).click();
      await expect(page.getByText("下書きを保存したよ！")).toBeVisible();
      await expect(page).toHaveURL(/\/admin\/announcements\/[0-9a-f-]{36}$/);
      id = page.url().split("/").pop();
      const publishing = page.getByRole("region", { name: "公開", exact: true });
      await expect(publishing.getByText("下書き", { exact: true })).toBeVisible();

      // Publish now, without notifying anyone.
      await expect(publishing.getByRole("switch", { name: /みんなに通知する/ })).not.toBeChecked();
      await publishing.getByRole("button", { name: "今すぐ公開" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "今すぐ公開" }).click();
      await expect(page.getByText("公開したよ！")).toBeVisible();
      await expect(publishing.getByText("公開中", { exact: true })).toBeVisible();

      // Readers find it in the update log: the public page, then the list it sits in.
      await publishing.getByRole("link", { name: "公開ページを見る" }).click();
      await expect(page).toHaveURL((url) => url.pathname === `/announcements/${id}`);
      const article = page.getByRole("article");
      await expect(article.getByRole("heading", { level: 1, name: title })).toBeVisible();
      await expect(article.getByRole("link", { name: "ヘルプ" })).toHaveAttribute(
        "href",
        "https://tokuly.example/help",
      );
      await page.locator("[data-page-header]").getByRole("link", { name: "もどる" }).click();
      await expect(page).toHaveURL((url) => url.pathname === "/announcements");
      await expect(page.getByRole("link", { name: title, exact: true })).toBeVisible();

      // Unpublished, it is a draft again and gone from the update log.
      await page.goBack();
      await page.goBack();
      await expect(page).toHaveURL(new RegExp(`/admin/announcements/${id}$`));
      await publishing.getByRole("button", { name: "公開を取り下げる" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "下書きにもどす" }).click();
      await expect(page.getByText("下書きにもどしたよ")).toBeVisible();
      await expect(publishing.getByText("下書き", { exact: true })).toBeVisible();
      await expect(publishing.getByRole("link", { name: "公開ページを見る" })).toHaveCount(0);
      const listed = await rpc<{ announcements?: { id: string }[] }>(
        request,
        `${ANNOUNCEMENTS}/ListAnnouncements`,
        { page: { limit: 50 } },
      );
      expect((listed.announcements ?? []).map((announcement) => announcement.id)).not.toContain(id);
    } finally {
      if (id)
        await rpc(request, `${ANNOUNCEMENTS}/DeleteAnnouncement`, { id }, admin).catch(() => {});
    }
  });

  test("a header image is uploaded, previewed, saved with the announcement and removed again", async ({
    page,
    request,
  }) => {
    const admin = await asAdmin(page, request);
    const created = await rpc<{ announcement: { id: string } }>(
      request,
      `${ANNOUNCEMENTS}/CreateAnnouncement`,
      { title: { ja: `e2e 画像 ${tag()}` }, body: { ja: "ヘッダー画像つき" } },
      admin,
    );
    const id = created.announcement.id;
    const image = () =>
      rpc<{ announcement: { image?: { url?: string } } }>(
        request,
        `${ANNOUNCEMENTS}/GetManagedAnnouncement`,
        { id },
        admin,
      ).then((response) => response.announcement.image?.url);

    try {
      await page.goto(`/admin/announcements/${id}`);
      const preview = page.getByRole("region", { name: "プレビュー" });
      await expect(preview.getByRole("article").first()).toBeVisible();
      await expect(preview.getByRole("img")).toHaveCount(0);

      // The upload goes through the media service; the preview shows the image once it is processed.
      await page.getByLabel("画像を選ぶ").setInputFiles({
        name: "header.png",
        mimeType: "image/png",
        buffer: solidPng(640, 280, [124, 92, 255]),
      });
      await keepAsIs(page);
      await expect(page.getByRole("button", { name: "画像を変える" })).toBeVisible({
        timeout: 30_000,
      });
      await expect(preview.locator("img").first()).toBeVisible();
      await page.getByRole("button", { name: "保存する" }).click();
      await expect(page.getByText("保存したよ", { exact: true })).toBeVisible();
      expect(await image()).toMatch(/^https?:\/\//);

      await page.getByRole("button", { name: "画像を外す" }).click();
      await expect(preview.locator("img")).toHaveCount(0);
      await page.getByRole("button", { name: "保存する" }).click();
      await expect(page.getByRole("button", { name: "保存する" })).toBeDisabled();
      await expect.poll(image).toBeUndefined();
    } finally {
      await rpc(request, `${ANNOUNCEMENTS}/DeleteAnnouncement`, { id }, admin).catch(() => {});
    }
  });

  test("a draft is scheduled, unscheduled and deleted", async ({ page, request }) => {
    const admin = await asAdmin(page, request);
    const title = `e2e 予約 ${tag()}`;
    const created = await rpc<{ announcement: { id: string } }>(
      request,
      `${ANNOUNCEMENTS}/CreateAnnouncement`,
      { title: { ja: title }, body: { ja: "あとで公開します" } },
      admin,
    );
    const id = created.announcement.id;

    try {
      // Found among the drafts of the staff list.
      await page.goto("/admin/announcements?status=draft");
      await page.getByRole("link", { name: title, exact: true }).click();
      await expect(page).toHaveURL(new RegExp(`/admin/announcements/${id}$`));
      const publishing = page.getByRole("region", { name: "公開", exact: true });
      await publishing.getByLabel("公開する日時").fill("2099-01-02T09:30");
      await publishing.getByRole("button", { name: "この日時に予約" }).click();
      const confirm = page.getByRole("dialog");
      await expect(confirm.getByText(/2099\/01\/02 9:30 に公開されるよ/)).toBeVisible();
      await confirm.getByRole("button", { name: "この日時に予約" }).click();
      // More than a year ahead is refused by the server, and said so.
      await expect(page.getByText("公開日時は1年以内にしてね")).toBeVisible();
      await confirm.getByRole("button", { name: "キャンセル" }).click();

      const soon = new Date(Date.now() + 3 * 86_400_000);
      const local = `${soon.getFullYear()}-${String(soon.getMonth() + 1).padStart(2, "0")}-${String(soon.getDate()).padStart(2, "0")}T09:30`;
      await publishing.getByLabel("公開する日時").fill(local);
      await publishing.getByRole("button", { name: "この日時に予約" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "この日時に予約" }).click();
      await expect(page.getByText("公開を予約したよ")).toBeVisible();
      await expect(publishing.getByText("予約済み", { exact: true })).toBeVisible();
      await expect(publishing.getByText("公開予定")).toBeVisible();

      // Not visible to readers until then.
      const listed = await rpc<{ announcements?: { id: string }[] }>(
        request,
        `${ANNOUNCEMENTS}/ListAnnouncements`,
        { page: { limit: 50 } },
      );
      expect((listed.announcements ?? []).map((announcement) => announcement.id)).not.toContain(id);

      await publishing.getByRole("button", { name: "予約を取り消す" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "下書きにもどす" }).click();
      await expect(publishing.getByText("下書き", { exact: true })).toBeVisible();

      // Deleting removes it for good and returns to the list.
      await publishing.getByRole("button", { name: "削除する" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "削除する" }).click();
      await expect(page.getByText("お知らせを削除したよ")).toBeVisible();
      await expect(page).toHaveURL(/\/admin\/announcements$/);
      await expect(
        rpc(request, `${ANNOUNCEMENTS}/GetManagedAnnouncement`, { id }, admin),
      ).rejects.toMatchObject({ reason: "ANNOUNCEMENT_NOT_FOUND" });
    } finally {
      await rpc(request, `${ANNOUNCEMENTS}/DeleteAnnouncement`, { id }, admin).catch(() => {});
    }
  });
});

test.describe("moderation", () => {
  test("a queue with nothing waiting says so, with its filters in the address", async ({
    page,
    request,
  }) => {
    await asAdmin(page, request);
    const quiet = await createAccount(request, "quiet");

    // From an account's page: the cases about that account's content. A fresh account has none.
    await page.goto(`/admin/users/${quiet.userId}`);
    await page.getByRole("link", { name: "このユーザーのケース" }).click();
    await expect(page).toHaveURL(new RegExp(`/admin/moderation\\?owner=${quiet.userId}`));
    await expect(page.getByText("対応待ちのケースはないよ")).toBeVisible();

    await page.getByRole("radio", { name: "解決済み" }).click();
    await expect(page).toHaveURL(/status=resolved/);
    await expect(page.getByText("解決済みのケースはまだないよ")).toBeVisible();

    await page.getByLabel("通報理由").selectOption({ label: "スパム" });
    await page.getByLabel("担当", { exact: true }).selectOption({ label: "自分が担当" });
    await expect(page).toHaveURL(/category=1/);
    await expect(page).toHaveURL(/assignee=mine/);
    await expect(page.getByText("解決済みのケースはまだないよ")).toBeVisible();
  });

  test("content is taken down by reference and the action lands in the moderation log", async ({
    page,
    request,
  }) => {
    const admin = await asAdmin(page, request);
    const suffix = tag();
    const reason = `e2e: 規約違反のため ${suffix}`;
    const note = `e2e: 直接削除のテスト ${suffix}`;
    const subjectId = crypto.randomUUID();

    await page.goto("/admin/moderation");
    await page.getByRole("button", { name: "コンテンツを直接削除" }).click();
    const dialog = page.getByRole("dialog");

    // Both the reference and the reason for the owner are required.
    await dialog.getByRole("button", { name: "削除する" }).click();
    await expect(dialog.getByText("理由を入力してね")).toBeVisible();
    await expect(dialog.getByText("対象の種類とIDを入力してね")).toBeVisible();

    // Something that is not an ID of anything is refused by the server.
    await dialog.getByLabel("対象の種類").selectOption({ label: "ノート" });
    await dialog.getByLabel("対象のID").fill("not-an-id");
    await dialog.getByLabel("ユーザーに伝える理由").fill(reason);
    await dialog.getByRole("button", { name: "削除する" }).click();
    await expect(
      page.getByText("対象が見つからないよ。非公開のコンテンツはUUIDで指定してね"),
    ).toBeVisible();

    await dialog.getByLabel("対象のID").fill(subjectId);
    await dialog.getByLabel("内部メモ").fill(note);
    await dialog.getByRole("button", { name: "削除する" }).click();
    await expect(page.getByText("コンテンツを削除したよ")).toBeVisible();
    await expect(dialog).toHaveCount(0);

    await page.getByRole("link", { name: "対応ログ" }).click();
    await expect(page).toHaveURL(/\/admin\/moderation\/log$/);
    await page.getByLabel("対応", { exact: true }).selectOption({ label: "コンテンツを削除" });
    await expect(page.getByText(reason)).toBeVisible();
    await expect(page.getByText(note)).toBeVisible();

    const log = await rpc<{ actions?: { subject?: { id: string }; reason: string }[] }>(
      request,
      `${MODERATION}/ListModerationActions`,
      { moderatorId: admin.userId, kind: "MODERATION_ACTION_KIND_REMOVE_CONTENT" },
      admin,
    );
    expect((log.actions ?? []).find((action) => action.reason === reason)?.subject?.id).toBe(
      subjectId,
    );
  });

  test("a reported account becomes a case that is taken, annotated, resolved and reopened", async ({
    page,
    request,
    server,
  }) => {
    const admin = await asAdmin(page, request);
    const owner = await createAccount(request, "reported");
    const reporter = await createAccount(request, "reporter");
    const text = `e2e: なりすましだと思います ${tag()}`;

    // Cases come from reports filed through the engagement domain.
    await rpc(
      request,
      "tokuly.engagement.v1.ReportService/CreateReport",
      {
        subject: { type: "SUBJECT_TYPE_USER", id: owner.userId },
        category: "REPORT_CATEGORY_IMPERSONATION",
        text,
      },
      reporter,
    );
    let caseId = "";
    await expect(async () => {
      const queue = await rpc<{ cases?: { id: string }[] }>(
        request,
        `${MODERATION}/ListCases`,
        { ownerId: owner.userId },
        admin,
      );
      caseId = queue.cases?.[0]?.id ?? "";
      expect(caseId).not.toBe("");
    }).toPass({ timeout: 20_000 });

    await page.goto(`/admin/moderation?owner=${owner.userId}`);
    // The row also links to the reported account; the case is the link that leads to it.
    await page.locator(`a[href*="/admin/moderation/${caseId}"]`).first().click();
    await expect(page).toHaveURL(new RegExp(`/admin/moderation/${caseId}`));
    await expect(page.getByRole("region", { name: /^通報/ }).getByText(text)).toBeVisible();

    const assignment = page.getByRole("region", { name: "担当", exact: true });
    const take = assignment.getByRole("button", { name: "自分が担当する" });
    const someone = assignment.getByRole("button", { name: "ほかの人に任せる" });
    const before = await someone.evaluate((button) => (button as HTMLElement).offsetTop);
    await pressFocused(take);
    await expect(assignment.getByText(`@${admin.handle}`)).toBeVisible();
    // The same button gives it back, and the one beside it has not moved.
    await expect(assignment.getByRole("button", { name: "担当を外す" })).toBeFocused();
    expect(await someone.evaluate((button) => (button as HTMLElement).offsetTop)).toBe(before);

    const notes = page.getByRole("region", { name: "メモ" });
    await notes.getByLabel("メモを追加").fill("e2e: プロフィールを確認した");
    await notes.getByRole("button", { name: "メモを追加" }).click();
    await expect(notes.getByText("e2e: プロフィールを確認した")).toBeVisible();

    const resolve = page.getByRole("region", { name: "このケースを解決する" });
    await resolve.getByRole("radio", { name: /^警告/ }).click();
    await resolve.getByLabel("ユーザーに伝える理由").fill("e2e: 他の人になりすまさないでね");
    await resolve.getByRole("button", { name: "この内容で解決する" }).click();
    const said = await holdAnswers(server, "tokuly.admin.v1.ModerationService/ResolveCase");
    const question = page.getByRole("dialog");
    const yes = question.getByRole("button", { name: "解決する" });
    await yes.click();
    await expect.poll(said.held).toBe(1);
    await expect(yes).toHaveAttribute("aria-busy", "true");
    await said.release();
    await expect(question).toHaveCount(0);
    await expect(page.getByText("ケースを解決したよ！")).toBeVisible();
    await expect(
      page.getByRole("region", { name: "対応結果" }).getByText("警告", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole("region", { name: "対応履歴" }).getByText("e2e: 他の人になりすまさないでね"),
    ).toBeVisible();

    await page.getByRole("button", { name: "ケースを再オープン" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "再オープンする" }).click();
    await expect(page.getByText("ケースをキューにもどしたよ")).toBeVisible();
    await expect(page.getByRole("region", { name: "このケースを解決する" })).toBeVisible();

    // A suspension from a case offers the owner's addresses, as one from the account's page does.
    await resolve.getByRole("radio", { name: /^一時停止/ }).click();
    await resolve.getByLabel("ユーザーに伝える理由").fill("e2e: くり返しのなりすまし");
    await resolve.getByRole("button", { name: "この内容で解決する" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "解決する" }).click();
    const offer = page.getByRole("dialog", {
      name: `@${owner.handle} さんが使ったアドレスもブロックする？`,
    });
    await offer.getByRole("button", { name: "しない" }).click();
    await expect(offer).toHaveCount(0);
  });

  test("a case about a comment its author edited and deleted shows the moderator every version", async ({
    page,
    request,
  }) => {
    const admin = await asAdmin(page, request);
    const author = await createAccount(request, "author");
    const reporter = await createAccount(request, "reader");
    await befriend(request, author, reporter);
    // A plan takes comments (a note would not: its comments are its replies).
    const day = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(
      new Date(Date.now() + 2 * 86_400_000),
    );
    const { plan } = await rpc<{ plan: { id: string } }>(
      request,
      "tokuly.plans.v1.PlanService/CreatePlan",
      {
        title: `e2e: ごはん ${tag()}`,
        emoji: "🍜",
        time: { startDate: day, timeZone: "Asia/Tokyo" },
        inviteeIds: [reporter.userId],
      },
      author,
    );
    const hurtful = `e2e: ひどいことば ${tag()}`;
    const COMMENTS = "tokuly.engagement.v1.CommentService";
    const { comment } = await rpc<{ comment: { id: string } }>(
      request,
      `${COMMENTS}/CreateComment`,
      { subject: { type: "SUBJECT_TYPE_PLAN", id: plan.id }, text: hurtful },
      author,
    );
    await rpc(
      request,
      `${COMMENTS}/UpdateComment`,
      { commentId: comment.id, text: "ごめんね" },
      author,
    );
    await rpc(request, `${COMMENTS}/DeleteComment`, { commentId: comment.id }, author);
    const filed = await rpc<{ report: { subjectTitle: string } }>(
      request,
      "tokuly.engagement.v1.ReportService/CreateReport",
      {
        subject: { type: "SUBJECT_TYPE_COMMENT", id: comment.id },
        category: "REPORT_CATEGORY_HARASSMENT",
      },
      reporter,
    );
    // The reporter's copy says what it was, not what it said.
    expect(filed.report.subjectTitle).toBe("コメント");
    let caseId = "";
    await expect(async () => {
      const queue = await rpc<{ cases?: { id: string; subject?: { id: string } }[] }>(
        request,
        `${MODERATION}/ListCases`,
        { ownerId: author.userId },
        admin,
      );
      caseId = queue.cases?.find((item) => item.subject?.id === comment.id)?.id ?? "";
      expect(caseId).not.toBe("");
    }).toPass({ timeout: 20_000 });

    await page.goto(`/admin/moderation/${caseId}`);
    const reported = page.getByTestId("reported-content");
    await expect(reported).toContainText("通報された内容");
    await expect(reported).toContainText(`[2版] ${hurtful} → ごめんね`);
  });

  test("the author of an anonymous post is hidden from a moderator who reported it, and shown to one who did not", async ({
    page,
    request,
  }) => {
    test.setTimeout(120_000);
    const admin = await adminAccount(request);
    const moderator = async (name: string) => {
      const account = await createAccount(request, name);
      await rpc(
        request,
        `${USERS}/SetUserRoles`,
        { userId: account.userId, roles: ["moderator"], note: "e2e" },
        admin,
      );
      return refreshAccount(request, account);
    };
    const author = await createAccount(request, "anon");
    const reporting = await moderator("repmod");
    const neutral = await moderator("neutral");

    // An anonymous channel takes posts once five members can write in it.
    const COMMUNITY = "tokuly.community.v1.CommunityService";
    const BOARD = "tokuly.community.v1.CommunityBoardService";
    const handle = `e2e${tag()}`;
    const community = await rpc<{ community: { id: string } }>(
      request,
      `${COMMUNITY}/CreateCommunity`,
      {
        name: `匿名テスト ${handle}`,
        handle,
        category: "COMMUNITY_CATEGORY_CLUB",
        visibility: "COMMUNITY_VISIBILITY_PUBLIC",
        schoolName: "東高校",
      },
      author,
    );
    const communityId = community.community.id;
    await rpc(request, `${COMMUNITY}/JoinCommunity`, { communityId }, reporting);
    for (let member = 0; member < 4; member++)
      await rpc(
        request,
        `${COMMUNITY}/JoinCommunity`,
        { communityId },
        await createAccount(request, "member"),
      );
    const channel = await rpc<{ channel: { id: string } }>(
      request,
      `${BOARD}/CreateChannel`,
      { communityId, name: "ないしょ", anonymous: true },
      author,
    );
    const title = `ひみつの話 ${handle}`;
    const thread = await rpc<{ thread: { id: string } }>(
      request,
      `${BOARD}/CreateThread`,
      { channelId: channel.channel.id, title, body: "だれにも言わないで" },
      author,
    );
    await rpc(
      request,
      "tokuly.engagement.v1.ReportService/CreateReport",
      {
        subject: { type: "SUBJECT_TYPE_COMMUNITY_THREAD", id: thread.thread.id },
        category: "REPORT_CATEGORY_HARASSMENT",
        text: "e2e",
      },
      reporting,
    );
    let caseId = "";
    await expect(async () => {
      const queue = await rpc<{ cases?: { id: string; subject?: { id: string } }[] }>(
        request,
        `${MODERATION}/ListCases`,
        {},
        neutral,
      );
      caseId =
        queue.cases?.find((candidate) => candidate.subject?.id === thread.thread.id)?.id ?? "";
      expect(caseId).not.toBe("");
    }).toPass({ timeout: 20_000 });

    // The moderator who reported it: told to leave it to someone else, with nothing to resolve it with.
    await signInAs(page, reporting);
    await page.goto(`/admin/moderation/${caseId}`);
    await expect(page.getByTestId("case-conflict")).toContainText(
      "このケースは、ほかのモデレーターにおまかせ",
    );
    await expect(page.getByTestId("owner-withheld")).toHaveText("あなたには表示されないよ");
    await expect(page.getByTestId("resolve-conflict")).toBeVisible();
    await expect(page.getByRole("radiogroup", { name: "このケースを解決する" })).toHaveCount(0);
    await expect(page.getByRole("main")).not.toContainText(`@${author.handle}`);

    // A moderator who has nothing to do with it sees who wrote it, and can act.
    await signInAs(page, neutral);
    await page.goto(`/admin/moderation/${caseId}`);
    await expect(page.getByRole("main")).toContainText(`@${author.handle}`);
    await expect(page.getByTestId("case-conflict")).toHaveCount(0);
    await expect(page.getByRole("radiogroup", { name: "このケースを解決する" })).toBeVisible();
    // Each such look is on record.
    const audit = await rpc<{ entries?: { action: string; targetId: string }[] }>(
      request,
      "tokuly.admin.v1.SystemService/ListAuditLog",
      { actorId: neutral.userId },
      admin,
    );
    expect(
      (audit.entries ?? []).filter(
        (entry) => entry.action === "case.author_revealed" && entry.targetId === caseId,
      ).length,
    ).toBeGreaterThan(0);
  });

  test("a moderator opening a case about themselves is told so, without reports or notes", async ({
    page,
    request,
  }) => {
    const admin = await adminAccount(request);
    const account = await createAccount(request, "selfmod");
    await rpc(
      request,
      `${USERS}/SetUserRoles`,
      { userId: account.userId, roles: ["moderator"], note: "e2e" },
      admin,
    );
    const moderator = await refreshAccount(request, account);
    const reporter = await createAccount(request, "selfrep");
    const text = `e2e: このモデレーターに絡まれた ${tag()}`;
    await rpc(
      request,
      "tokuly.engagement.v1.ReportService/CreateReport",
      {
        subject: { type: "SUBJECT_TYPE_USER", id: moderator.userId },
        category: "REPORT_CATEGORY_HARASSMENT",
        text,
      },
      reporter,
    );
    let caseId = "";
    await expect(async () => {
      const queue = await rpc<{ cases?: { id: string }[] }>(
        request,
        `${MODERATION}/ListCases`,
        { ownerId: moderator.userId },
        admin,
      );
      caseId = queue.cases?.[0]?.id ?? "";
      expect(caseId).not.toBe("");
    }).toPass({ timeout: 20_000 });

    await signInAs(page, moderator);
    await page.goto(`/admin/moderation/${caseId}`);
    await expect(page.getByTestId("case-conflict")).toContainText("あなた自身");
    await expect(page.getByTestId("resolve-conflict")).toContainText("あなたについてのケース");
    await expect(page.getByRole("region", { name: /^通報/ })).toHaveCount(0);
    await expect(page.getByRole("region", { name: "メモ" })).toHaveCount(0);
    await expect(page.getByRole("region", { name: "担当", exact: true })).toHaveCount(0);
    await expect(page.getByRole("main")).not.toContainText(text);
    await expect(page.getByRole("main")).not.toContainText(`@${reporter.handle}`);
  });
});

test.describe("sign-up blocks", () => {
  test("a mail domain is blocked, a sign-up from it reads so, and lifting it lets people in", async ({
    page,
    request,
    browser,
    baseURL,
  }) => {
    const admin = await asAdmin(page, request);
    const domain = `${tag()}-blocked.example`;
    await page.goto("/admin");
    const nav = consoleNav(page).getByRole("link", { name: "登録のブロック" });
    await nav.click();
    await expect(page).toHaveURL(/\/admin\/blocks$/);

    await page.getByRole("button", { name: "ブロックを追加" }).click();
    const create = page.getByRole("dialog");
    await create.getByRole("button", { name: "ブロックする", exact: true }).click();
    await expect(create.getByText("理由を入力してね")).toBeVisible();
    // A subdomain is typed; what is blocked is the domain somebody registered.
    await create.getByLabel("IPアドレス・範囲・メールのドメイン").fill(`Mail.${domain}`);
    await create.getByLabel("ブロックする期間").selectOption({ label: "7日" });
    await create.getByLabel("理由").fill("e2e: 何度も登録しなおすため");
    await create.getByRole("button", { name: "ブロックする", exact: true }).click();
    await expect(page.getByText(`${domain} をブロックしたよ`)).toBeVisible();
    const block = page.locator("tr, li").filter({ has: page.getByText(domain, { exact: true }) });
    await expect(block.getByText("e2e: 何度も登録しなおすため")).toBeVisible();

    const visitorContext = await browser.newContext({ baseURL, locale: "ja-JP" });
    const signUp = (email: string) =>
      rpc(visitorContext.request, "tokuly.identity.v1.AuthService/SignUp", {
        email,
        password: PASSWORD,
        handle: `blk_${tag()}`,
        displayName: "blocked",
        birthdate: "2000-04-02",
        acceptTerms: true,
      });
    await expect(signUp(`someone@${domain}`)).rejects.toMatchObject({
      reason: "EMAIL_DOMAIN_BLOCKED",
    });
    await expect(async () => {
      await page.reload();
      await expect(block.getByText("登録 1 回")).toBeVisible({ timeout: 2_000 });
    }).toPass();

    await block.getByRole("button", { name: `${domain} のブロックを解除` }).click();
    await page.getByRole("dialog").getByRole("button", { name: "解除する" }).click();
    await expect(page.getByText("ブロックを解除したよ")).toBeVisible();
    await expect(block).toHaveCount(0);
    await signUp(`someone@${domain}`);
    await visitorContext.close();
    await page.getByRole("radio", { name: "終わったもの" }).click();
    await expect(page).toHaveURL(/ended=true/);
    await expect(block.getByText(`@${admin.handle}`).first()).toBeVisible();
  });

  test("blocking one's own mail domain takes a second press that names it", async ({
    page,
    request,
  }) => {
    await asAdmin(page, request);
    await page.goto("/admin/blocks");
    await page.getByRole("button", { name: "ブロックを追加" }).click();
    const create = page.getByRole("dialog");
    // The admin's own address is at a subdomain of it.
    await create.getByLabel("IPアドレス・範囲・メールのドメイン").fill("tokuly.test");
    await create.getByLabel("理由").fill("e2e");
    await create.getByRole("button", { name: "ブロックする", exact: true }).click();
    await expect(create.getByRole("alert")).toContainText("あなたのメールアドレスのドメイン");
    await expect(create.getByRole("button", { name: "それでもブロックする" })).toBeVisible();
    // Another target is another question. (Every test's accounts are at this domain: it stays open.)
    await create.getByLabel("IPアドレス・範囲・メールのドメイン").fill("tokuly.tes");
    await expect(create.getByRole("alert")).toHaveCount(0);
    await create.getByRole("button", { name: "キャンセル" }).click();
    await expect(create).toHaveCount(0);
  });

  test("a suspended account's addresses are shown after asking, with a warning at one's own", async ({
    page,
    request,
  }) => {
    const admin = await asAdmin(page, request);
    const target = await createAccount(request, "addr");
    await rpc(
      request,
      `${USERS}/SuspendUser`,
      { userId: target.userId, reason: "e2e", permanent: true },
      admin,
    );
    const { addresses } = await rpc<{ addresses: { address: string }[] }>(
      request,
      `${ACCESS_BLOCKS}/ListSuspendedUserAddresses`,
      { userId: target.userId },
      admin,
    );
    const address = addresses[0]?.address ?? "";

    await page.goto(`/admin/users/${target.userId}`);
    await page.getByRole("button", { name: "使ったアドレスをブロック" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "アドレスを見る" }).click();
    const list = dialog.getByRole("list", { name: "ログインに使ったアドレス" });
    await expect(list.getByRole("listitem")).toHaveCount(1);
    await expect(list.getByText(address)).toBeVisible();
    // Other tests sign up from here too, and so does the admin: it is not chosen by itself.
    const choice = list.getByRole("checkbox");
    await expect(choice).not.toBeChecked();
    await expect(dialog.getByRole("button", { name: "ブロックする", exact: true })).toBeDisabled();
    await choice.check();
    await dialog.getByRole("button", { name: "ブロックする", exact: true }).click();
    await expect(dialog.getByRole("alert")).toContainText("いまのあなたのアドレス");
    // Not pressed again: it would close sign-ups for every other test.
    await dialog.getByRole("button", { name: "キャンセル" }).click();
    await expect(dialog).toHaveCount(0);
  });
});

test.describe("audit log", () => {
  test("lists what staff did, filtered by action and account, with the change spelled out", async ({
    page,
    request,
  }) => {
    const admin = await asAdmin(page, request);
    const earlier = await createAccount(request, "audit");
    const target = await createAccount(request, "audit");
    const note = `e2e: 本人確認ずみ ${tag()}`;
    await rpc(
      request,
      `${USERS}/SetUserVerified`,
      { userId: target.userId, verified: true, note },
      admin,
    );
    await rpc(
      request,
      `${USERS}/WarnUser`,
      { userId: target.userId, reason: "e2e: 監査ログ用の警告" },
      admin,
    );
    // Looking into somebody's wallet is on record too, and how often.
    for (const _ of [1, 2])
      await rpc(
        request,
        "tokuly.wallet.v1.WalletAdminService/GetUserWallet",
        { userId: target.userId },
        admin,
      );

    // From the account's page: everything that affected this account.
    await page.goto(`/admin/users/${target.userId}`);
    await page.getByRole("link", { name: "監査ログを見る" }).click();
    await expect(page).toHaveURL(new RegExp(`/admin/audit\\?targetUser=${target.userId}`));
    await expect(page.getByText("user.verified_changed")).toBeVisible();
    await expect(page.getByText("user.warned")).toBeVisible();
    await expect(page.getByText("wallet.viewed").first()).toBeVisible();
    // One entry an hour: the hour may turn between the two.
    await expect(
      page.getByText(/^2回、最後は/).or(page.getByText("wallet.viewed").nth(1)),
    ).toBeVisible();
    await expect(page.getByText("ウォレットを表示", { exact: true }).last()).toBeVisible();

    // Narrowed to one action, the other entry leaves.
    await page.getByLabel("操作", { exact: true }).selectOption("user.verified_changed");
    await expect(page).toHaveURL(/action=user\.verified_changed/);
    await expect(page.getByText("user.warned")).toHaveCount(0);
    await expect(page.getByText(note).first()).toBeVisible();

    // Expanded, the entry shows what changed.
    await page.getByRole("button", { name: "user.verified_changed の詳細を開く" }).click();
    const change = page
      .getByRole("table", { name: "詳細" })
      .getByRole("row")
      .filter({ hasText: "verified" });
    await expect(change.getByRole("cell").nth(0)).toHaveText("false");
    await expect(change.getByRole("cell").nth(1)).toHaveText("true");

    // A window that ends in the past holds nothing.
    await page.getByLabel("この日時まで").fill("2001-01-01T00:00");
    await expect(page.getByText("この条件の記録はないよ")).toBeVisible();
    await page.getByRole("button", { name: "絞り込みをリセット" }).click();
    await expect(page).toHaveURL(/\/admin\/audit$/);
    await expect(page.getByText("この条件の記録はないよ")).toHaveCount(0);

    // The account pickers: Escape closes the list, Enter picks the first account.
    const picker = page.getByRole("combobox", { name: "対象ユーザー" });
    await picker.fill(target.handle);
    const accounts = page.getByRole("listbox", { name: "対象ユーザー" });
    await expect(accounts.getByRole("option", { name: new RegExp(target.handle) })).toBeVisible();
    await expect(picker).toHaveAttribute("aria-expanded", "true");
    await picker.press("Escape");
    await expect(accounts).toHaveCount(0);
    await expect(picker).toHaveAttribute("aria-expanded", "false");
    await picker.press("Space");
    await expect(accounts.getByRole("option", { name: new RegExp(target.handle) })).toBeVisible();
    await picker.press("Backspace");
    // The Enter that confirms a Japanese conversion, as Safari sends it after the conversion has
    // ended (not composing any more, keyCode 229): it picks nobody.
    await picker.evaluate((input) => {
      const enter = new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true });
      Object.defineProperty(enter, "keyCode", { value: 229 });
      input.dispatchEvent(enter);
    });
    await expect(accounts.getByRole("option", { name: new RegExp(target.handle) })).toBeVisible();
    await expect(page).not.toHaveURL(/targetUser=/);
    await picker.press("Enter");
    await expect(page).toHaveURL(new RegExp(`targetUser=${target.userId}`));

    // Typed fast, with Enter before the list has caught up: the account typed, not the first one of
    // the list that was still there.
    await page.getByRole("button", { name: "絞り込みをリセット" }).click();
    await picker.click();
    await expect(accounts.getByRole("option").first()).toBeVisible();
    await picker.fill(earlier.handle);
    await picker.press("Enter");
    await expect(page).toHaveURL(new RegExp(`targetUser=${earlier.userId}`));
  });

  test("a table wider than the page scrolls to its last column", async ({
    page,
    request,
  }, info) => {
    test.skip(info.project.name === "phone", "a phone has cards, no table");
    await asAdmin(page, request);
    await page.setViewportSize({ width: 1024, height: 740 });
    await page.goto("/admin/audit");
    const last = page.getByRole("columnheader", { name: "理由・メモ" });
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport({ ratio: 1 });
    // The page itself stays where it is.
    expect(await page.evaluate(() => document.documentElement.scrollLeft)).toBe(0);
  });

  test("names the community a moderator looked into without being a member", async ({
    page,
    request,
  }) => {
    const [admin, owner] = [await asAdmin(page, request), await createAccount(request, "owner")];
    const community = await createCommunity(request, owner, { visibility: "HIDDEN" });
    await rpc(
      request,
      "tokuly.community.v1.CommunityService/ListMembers",
      { communityId: community.id },
      admin,
    );
    await page.goto(`/admin/audit?actor=${admin.userId}`);
    const action = page.getByLabel("操作", { exact: true });
    await action.selectOption({ label: "メンバーやイベントの参加者を表示" });
    await expect(page).toHaveURL(/action=community\.members_viewed/);
    await expect(page.getByText("community.members_viewed").first()).toBeVisible();
    // Until the narrowed list is there the whole one stands, where the same call has an entry for the community itself.
    await expect(page.getByText("community.viewed", { exact: true })).toHaveCount(0);
    await expect(page.getByText(community.name)).toBeVisible();
  });
});
