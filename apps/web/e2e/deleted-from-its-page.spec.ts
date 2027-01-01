import type { Page } from "@playwright/test";
import { createCommunity } from "./communities";
import { expect, rpc, test, tokyoDay } from "./support";

// What is deleted from its own page leads back to the list it was in, and the list never shows it again:
// not while it is read anew either (`drop…` of `packages/core`).

/** Counts the frames in which the list shows `gone`: together with `other`, which only the list has. */
const watchFrames = (page: Page, gone: string, other: string): Promise<void> =>
  page.evaluate(
    ([first, second]) => {
      const seen = { list: 0, gone: 0 };
      Object.assign(window, { seen });
      const look = () => {
        const text = document.querySelector("main")?.textContent ?? "";
        if (text.includes(second)) {
          seen.list += 1;
          if (text.includes(first)) seen.gone += 1;
        }
        requestAnimationFrame(look);
      };
      look();
    },
    [gone, other] as const,
  );
const framesSeen = (page: Page): Promise<{ list: number; gone: number }> =>
  page.evaluate(() => (window as unknown as { seen: { list: number; gone: number } }).seen);

const PLANS = "tokuly.plans.v1";
const KINDS = [
  {
    name: "a playlist",
    list: "/watch/playlists",
    create: ["tokuly.video.v1.PlaylistService/CreatePlaylist", "title"],
    fields: { visibility: "VISIBILITY_PUBLIC" },
    menu: /のメニュー$/,
    press: "削除する",
  },
  {
    name: "a plan",
    list: "?tab=events",
    create: [`${PLANS}.PlanService/CreatePlan`, "title"],
    fields: { time: { startAt: `${tokyoDay(3)}T03:00:00Z` } },
    // One among friends is called off, not deleted.
    ofCommunity: true,
    menu: "予定のメニュー",
    press: "削除する",
  },
  {
    name: "a date poll",
    list: "/plans?tab=polls",
    create: [`${PLANS}.PollService/CreatePoll`, "title"],
    fields: { slots: [{ date: tokyoDay(4) }, { date: tokyoDay(5) }], timeZone: "Asia/Tokyo" },
    menu: "日程調整のメニュー",
    press: "削除する",
  },
  {
    name: "a countdown",
    list: "/plans?tab=moments",
    create: [`${PLANS}.AnniversaryService/CreateCountdown`, "title"],
    fields: { emoji: "🏮", date: tokyoDay(9) },
    press: "削除",
  },
  {
    name: "a stamp pack",
    list: "/stamps/studio",
    create: ["tokuly.stamp.v1.StampStudioService/CreatePack", "name"],
    fields: {},
    menu: "パックのメニュー",
    press: "パックを削除",
  },
  {
    name: "a question box prompt",
    list: "/ask/prompts",
    create: ["tokuly.ask.v1.PromptService/CreatePrompt", "text"],
    fields: { emoji: "🎤", durationSeconds: 86_400 },
    menu: "その他",
    press: "お題を削除",
  },
] as const;

for (const kind of KINDS)
  test(`${kind.name} deleted from its page is not seen in the list again`, async ({
    page,
    server,
    request,
    me,
  }) => {
    const [method, field] = kind.create;
    const [other, gone] = ["のこるもの", "けすもの"];
    const circle = "ofCommunity" in kind ? await createCommunity(request, me) : undefined;
    const list = circle ? `/g/${circle.handle}${kind.list}` : kind.list;
    for (const words of [other, gone])
      await rpc(request, method, { ...kind.fields, [field]: words, communityId: circle?.id }, me);
    await page.goto(list);
    const main = page.getByRole("main");
    await expect(main.getByText(other).first()).toBeVisible();
    await main.getByText(gone).first().click();
    await expect(main.getByText(other)).toHaveCount(0);

    if ("menu" in kind) {
      await main.getByRole("button", { name: kind.menu }).first().click();
      await page.getByRole("menuitem", { name: kind.press, exact: true }).click();
    } else await main.getByRole("button", { name: kind.press, exact: true }).click();
    const confirm = page.getByRole("dialog").getByRole("button", { name: /^(パックを)?削除/ });
    await expect(confirm).toBeVisible();
    // What the list is read again with comes late, as on a slow line.
    await server.route(/\/tokuly\.[\w.]+\/List\w+$/, async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 500));
      await route.continue();
    });
    await watchFrames(page, gone, other);
    await confirm.click();
    await expect(main.getByText(other).first()).toBeVisible();
    expect(new URL(page.url()).pathname + new URL(page.url()).search).toBe(list);
    await expect.poll(async () => (await framesSeen(page)).list).toBeGreaterThan(40);
    expect((await framesSeen(page)).gone).toBe(0);
  });

test("a note put back to the drafts from its page leads back to where it was opened from", async ({
  page,
  request,
  me,
}) => {
  const notes = "tokuly.notes.v1.NoteService";
  const { version } = await rpc<{ version: number }>(request, `${notes}/GetNoteRules`, {}, me);
  await rpc(request, `${notes}/AgreeToNoteRules`, { version }, me);
  for (const text of ["のこるノート", "なおすノート"])
    await rpc(request, `${notes}/CreateNote`, { text, visibility: "VISIBILITY_PUBLIC" }, me);
  await page.goto("/notes?tab=home");
  const main = page.getByRole("main");
  await main.getByText("なおすノート").click();
  // Its own page, not only its address, which comes first: the list's rows have the same menu.
  await expect(page).toHaveURL(/\/notes\/[\w-]+$/);
  await expect(main.getByRole("textbox", { name: /さんに返信/ })).toBeVisible();
  await main.getByRole("button", { name: "メニュー" }).first().click();
  await page.getByRole("menuitem", { name: "削除して再編集" }).click();
  await expect(page.getByText("下書きにもどしたよ")).toBeVisible();
  await expect(page).toHaveURL(/\/notes\?tab=home$/);
  await expect(main.getByText("のこるノート")).toBeVisible();
  await expect(main.getByText("なおすノート")).toHaveCount(0);
});
