import { type Outside, outside } from "@tokuly/miniapp/outside";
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
      await page.getByRole("dialog").getByRole("button", { name: "送る" }).click();
      await expect(mine.locator("#status")).toHaveText("チャットに送ったよ！");

      const theirs = await (await browser.newContext()).newPage();
      await signInAs(theirs, yui);
      await theirs.goto(`/chat/${conversationId}`);
      await expect(theirs.getByTestId("mini-app-card")).toContainText("日程調整");
      await theirs.getByTestId("mini-app-card").click();
      const opened = frameOf(theirs);
      await expect(opened.getByRole("heading")).toContainText("カラオケ");
      await expect(opened.locator("#own button")).toHaveCount(2);
      await frameTakesInput(theirs);
      await opened.locator("#own button").first().click();
      await expect(opened.locator("#own button").first()).toContainText("○");
      await opened.locator("#send").click();
      const consent = theirs.getByRole("dialog");
      await consent.getByRole("button", { name: "許可する" }).click();
      await theirs.getByRole("dialog").getByRole("button", { name: "送る", exact: true }).click();
      await expect(opened.locator("#status")).toHaveText("チャットに送ったよ！");
      await theirs.screenshot({ path: testInfo.outputPath("answered.png") });
      await theirs.context().close();

      await page.goto(`/chat/${conversationId}`);
      await expect(page.getByTestId("mini-app-card")).toHaveCount(2);
      await page.getByTestId("mini-app-card").last().click();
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
      await expect(game.locator("#status")).toHaveText("チャットに送ったよ！");

      await page.goto(`/chat/${conversationId}`);
      await page.getByTestId("mini-app-card").click();
      await expect(game.locator("#rule")).toContainText(me.displayName);
      await expect(game.locator("#rule")).toContainText(`${off}秒ずれ`);
    } finally {
      await site.close();
    }
  });
});
