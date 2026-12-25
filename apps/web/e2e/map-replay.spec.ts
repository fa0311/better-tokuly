import type { APIRequestContext, Page } from "@playwright/test";
import { sql } from "./database";
import {
  type Account,
  befriend,
  createSharingAccount,
  expect,
  mapAtRest,
  rpc,
  test,
} from "./support";
import { START, travel } from "./trips";

// A day played on the map: what the server gives the viewer of it now, and nothing else.

const NOTES = "tokuly.notes.v1.NoteService";
const DAY_MS = 24 * 3_600_000;
/** Yesterday on the account's calendar (Asia/Tokyo): a whole day, whatever the time is now. */
const DATE = new Date(Date.now() + 9 * 3_600_000 - DAY_MS).toISOString().slice(0, 10);
const at = (clock: string) => `'${DATE}T${clock}:00+09:00'::timestamptz`;

async function post(request: APIRequestContext, who: Account, text: string) {
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/ReportLocations",
    {
      samples: [
        {
          position: { lat: START.lat - 0.004, lng: START.lng },
          accuracyMeters: 10,
          recordedAt: new Date().toISOString(),
        },
      ],
    },
    who,
  );
  const { version } = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, who);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, who);
  await rpc(
    request,
    `${NOTES}/CreateNote`,
    { visibility: "VISIBILITY_FRIENDS", text, onMap: true },
    who,
  );
}

/** What they posted happened yesterday at `clock`, and their trip from 10:00 to 11:00. */
function happenedAt({ userId }: Account, clock: string) {
  sql(`
    UPDATE geo_wheres SET at = ${at(clock)} WHERE owner_id = '${userId}' AND NOT recap;
    UPDATE geo_wheres SET at = ${at("11:00")}, route_started_at = ${at("10:00")}, route_ended_at = ${at("11:00")}
      WHERE owner_id = '${userId}' AND recap;
    UPDATE activities a SET occurred_at = w.at FROM geo_wheres w WHERE w.id = a.where_id AND a.user_id = '${userId}'`);
}

const thing = (page: Page, user: Account) =>
  page.locator(`[data-testid=happening][data-user-id="${user.userId}"]`);

test("a day is played again, loses what is taken back meanwhile, and leaves the map as it was", async ({
  page,
  me,
  request,
}, testInfo) => {
  test.setTimeout(120_000);
  const [aoi, ren] = [
    await createSharingAccount(request, "Aoi"),
    await createSharingAccount(request, "Ren"),
  ];
  for (const friend of [aoi, ren]) await befriend(request, me, friend);
  await Promise.all([travel(request, aoi, "橋をわたった"), post(request, ren, "朝の駅")]);
  // The trip's recap is on the map a moment after it ended.
  await expect
    .poll(() => sql(`SELECT count(*) FROM geo_wheres WHERE owner_id = '${aoi.userId}' AND recap`), {
      timeout: 20_000,
    })
    .toBe("1");
  happenedAt(aoi, "10:30");
  happenedAt(ren, "09:00");

  // From moment to moment: what is on the map then is the same however fast this machine is.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/map");
  await mapAtRest(page);
  const before = await camera(page);
  await page.getByRole("button", { name: "もっと" }).click();
  await page.getByRole("menuitem", { name: "1日をリプレイ" }).click();
  const bar = page.getByTestId("replay-bar");
  await expect(bar).toBeVisible();
  await page.getByTestId("replay-previous").click();
  await expect(bar).toHaveAttribute("data-state", "ready", { timeout: 15_000 });
  // Nobody's pin of now is on a map of yesterday.
  await expect(page.locator("[data-testid=friend-pin], [data-testid=own-pin]")).toHaveCount(0);
  await expect(page.getByTestId("happening")).toHaveCount(0);

  const slider = bar.getByRole("slider");
  const time = page.getByTestId("replay-time");
  const walker = page.getByTestId("replay-traveller");
  await slider.press("ArrowRight");
  await expect(time).toHaveText("09:00");
  await expect(slider).toHaveAttribute("aria-valuetext", "09:00");
  await expect(thing(page, ren)).toHaveCount(1);
  await expect(walker).toHaveCount(0);

  // On their way from the start of the trip to its end, and where they posted when they did.
  await slider.press("ArrowRight");
  await expect(time).toHaveText("10:00");
  await expect(walker).toHaveAttribute("data-user-id", aoi.userId);
  await slider.press("ArrowRight");
  await expect(time).toHaveText("10:30");
  await expect(thing(page, aoi)).not.toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath("replay.png") });

  // They block the viewer: all of theirs is gone from the day too, the one on their way included.
  await rpc(request, "tokuly.social.v1.FriendService/BlockUser", { userId: me.userId }, aoi);
  await expect(walker).toHaveCount(0, { timeout: 15_000 });
  await expect(thing(page, aoi)).toHaveCount(0);
  await expect(thing(page, ren)).toHaveCount(1);
  await expect(time).toHaveText("10:30");

  await page.getByTestId("replay-close").click();
  await expect(bar).toHaveCount(0);
  await expect.poll(() => camera(page)).toEqual(before);
});

/** Where the map looks, as its engine has it. */
const camera = (page: Page) =>
  page.evaluate(() => {
    type Engine = { getCenter(): { lng: number; lat: number }; getZoom(): number };
    const holder = document.querySelector("[data-map-frame] .maplibregl-map") as
      | (Element & { tokulyMap?: Engine })
      | null;
    const map = holder?.tokulyMap;
    const center = map?.getCenter();
    return [center?.lng.toFixed(4), center?.lat.toFixed(4), map?.getZoom().toFixed(2)];
  });
