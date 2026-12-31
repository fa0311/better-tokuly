import { type Outside, outside } from "@tokuly/miniapp/outside";
import { createCommunity, createThread, firstChannelId, join } from "./communities";
import { approvedMiniApp, asSeen, directWith, frameOf, frameTakesInput } from "./mini-apps";
import { befriend, createAccount, expect, rpc, signInAs, test } from "./support";

/**
 * The samples an outside developer starts from, built against the SDK as npm
 * would hand it out and opened in Tokuly.
 */
test.describe("sample mini apps", () => {
  let world: Outside;
  test.beforeAll(async () => {
    world = await outside();
  });
  test.afterAll(() => world?.remove());

  test("find a date: days go to the chat, a friend answers, the card has both answers @stand-in", async ({
    page,
    browser,
    request,
    me,
    baseURL,
  }, testInfo) => {
    const site = asSeen(await world.serve("dates", [new URL(baseURL ?? "").origin]));
    try {
      const appId = await approvedMiniApp(request, site, {
        path: "/",
        scopes: ["profile", "plans:write"],
        name: "日程調整",
      });
      const yui = await createAccount(request, "yui");
      await befriend(request, me, yui);
      const conversationId = await directWith(request, me, yui);
      const query = `c=${conversationId}&o=${encodeURIComponent(site.origin)}`;

      await page.goto(`/miniapps/${appId}?${query}`);
      const mine = frameOf(page);
      await expect(mine.locator("#send")).toBeDisabled();
      await frameTakesInput(page);
      await mine.getByLabel("なにをする？").fill("カラオケ");
      const days = mine.locator("#days button");
      await days.nth(1).click();
      await days.nth(3).click();
      await page.screenshot({ path: testInfo.outputPath("ask.png") });
      await mine.locator("#send").click();
      const preview = page.getByRole("dialog").getByTestId("mini-app-share-preview");
      await expect(preview).toContainText("ぜんぶ行けない");
      await expect(preview.getByRole("link")).toHaveCount(0);
      await page.screenshot({ path: testInfo.outputPath("share.png") });
      await page.getByRole("dialog").getByRole("button", { name: "送る" }).click();
      await expect(mine.locator("#status")).toHaveText("送ったよ！");

      const theirs = await (await browser.newContext()).newPage();
      await signInAs(theirs, yui);
      await theirs.goto(`/chat/${conversationId}`);
      const card = theirs.getByTestId("mini-app-posted-card");
      await expect(card).toHaveAttribute("data-state", "open");
      await expect(card).toContainText("日程調整: カラオケ");
      await theirs.screenshot({ path: testInfo.outputPath("card.png") });
      // The button opens the page with the answer in: 行ける on both days, of which the second is taken back.
      await card.getByRole("link", { name: "ぜんぶ行ける" }).click();
      const opened = frameOf(theirs);
      await expect(opened.getByRole("heading")).toContainText("カラオケ");
      await expect(opened.locator("#own button")).toHaveText([/○$/, /○$/]);
      await frameTakesInput(theirs);
      await opened.locator("#own button").last().click();
      await opened.locator("#own button").last().click();
      await expect(opened.locator("#own button").last()).toContainText("×");
      await opened.locator("#send").click();
      const consent = theirs.getByRole("dialog");
      await consent.getByRole("button", { name: "許可する" }).click();
      await theirs.getByRole("dialog").getByRole("button", { name: "送る", exact: true }).click();
      await expect(opened.locator("#status")).toHaveText("送ったよ！");
      await theirs.screenshot({ path: testInfo.outputPath("answered.png") });
      await theirs.context().close();

      await page.goto(`/chat/${conversationId}`);
      await expect(page.getByTestId("mini-app-posted-card")).toHaveCount(2);
      await page.getByTestId("mini-app-posted-card").last().getByRole("link").first().click();
      await expect(mine.locator("#answers")).toContainText("yui");
      await expect(mine.locator("#answers")).toContainText("○ ×");

      // The page has no server: it gets a token itself and writes the plan through the API.
      await frameTakesInput(page);
      await mine.getByRole("button", { name: "この日で予定をつくる" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "許可する" }).click();
      await expect(mine.locator("#status")).toHaveText("予定をつくったよ！");
      await page.screenshot({ path: testInfo.outputPath("planned.png") });
      const { plans = [] } = await rpc<{ plans?: { title: string }[] }>(
        request,
        "tokuly.plans.v1.PlanService/ListPlans",
        {},
        me,
      );
      expect(plans.map(({ title }) => title)).toEqual(["カラオケ"]);

      // Near me: Tokuly asks for the place, this once, and hands it to the page.
      await page.reload();
      await frameTakesInput(page);
      const here = mine.getByRole("button", { name: "この日に、いまいる場所で" });
      const place = page.getByRole("dialog");
      await here.click();
      await expect(place).toContainText("「日程調整」にいまの場所をわたす？");
      await page.waitForTimeout(500);
      await page.screenshot({ path: testInfo.outputPath("position.png") });
      await place.getByRole("button", { name: "今はしない" }).click();
      await expect(mine.locator("#status")).toHaveText("許可してくれないとできないよ");
      // No sheet opens for a moment after a "no" (`QUIET_AFTER_NO_MS`).
      await page.waitForTimeout(3_100);
      await here.click();
      await place.getByRole("button", { name: "わたす", exact: true }).click();
      await expect(mine.locator("#status")).toHaveText("予定をつくったよ！");
      await expect(place).toHaveCount(0);
      const placed = await rpc<{
        plans: { place?: { name: string; location: { lat: number; lng: number } } }[];
      }>(request, "tokuly.plans.v1.PlanService/ListPlans", {}, me);
      // The position of the browser the tests run in (`playwright.config.ts`).
      expect(placed.plans.flatMap(({ place: at }) => at ?? [])).toMatchObject([
        { name: "集まる場所", location: { lat: 35.6595, lng: 139.7005 } },
      ]);
    } finally {
      await site.close();
    }
  });

  test("find a date in a community: a command in the reply field opens it, the card is a reply, and a member answers there @stand-in", async ({
    page,
    browser,
    request,
    me,
    baseURL,
  }, testInfo) => {
    const site = asSeen(await world.serve("dates", [new URL(baseURL ?? "").origin]));
    try {
      const appId = await approvedMiniApp(request, site, {
        path: "/",
        scopes: ["profile"],
        name: "日程調整",
        commands: [{ name: "nittei", description: "いける日をきく", path: "/" }],
      });
      await rpc(request, "tokuly.dev.v1.MiniAppService/OpenMiniApp", { appId }, me);
      const yui = await createAccount(request, "yui");
      const community = await createCommunity(request, me);
      await join(request, community, me, yui);
      const channelId = await firstChannelId(request, community, me);
      const thread = await createThread(request, channelId, me, "あそぶ日", "いつにする？");
      const address = `/g/${community.handle}/t/${thread.shortId}`;
      const inThread = new RegExp(`/miniapps/${appId}\\?.*t=${thread.id}`);
      const replies = async () =>
        (
          await rpc<{ replies?: { miniAppCard?: { title: string } }[] }>(
            request,
            "tokuly.community.v1.CommunityBoardService/ListReplies",
            { threadId: thread.id },
            me,
          )
        ).replies ?? [];
      /** The person's yes on the sheet that says where the card goes. */
      const send = async (at: typeof page) => {
        const sheet = at.getByRole("dialog", { name: "スレッドに返信する？" });
        await expect(sheet).toContainText(
          "「日程調整」がこのカードを「あそぶ日」に送ろうとしているよ。",
        );
        await expect(sheet.getByTestId("mini-app-share-preview")).toContainText("カラオケ");
        await sheet.getByRole("button", { name: "送る" }).click();
        await expect(frameOf(at).locator("#status")).toHaveText("送ったよ！");
      };

      await page.goto(address);
      const field = page.getByRole("textbox", { name: "返信", exact: true });
      await field.pressSequentially("/nit");
      const offers = page.getByRole("listbox", { name: "候補" }).getByRole("option");
      await expect(offers).toHaveText([/日程調整 · いける日をきく/]);
      await page.screenshot({ path: testInfo.outputPath("offered.png") });
      await field.press("Enter");
      await expect(page).toHaveURL(inThread);
      expect(await replies()).toEqual([]);
      await frameTakesInput(page);
      await frameOf(page).locator("#days button").nth(1).click();
      await frameOf(page).locator("#send").click();
      await expect(page.getByRole("dialog")).toBeVisible();
      await page.screenshot({ path: testInfo.outputPath("share.png") });
      await send(page);
      expect(await replies()).toMatchObject([{ miniAppCard: { title: "日程調整: カラオケ" } }]);
      await page.getByRole("link", { name: "もどる" }).click();
      await expect(page).toHaveURL(new RegExp(`${address}$`));
      await expect(page.getByTestId("mini-app-posted-card")).toHaveCount(1);

      const theirs = await (await browser.newContext()).newPage();
      await signInAs(theirs, yui);
      await theirs.goto(address);
      await theirs.getByRole("link", { name: "行ける", exact: true }).click();
      await expect(theirs).toHaveURL(inThread);
      await frameTakesInput(theirs);
      await frameOf(theirs).locator("#send").click();
      await theirs.getByRole("dialog").getByRole("button", { name: "許可する" }).click();
      await send(theirs);
      await theirs.getByRole("link", { name: "もどる" }).click();
      await expect(theirs.getByTestId("mini-app-posted-card")).toHaveCount(2);
      await theirs.screenshot({ path: testInfo.outputPath("answered.png"), fullPage: true });
      await theirs.context().close();

      // Locked, it is a place where nobody posts: the page hears it at the start.
      await rpc(
        request,
        "tokuly.community.v1.CommunityBoardService/LockThread",
        { threadId: thread.id, locked: true },
        me,
      );
      await page.goto(address);
      await page.getByRole("link", { name: "行ける", exact: true }).first().click();
      await expect(frameOf(page).locator("#status")).toHaveText(
        "チャットかコミュニティのスレッドから開くと送れるよ",
      );
    } finally {
      await site.close();
    }
  });

  test("five seconds: a result goes to the chat as a challenge that knows the time to beat @stand-in", async ({
    page,
    request,
    me,
    baseURL,
  }, testInfo) => {
    const site = asSeen(await world.serve("five", [new URL(baseURL ?? "").origin]));
    try {
      const appId = await approvedMiniApp(request, site, {
        path: "/",
        scopes: ["profile"],
        name: "ぴったり5秒",
      });
      const yui = await createAccount(request, "yui");
      await befriend(request, me, yui);
      const conversationId = await directWith(request, me, yui);
      await page.goto(
        `/miniapps/${appId}?c=${conversationId}&o=${encodeURIComponent(site.origin)}`,
      );
      const game = frameOf(page);
      await expect(game.getByRole("button", { name: "スタート" })).toBeEnabled();
      await frameTakesInput(page);
      await game.getByRole("button", { name: "スタート" }).click();
      await expect(game.getByRole("button", { name: "ともだちに挑戦する" })).toBeDisabled();
      await game.getByRole("button", { name: "ストップ" }).click();
      await expect(game.locator("#verdict")).toHaveText(/^\d\.\d\d秒ずれ$/);
      await page.screenshot({ path: testInfo.outputPath("game.png") });
      const off = (await game.locator("#verdict").textContent())?.replace("秒ずれ", "") ?? "";
      await game.getByRole("button", { name: "ともだちに挑戦する" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "許可する" }).click();
      await page.getByRole("dialog").getByRole("button", { name: "送る", exact: true }).click();
      await expect(game.locator("#status")).toHaveText("送ったよ！");

      await page.goto(`/chat/${conversationId}`);
      await page.getByTestId("mini-app-posted-card").getByRole("link").click();
      await expect(game.locator("#rule")).toContainText(me.displayName);
      await expect(game.locator("#rule")).toContainText(`${off}秒ずれ`);
    } finally {
      await site.close();
    }
  });
});
