import { fromBinary } from "@bufbuild/protobuf";
import type { APIRequestContext, Page } from "@playwright/test";
import { feed, toMillis } from "@tokuly/api";
import { sql } from "./database";
import {
  type Account,
  befriend,
  createSharingAccount,
  expect,
  mapAtRest,
  rpc,
  shareLocation,
  test,
} from "./support";

// Echoes: what was posted where the viewer passes comes up again for a moment. All of it is what
// `ListHappenings` gives them now, asked for around where the server has them already.

const NOTES = "tokuly.notes.v1.NoteService";
const DAY_MS = 24 * 3_600_000;

/** Ground of this test's own: other tests' friends stand at the usual one. */
const somewhere = () => ({ lat: 36 + Math.random() * 0.5, lng: 138.2 + Math.random() * 0.5 });
type Spot = ReturnType<typeof somewhere>;

const north = ({ lat, lng }: Spot, meters: number) => ({ lat: lat + meters / 111_320, lng });

const reports = (request: APIRequestContext, who: Account, position: Spot) =>
  rpc(
    request,
    "tokuly.geo.v1.LocationService/ReportLocations",
    { samples: [{ position, accuracyMeters: 10, recordedAt: new Date().toISOString() }] },
    who,
  );

/**
 * A note `who` put on the map at `spot`, as if it had been `days` days ago. They are far away by
 * now: an echo covers nobody's pin.
 */
async function postedThere(
  request: APIRequestContext,
  who: Account,
  spot: Spot,
  text: string,
  days: number,
) {
  await reports(request, who, spot);
  const { version } = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, who);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, who);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { visibility: "VISIBILITY_FRIENDS", text, onMap: true },
    who,
  );
  const where = () => sql(`SELECT count(*) FROM geo_wheres WHERE owner_id = '${who.userId}'`);
  await expect.poll(where, { timeout: 15_000 }).toBe("1");
  sql(`
    UPDATE geo_wheres SET at = now() - interval '${days} days' WHERE owner_id = '${who.userId}';
    UPDATE activities a SET occurred_at = w.at FROM geo_wheres w WHERE w.id = a.where_id AND a.user_id = '${who.userId}'`);
  // The server takes one position a second.
  await new Promise((resolve) => setTimeout(resolve, 1_100));
  await reports(request, who, north(spot, 9_000));
  return note.id;
}

/** What the page asks `ListHappenings` for on behalf of echoes: a piece of the past, or the one thing. */
function echoesAsked(page: Page) {
  const asked: { at: number; from: number; to: number; area: string; whereId: string }[] = [];
  page.on("request", (sent) => {
    if (!sent.url().endsWith("/ListHappenings")) return;
    const body = fromBinary(
      feed.ListHappeningsRequestSchema,
      sent.postDataBuffer() ?? Buffer.alloc(0),
    );
    if (!body.from && !body.whereId) return;
    asked.push({
      at: Date.now(),
      from: toMillis(body.from),
      to: toMillis(body.to),
      area: JSON.stringify([body.bounds?.southWest, body.bounds?.northEast], (key, value) =>
        key === "$typeName" ? undefined : value,
      ),
      whereId: body.whereId,
    });
  });
  return asked;
}

/** Opens the map with the browser at `spot`; a fresh account is asked once whether it shares that. */
async function openMap(page: Page, spot: Spot) {
  await page.context().setGeolocation({ latitude: spot.lat, longitude: spot.lng, accuracy: 10 });
  await page.goto("/map");
  const pin = page.getByTestId("own-pin");
  const turnOn = page.getByTestId("sharing-notice").getByRole("button", { name: "オンにする" });
  await expect(pin.or(turnOn)).toBeVisible({ timeout: 30_000 });
  if (await turnOn.isVisible()) await turnOn.click();
  await expect(pin).toBeVisible({ timeout: 30_000 });
}

/** The echo as the canvas has it: what a screen reader gets, and where to tap. */
const echo = (page: Page, text: string) => page.getByTestId("happening").filter({ hasText: text });
const spotOf = (page: Page) =>
  page.getByTestId("happenings").evaluate((canvas) => {
    type Entry = { form: string; x: number; y: number };
    const { tokulyHappenings } = canvas as HTMLCanvasElement & {
      tokulyHappenings: { drawn: Entry[] };
    };
    const box = canvas.getBoundingClientRect();
    const card = tokulyHappenings.drawn.find(({ form }) => form === "echo");
    return card && { x: box.x + card.x, y: box.y + card.y };
  });

