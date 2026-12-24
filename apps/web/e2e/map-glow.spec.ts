import type { APIRequestContext, Page } from "@playwright/test";
import { type Account, befriend, createAccount, expect, rpc, test } from "./support";

// Where much is happening the map glows: made of what each of several friends posted there.

/** Beside where the browser says it is, in view of the map as it opens. */
const SPOT = { lat: 35.6625, lng: 139.6985 };
const NOTES = "tokuly.notes.v1.NoteService";

async function postNote(request: APIRequestContext, who: Account, text: string) {
  await rpc(
    request,
    `${NOTES}/CreateNote`,
    { visibility: "VISIBILITY_FRIENDS", text, onMap: true },
    who,
  );
}

async function goThere(request: APIRequestContext, who: Account) {
  const sample = { position: SPOT, accuracyMeters: 10, recordedAt: new Date().toISOString() };
  await rpc(request, "tokuly.geo.v1.LocationService/ReportLocations", { samples: [sample] }, who);
  const { version } = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, who);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, who);
}

/** How many places glow, as the map engine has them. */
const glowing = (page: Page) =>
  page.evaluate(() => {
    type Styled = { getStyle(): { sources: Record<string, { data?: { features?: unknown[] } }> } };
    const holder = document.querySelector("[data-map-frame] .maplibregl-map") as
      | (Element & { tokulyMap?: Styled })
      | null;
    return holder?.tokulyMap?.getStyle().sources["tokuly-glow"]?.data?.features?.length ?? 0;
  });

test("a place where several friends posted glows, and stops when it is no longer several", async ({
  page,
  me,
  request,
}, testInfo) => {
  test.setTimeout(90_000);
  const aoi = await createAccount(request, "Aoi");
  const ren = await createAccount(request, "Ren");
  for (const who of [aoi, ren]) {
    await befriend(request, me, who);
    await goThere(request, who);
  }
  await postNote(request, aoi, "ライブはじまる");
  await postNote(request, ren, "人すごい");
  await page.goto("/map");
  const drawn = page.getByTestId("happening");
  await expect(drawn.first()).toBeAttached({ timeout: 30_000 });
  expect(await glowing(page)).toBe(0);

  await postNote(request, aoi, "アンコール！");
  await expect.poll(() => glowing(page), { timeout: 20_000 }).toBe(1);
  await page.waitForTimeout(6000);
  await page.screenshot({ path: testInfo.outputPath("glow.png") });

  await rpc(request, "tokuly.social.v1.FriendService/RemoveFriend", { userId: ren.userId }, me);
  await expect.poll(() => glowing(page), { timeout: 20_000 }).toBe(0);
});
