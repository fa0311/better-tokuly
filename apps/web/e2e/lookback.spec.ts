import type { APIRequestContext } from "@playwright/test";
import { promptReached } from "./moment-prompt";
import { postMoment, postVlog } from "./moments";
import { discPicture, uploadPicture } from "./pictures";
import { type Account, expect, rpc, test } from "./support";

const ZONE = "Asia/Tokyo";
const today = () => new Intl.DateTimeFormat("sv-SE", { timeZone: ZONE }).format(new Date());

/** A day with one of each kind: a story, a moment, a vlog, a plan, a visit and what the log took of them. */
async function fullDay(request: APIRequestContext, me: Account): Promise<{ planId: string }> {
  await rpc(request, "tokuly.identity.v1.AccountService/UpdateProfile", { timeZone: ZONE }, me);
  const picture = await uploadPicture(
    request,
    me,
    discPicture("story.png", [79, 195, 255], 256),
    "ASSET_PURPOSE_STORY",
  );
  await rpc(
    request,
    "tokuly.notes.v1.StoryService/CreateStory",
    { title: "あさごはん", items: [{ assetId: picture, caption: "" }] },
    me,
  );
  promptReached([me]);
  await postMoment(request, me, { caption: "いまここ" });
  await postVlog(request, me, { caption: "帰り道" });
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    "tokuly.plans.v1.PlanService/CreatePlan",
    { title: "カラオケ", time: { startAt: new Date().toISOString() } },
    me,
  );
  // A check-in is a visit of the day and an entry of the log.
  await rpc(
    request,
    "tokuly.geo.v1.PlaceService/CheckIn",
    { message: "ついた", position: { lat: 35.69, lng: 139.7 } },
    me,
  );
  return { planId: plan.id };
}

test("a day of the past holds everything done on it, each opening the thing itself", async ({
  page,
  request,
  me,
}) => {
  test.slow();
  const { planId } = await fullDay(request, me);
  // The month marks every kind of the day, the chips leave one, and the day opens to all of them.
  await page.goto("/lookback");
  const month = page.getByTestId("lookback-month");
  const marked = month.locator("[data-active]");
  await expect(marked).toHaveCount(1);
  await expect(marked).toHaveAttribute("aria-label", /: 記憶・瞬間・Vlog.*・訪問・予定・ログ$/);
  await expect(page.getByTestId("lookback-day-row")).toContainText("カラオケ");
  await page.getByRole("radio", { name: "予定" }).click();
  await expect(page).toHaveURL(/\/lookback\?kind=plan$/);
  await expect(page.getByTestId("lookback-plan")).toHaveCount(1);
  await marked.click();
  await expect(page).toHaveURL(new RegExp(`/lookback/${today()}$`));
  // The earlier address of the day still arrives.
  await page.goto(`/history/${today()}`);
  await expect(page).toHaveURL(new RegExp(`/lookback/${today()}$`));
  const part = (kind: string) => page.getByTestId(`day-${kind}-part`);

  // The story opens in the viewer, among the stories of the day.
  await part("story").getByTestId("archived-story").filter({ hasText: "あさごはん" }).click();
  const viewer = page.getByTestId("story-viewer");
  await expect(viewer.getByText("あさごはん")).toBeVisible();
  await viewer.getByRole("button", { name: "閉じる" }).click();

  // The vlogs of the day play through.
  await part("vlog").getByRole("button", { name: "つづけて再生" }).click();
  await page.keyboard.press("Escape");

  await part("moment").getByTestId("day-moment").click();
  await expect(page).toHaveURL(/\/moments\/[^/]+$/);
  await page.goBack();

  await part("plan").getByTestId("lookback-plan").filter({ hasText: "カラオケ" }).click();
  await expect(page).toHaveURL(new RegExp(`/plans/${planId}$`));
  await page.goBack();

  await expect(part("route").getByTestId("day-timeline").getByRole("listitem")).toHaveCount(1);

  // An entry is taken out of the log from the day.
  const entries = part("log").getByRole("button", { name: "このログを消す" });
  const before = await entries.count();
  expect(before).toBeGreaterThan(0);
  await entries.first().click();
  await page.getByRole("dialog").getByRole("button", { name: "消す" }).click();
  await expect(entries).toHaveCount(before - 1);
});

test("the recap's chapters keep their month, and the day and the recap lead to each other", async ({
  page,
  request,
  me,
}) => {
  test.slow();
  await fullDay(request, me);
  const month = today().slice(0, 7);
  await page.goto(`/lookback/${today()}`);
  await page.getByTestId("day-recap").click();
  await expect(page).toHaveURL(new RegExp(`/recap\\?p=${month}$`));

  // The highlights: the busiest day is that day, one tap away.
  const cards = page.getByTestId("recap");
  await cards
    .getByRole("button", { name: /^カード \d+\/\d+$/ })
    .nth(-2)
    .click();
  await cards.getByTestId("recap-busiest").click();
  await expect(page).toHaveURL(new RegExp(`/lookback/${today()}$`));
  await page.goBack();

  // The numbers of the same month, then of all of time.
  await page.getByRole("tab", { name: "移動" }).click();
  await expect(page).toHaveURL(/chapter=numbers/);
  await expect(page.getByTestId("recap-period")).toHaveText(/\d{4}年\d{1,2}月/);
  await page.getByRole("radio", { name: "ぜんぶ" }).click();
  await expect(page.getByTestId("recap-period")).toHaveText("ぜんぶ");

  // Another chapter has no such stretch: it is of this month again, then of the year.
  await page.getByRole("tab", { name: "瞬間" }).click();
  await expect(page.getByTestId("recap-posted")).toHaveText("1");
  await page.getByRole("radio", { name: "年" }).click();
  await expect(page.getByTestId("recap-moment-month").last()).toBeVisible();
  await page.getByRole("radio", { name: "月", exact: true }).click();
  await page.getByTestId("recap-moment-day").click();
  await expect(page).toHaveURL(new RegExp(`/lookback/${today()}$`));

  await page.goto("/moments/year");
  await expect(page).toHaveURL(/\/recap\?p=\d{4}&chapter=moments$/);
});