test.beforeEach(({ request, me }) => shareLocation(request, me));

test("what a friend posted here comes up for a moment, and opens its card", async ({
  page,
  me,
  request,
}, testInfo) => {
  test.setTimeout(90_000);
  const here = somewhere();
  const aoi = await createSharingAccount(request, "Aoi");
  await befriend(request, me, aoi);
  await postedThere(request, aoi, north(here, 30), "ここのラーメン", 5);
  const asked = echoesAsked(page);
  await openMap(page, here);
  await expect(echo(page, "ここのラーメン")).toHaveText(/5日前/, { timeout: 30_000 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: testInfo.outputPath("echo.png") });
  // The last look at it was at this one thing.
  expect(asked.at(-1)?.whereId).not.toBe("");

  const at = await spotOf(page);
  if (!at) throw new Error("the echo is not drawn");
  await page.mouse.click(at.x, at.y);
  await expect(page.getByTestId("post-card")).toContainText("ここのラーメン");
  await expect(echo(page, "ここのラーメン")).toHaveCount(0);
  await page.screenshot({ path: testInfo.outputPath("echo-card.png") });
});

test("an echo goes while it shows when its author takes the post back", async ({
  page,
  me,
  request,
}) => {
  test.setTimeout(90_000);
  const here = somewhere();
  const sora = await createSharingAccount(request, "Sora");
  await befriend(request, me, sora);
  const note = await postedThere(request, sora, here, "ひみつの公園", 9);
  await openMap(page, here);
  await expect(echo(page, "ひみつの公園")).toHaveCount(1, { timeout: 30_000 });
  const shownAt = Date.now();
  await rpc(request, `${NOTES}/DeleteNote`, { noteId: note }, sora);
  await expect(echo(page, "ひみつの公園")).toHaveCount(0, { timeout: 8_000 });
  // Well before its ten seconds were over.
  expect(Date.now() - shownAt).toBeLessThan(8_000);
});

test("nothing is asked for echoes while this browser does not share its position", async ({
  page,
  me,
  request,
}) => {
  const here = somewhere();
  const aoi = await createSharingAccount(request, "Aoi");
  await befriend(request, me, aoi);
  await postedThere(request, aoi, here, "だれも見ない", 5);
  const asked = echoesAsked(page);
  await page.context().setGeolocation({ latitude: here.lat, longitude: here.lng, accuracy: 10 });
  await page.goto("/map");
  await mapAtRest(page);
  await expect(page.getByTestId("sharing-notice")).toBeVisible();
  await page.waitForTimeout(5_000);
  expect(asked).toEqual([]);
  await expect(echo(page, "だれも見ない")).toHaveCount(0);
});

test("a walk of ten minutes asks for few cells, one piece of the past at a time", async ({ page }, {
  project,
}) => {
  test.skip(project.name !== "phone", "the same requests whatever the window");
  test.setTimeout(150_000);
  // The page's clock alone counts here: no word of the server's sets it right.
  await page.routeWebSocket(/\/rt\/ws/, (ws) => ws.close());
  await page.clock.install({ time: Date.now() - 15 * 60_000 });
  const asked = echoesAsked(page);
  const start = somewhere();
  await openMap(page, start);
  await expect.poll(() => asked.length, { timeout: 20_000 }).toBeGreaterThan(0);

  // 800 m, a quarter of a minute a step.
  const STEPS = 40;
  for (let step = 1; step <= STEPS; step++) {
    const { lat, lng } = north(start, (800 / STEPS) * step);
    await page.context().setGeolocation({ latitude: lat, longitude: lng, accuracy: 10 });
    // The server takes one position a second.
    await page.waitForTimeout(1_050);
    await page.clock.runFor(14_000);
  }
  const cells = new Set(asked.map(({ area }) => area));
  // Four pieces of the past a cell, each asked once; 800 m cross at most five cells of 400 m.
  expect(cells.size).toBeGreaterThan(1);
  expect(cells.size).toBeLessThanOrEqual(5);
  expect(asked.length).toBeLessThanOrEqual(cells.size * 4);
  expect(new Set(asked.map(({ area, from }) => `${area} ${Math.round(from / DAY_MS)}`)).size).toBe(
    asked.length,
  );
  for (const { from, to } of asked) expect(to - from).toBeLessThanOrEqual(31 * DAY_MS);
});
