import {
  befriend,
  createSharingAccount,
  expect,
  rpc,
  shareLocation,
  signInAs,
  test,
} from "./support";

// What came onto the map since its viewer last looked is marked, until they open it on any device.

const NOTES = "tokuly.notes.v1.NoteService";
const SPOT = { lat: 35.6625, lng: 139.6985 };

test("what came since the last look is marked, and no more once it was opened", async ({
  page,
  browser,
  me,
  request,
}, testInfo) => {
  test.setTimeout(120_000);
  await shareLocation(request, me);
  const aoi = await createSharingAccount(request, "Aoi");
  await befriend(request, me, aoi);
  const sample = { position: SPOT, accuracyMeters: 10, recordedAt: new Date().toISOString() };
  await rpc(request, "tokuly.geo.v1.LocationService/ReportLocations", { samples: [sample] }, aoi);
  const { version } = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, aoi);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version }, aoi);
  const post = (text: string) =>
    rpc(
      request,
      `${NOTES}/CreateNote`,
      { visibility: "VISIBILITY_FRIENDS", text, onMap: true },
      aoi,
    );

  await post("はじめから");
  await page.goto("/map");
  const drawn = page.getByTestId("happening");
  await expect(drawn).toHaveCount(1, { timeout: 30_000 });
  // The first look ever: all of it is new to them, so none of it is marked.
  await expect(drawn).toHaveAttribute("data-unseen", "false");

  await post("そのあとで");
  await expect(drawn).toHaveAttribute("data-unseen", "true", { timeout: 20_000 });
  await expect(drawn).toContainText("あたらしい");
  await page.waitForTimeout(6000);
  await page.screenshot({ path: testInfo.outputPath("unseen.png") });

  const elsewhere = await browser.newContext(testInfo.project.use);
  const other = await elsewhere.newPage();
  await signInAs(other, me);
  await other.goto("/map");
  const drawnThere = other.getByTestId("happening");
  await expect(drawnThere).toHaveAttribute("data-unseen", "true", { timeout: 30_000 });

  await drawn.press("Enter");
  const rows = page.getByTestId("happening-row");
  await expect(rows).toHaveCount(2);
  await expect(rows.getByTestId("unseen")).toHaveCount(1);
  await expect(rows.filter({ hasText: "そのあとで" }).getByTestId("unseen")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("unseen-list.png") });
  await expect(drawn).toHaveAttribute("data-unseen", "false");
  await expect(drawnThere).toHaveAttribute("data-unseen", "false");
  await elsewhere.close();

  await page.reload();
  await expect(drawn).toHaveCount(1, { timeout: 30_000 });
  // Until the server has said what is new nothing is marked: not only the first moment counts.
  await page.waitForTimeout(3000);
  await expect(drawn).toHaveAttribute("data-unseen", "false");
});
