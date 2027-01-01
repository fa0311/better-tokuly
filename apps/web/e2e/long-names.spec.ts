import type { Page } from "@playwright/test";
import { cutOff } from "../screens/wide";
import { befriend, createAccount, expect, rpc, test } from "./support";
import { makeVideoChannel } from "./videos";

// Names as long as they may be, one of them a single word wider than a phone: they end in "…" or go on in the
// next line, and nothing beside them is pushed out of the page.

const WORD = "Wolfeschlegelsteinhausenbergerdorffvon12";
const ANNIVERSARY = "tokuly.plans.v1.AnniversaryService";

test.use({ viewport: { width: 360, height: 740 } });

const fits = (page: Page) => expect.poll(() => cutOff(page)).toEqual([]);

test("a name of one long word leaves every page as wide as the phone", async ({
  page,
  me,
  request,
}, { project }) => {
  test.skip(project.name !== "phone", "the widths of phones");
  const friend = await createAccount(request, "mio");
  await befriend(request, me, friend);
  await rpc(
    request,
    "tokuly.identity.v1.AccountService/UpdateProfile",
    { displayName: WORD },
    friend,
  );
  const channel = await makeVideoChannel(request, friend, WORD);
  const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format();
  const { countdown } = await rpc<{ countdown: { id: string } }>(
    request,
    `${ANNIVERSARY}/CreateCountdown`,
    { title: WORD, emoji: "🏮", date: today },
    me,
  );
  const { pack } = await rpc<{ pack: { summary: { id: string } } }>(
    request,
    "tokuly.stamp.v1.StampStudioService/CreatePack",
    { name: WORD },
    me,
  );

  await page.goto(`/u/${friend.handle}`);
  await expect(page.getByTestId("profile-page")).toContainText(WORD);
  await fits(page);

  // Cut with "…", not at the edge of the page.
  await page.goto(`/c/${channel.handle}`);
  const name = page.getByTestId("channel-name");
  await expect(name).toContainText(WORD);
  await fits(page);

  await page.goto(`/plans/countdowns/${countdown.id}`);
  const moment = page.getByTestId("today-moment");
  await expect(moment).toContainText(WORD);
  await fits(page);
  await moment.getByRole("button", { name: "やったー！" }).click();
  await expect(moment).toHaveCount(0);
  await expect(page.getByTestId("countdown-hero")).toContainText(WORD);
  await fits(page);

  await page.goto(`/stamps/studio/${pack.summary.id}`);
  await expect(page.getByRole("button", { name: "ファイルを追加" })).toBeVisible();
  await fits(page);
});
