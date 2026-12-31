import type { Page } from "@playwright/test";
import type { Server } from "./server";
import { expect as baseExpect, befriend, createAccount, rpc, test } from "./support";

/**
 * A page whose build speaks an older MAJOR of the API than the server: a tab left open across an
 * update. The build under test is the server's own, so its calls are made to claim the older one;
 * the server is the one that refuses them.
 */
test.describe.configure({ timeout: 120_000 });
const expect = baseExpect.configure({ timeout: 25_000 });

const OLD_PAGE = "Tokulyが新しくなったよ";

/**
 * From now on the page's calls claim an older MAJOR: until its next load (`reload`: the page that
 * comes then is the new build) or for good (`never`: the web is not updated yet). Counts the
 * page's loads.
 */
async function outdate(server: Server, until: "reload" | "never"): Promise<{ loads(): number }> {
  const { page } = server;
  let loads = 0;
  page.on("request", (request) => {
    if (request.isNavigationRequest() && request.frame() === page.mainFrame()) loads += 1;
  });
  await server.route(/\/api\/tokuly\./, async (route) => {
    const headers = await route.request().allHeaders();
    if ((until === "reload" && loads > 0) || !headers["tokuly-api-version"])
      return route.fallback();
    return route.fallback({ headers: { ...headers, "tokuly-api-version": "0.0" } });
  });
  return { loads: () => loads };
}

/** Goes somewhere else in the app by a tap: the page asks the server for what it shows there. */
const goTo = (page: Page, path: string) =>
  page.locator(`a[href="${path}"]:visible`).first().click();

test("a tab from before an update loads the new build by itself, once", async ({
  page,
  server,
  me: _me,
}) => {
  await page.goto("/me");
  await expect(page.getByTestId("me-hub")).toBeVisible();
  const tab = await outdate(server, "reload");
  await goTo(page, "/friends");
  await expect.poll(tab.loads).toBe(1);
  await expect(page).toHaveURL(/\/friends$/);
  await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  await page.waitForTimeout(3_000);
  expect(tab.loads()).toBe(1);
  await expect(page.getByTestId("version-line")).toHaveCount(0);
  await expect(page.getByText(OLD_PAGE)).toHaveCount(0);
});

test("while the new build is not there yet, it says so after one reload", async ({
  page,
  server,
  me: _me,
}) => {
  await page.goto("/me");
  await expect(page.getByTestId("me-hub")).toBeVisible();
  const tab = await outdate(server, "never");
  await goTo(page, "/friends");
  await expect.poll(tab.loads).toBe(1);
  await expect(page.getByText(OLD_PAGE).first()).toBeVisible();
  await page.waitForTimeout(3_000);
  expect(tab.loads()).toBe(1);
});

test("what is being written stays, and the reload is the person's", async ({
  page,
  server,
  request,
  me,
}) => {
  const friend = await createAccount(request, "Aoi");
  await befriend(request, me, friend);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: friend.userId },
    me,
  );
  await page.goto(`/chat/${conversation.id}`);
  const field = page.getByTestId("composer").getByRole("textbox");
  await field.fill("きょうの待ち合わせ、");
  const tab = await outdate(server, "reload");
  await field.pressSequentially("ハチ公で");
  // What comes is marked read: a call of the page's own.
  await rpc(
    request,
    "tokuly.chat.v1.MessageService/SendMessage",
    { conversationId: conversation.id, clientId: crypto.randomUUID(), text: "いまどこ？" },
    friend,
  );
  await expect(page.locator('[data-testid="version-line"]:visible')).not.toHaveCount(0);
  await page.waitForTimeout(3_000);
  expect(tab.loads()).toBe(0);
  await expect(field).toHaveValue("きょうの待ち合わせ、ハチ公で");

  await page.getByRole("button", { name: "読み込みなおす" }).click();
  await expect.poll(tab.loads).toBe(1);
  await expect(page.getByTestId("composer").getByRole("textbox")).toHaveValue(
    "きょうの待ち合わせ、ハチ公で",
  );
  await expect(page.getByTestId("version-line")).toHaveCount(0);
});
