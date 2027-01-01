import { fromBinary, toBinary } from "@bufbuild/protobuf";
import type { APIRequestContext, Page } from "@playwright/test";
import { engagement } from "@tokuly/api";
import { ALL_WEEKDAYS, createSubject, tokyoDate } from "./school";
import {
  type Account,
  atRest,
  befriend,
  createAccount,
  expect,
  mapAtRest,
  needs,
  rpc,
  shareHere,
  shareLocation,
  test,
  withDevices,
} from "./support";

// What friends are up to, on their pins, and the pages that lead to where they are: studying, in class, ひま, a
// birthday; an answer, a room, a call.

/** Where the browser is (the Playwright config's geolocation): Shibuya crossing. */
const HERE = { lat: 35.6595, lng: 139.7005 };
const TIMETABLE = "tokuly.school.v1.TimetableService";

async function stand(request: APIRequestContext, who: Account, north: number, east: number) {
  await shareLocation(request, who);
  const sample = {
    position: { lat: HERE.lat + north, lng: HERE.lng + east },
    accuracyMeters: 10,
    recordedAt: new Date().toISOString(),
  };
  await rpc(request, "tokuly.geo.v1.LocationService/ReportLocations", { samples: [sample] }, who);
}

/** A friend of `me` who stands on the map. */
async function friendAt(
  request: APIRequestContext,
  me: Account,
  name: string,
  [north, east]: readonly [number, number],
  birthdate?: string,
): Promise<Account> {
  const friend = await createAccount(request, name, { birthdate });
  await befriend(request, me, friend);
  await stand(request, friend, north, east);
  return friend;
}

/** They study from now on. */
async function studies(request: APIRequestContext, who: Account) {
  const subjectId = await createSubject(request, who, "化学基礎");
  await rpc(
    request,
    "tokuly.school.v1.StudyService/StartStudySession",
    { mode: "STUDY_MODE_STOPWATCH", subjectId },
    who,
  );
}

/** A class that lasts all day, which their friends may see. */
async function inClass(request: APIRequestContext, who: Account) {
  const subjectId = await createSubject(request, who, "世界史");
  const { term } = await rpc<{ term: { id: string } }>(
    request,
    `${TIMETABLE}/CreateTerm`,
    {
      name: "いまの学期",
      startDate: tokyoDate(-30),
      endDate: tokyoDate(90),
      layout: {
        weekdays: ALL_WEEKDAYS,
        periods: [{ number: 1, startMinute: 0, endMinute: 1439 }],
      },
      observePublicHolidays: false,
      audience: "TIMETABLE_AUDIENCE_FRIENDS",
    },
    who,
  );
  await rpc(
    request,
    `${TIMETABLE}/PutTimetableEntries`,
    {
      termId: term.id,
      entries: ALL_WEEKDAYS.map((weekday) => ({ weekday, period: 1, subjectId, room: "3-B" })),
    },
    who,
  );
}

const isFree = (request: APIRequestContext, who: Account) =>
  rpc(
    request,
    "tokuly.plans.v1.FreeService/SetFreeStatus",
    {
      window: "FREE_WINDOW_TODAY",
      audience: "FREE_AUDIENCE_FRIENDS",
      area: { lat: HERE.lat + 0.02, lng: HERE.lng + 0.02 },
      areaName: "はらじゅく",
    },
    who,
  );

const showsBirthday = (request: APIRequestContext, who: Account) =>
  rpc(
    request,
    "tokuly.plans.v1.AnniversaryService/UpdatePlansSettings",
    { shareBirthday: true },
    who,
  );

const pinOf = (page: Page, { userId }: Account) =>
  page.locator(`[data-testid="friend-pin"][data-user-id="${userId}"]`);

test.use(withDevices());
test.beforeEach(({ request, me }) => shareLocation(request, me));

test("a pin wears what its friend is up to, the card says it, and the area of a ひま opens", async ({
  page,
  me,
  request,
}, testInfo) => {
  test.setTimeout(90_000);
  const born = `2004${tokyoDate().slice(4)}`;
  const [aoi, ren, mio, sora] = await Promise.all([
    friendAt(request, me, "Aoi", [0.0022, -0.0012]),
    friendAt(request, me, "Ren", [0.0022, 0.0012]),
    friendAt(request, me, "Mio", [0.0008, 0.0014], born),
    friendAt(request, me, "Sora", [0.0008, -0.0014], born),
  ]);
  await Promise.all([
    studies(request, aoi),
    inClass(request, aoi),
    inClass(request, ren),
    isFree(request, mio),
    showsBirthday(request, mio),
  ]);

  await page.goto("/map");
  await shareHere(page);
  const marks = (who: Account) => pinOf(page, who).getByTestId("pin-marks");
  await expect(marks(aoi)).toHaveText("📖", { timeout: 20_000 });
  await expect(marks(ren)).toHaveText("🏫");
  await expect(marks(mio)).toHaveText("🙌🎂");
  // Born today as well, and shows it to nobody.
  await expect(pinOf(page, sora)).toBeVisible();
  await expect(marks(sora)).toHaveCount(0);
  await expect(pinOf(page, mio)).toHaveAccessibleName(/今日は誕生日！/);
  await page.screenshot({ path: testInfo.outputPath("marks.png") });

  // A mark has its own corner: the pin stands where it stood when it goes, and comes back.
  await mapAtRest(page);
  const before = await pinOf(page, ren).boundingBox();
  await studies(request, ren);
  await expect(marks(ren)).toHaveText("📖", { timeout: 20_000 });
  expect(await pinOf(page, ren).boundingBox()).toEqual(before);

  await page.goto(`/map?friend=${aoi.userId}`);
  const said = page.getByTestId("friend-marks");
  await expect(said).toContainText("化学基礎");
  await expect(said).toContainText("世界史");
  // Where they sit is for who goes there.
  await expect(said).not.toContainText("3-B");

  await page.goto(`/map?friend=${mio.userId}`);
  await expect(said).toContainText("今日は誕生日！");
  await page.screenshot({ path: testInfo.outputPath("card.png") });
  await said.getByRole("link", { name: /はらじゅく/ }).click();
  await expect(page.getByTestId("point-sheet").or(page.getByTestId("place-sheet"))).toContainText(
    "はらじゅく",
  );
});

test("a friend looked at in a reel stands whole between the tabs and the panel on a small phone", async ({
  page,
  me,
  request,
}, testInfo) => {
  await page.setViewportSize({ width: 360, height: 640 });
  const aoi = await friendAt(request, me, "Aoi", [0.003, 0.003]);
  await rpc(
    request,
    "tokuly.geo.v1.PlaceService/CheckIn",
    { position: { lat: HERE.lat + 0.003, lng: HERE.lng + 0.003 }, message: "タピオカなう" },
    aoi,
  );
  const notes = "tokuly.notes.v1.NoteService";
  const { version } = await rpc<{ version: number }>(request, `${notes}/GetNoteRules`, {}, aoi);
  await rpc(request, `${notes}/AgreeToNoteRules`, { version }, aoi);
  await rpc(
    request,
    `${notes}/CreateNote`,
    { visibility: "VISIBILITY_FRIENDS", text: "ながいことば。".repeat(40), onMap: true },
    aoi,
  );
  await page.goto(`/map?reel=${aoi.userId}`);
  const panel = page.getByTestId("story-panel");
  await expect(panel.getByTestId("story-item")).toBeVisible({ timeout: 20_000 });
  await panel.getByRole("button", { name: "一時停止" }).click();
  await atRest(panel);
  await mapAtRest(page);
  await page.screenshot({ path: testInfo.outputPath("reel-small.png") });
  const pin = (await pinOf(page, aoi).boundingBox())!;
  const tabs = (await page.getByTestId("section-switcher-map").boundingBox())!;
  expect(pin.y).toBeGreaterThanOrEqual(tabs.y + tabs.height);
  expect(pin.y + pin.height).toBeLessThanOrEqual((await panel.boundingBox())!.y);
});

test("an answer and a room lead to the map where their people are", async ({
  page,
  server,
  me,
  request,
}) => {
  test.setTimeout(120_000);
  const aoi = await friendAt(request, me, "Aoi", [0.002, 0.002]);
  const BOX = "tokuly.ask.v1.QuestionBoxService";
  await rpc(
    request,
    `${BOX}/UpdateSettings`,
    { boxOpen: true, audience: "ASKER_AUDIENCE_SIGNED_IN" },
    aoi,
  );
  await rpc(request, `${BOX}/AskQuestion`, { user: aoi.userId, text: "いまどこ？" }, me);
  let id = "";
  await expect(async () => {
    const { questions } = await rpc<{ questions?: { id: string }[] }>(
      request,
      `${BOX}/ListInbox`,
      { folder: "QUESTION_FOLDER_INBOX" },
      aoi,
    );
    id = questions?.[0]?.id ?? "";
    expect(id).not.toBe("");
  }).toPass({ timeout: 20_000 });
  await rpc(
    request,
    `${BOX}/AnswerQuestion`,
    { questionId: id, text: "しぶや！", onMap: true },
    aoi,
  );
  // The server says of an answer on the map that it is on none (`POSTS` of `backend/crates/feed/src/happenings.rs`
  // has no questions), so that one word is given here: the place the map itself is told.
  const { happenings } = await rpc<{
    happenings?: { activity: { subject?: { id: string }; where: { id: string } } }[];
  }>(request, "tokuly.feed.v1.HappeningService/ListHappenings", { userId: aoi.userId }, me);
  const whereId = happenings?.find(({ activity }) => activity.subject?.id === id)?.activity.where
    .id;
  expect(whereId).toBeTruthy();
  await server.route(
    "**/api/tokuly.engagement.v1.EngagementService/BatchGetEngagement*",
    async (route) => {
      const response = await route.fetch();
      const said = fromBinary(engagement.BatchGetEngagementResponseSchema, await response.body());
      for (const each of said.engagements) if (each.subject?.id === id) each.whereId = whereId!;
      await route.fulfill({
        response,
        body: Buffer.from(toBinary(engagement.BatchGetEngagementResponseSchema, said)),
      });
    },
  );
  const lead = page.getByRole("menuitem", { name: "マップで見る" });
  await page.goto(`/ask/q/${id}`);
  await expect(page.getByText("しぶや！")).toBeVisible();
  await page.getByRole("button", { name: "その他" }).first().click();
  await lead.click();
  await expect(page.getByTestId("post-card")).toContainText("質問に答えたよ！", {
    timeout: 20_000,
  });

  // A room nobody of whom is on the map keeps the entry, dimmed.
  const SPACES = "tokuly.spaces.v1.SpaceService";
  const open = async (host: Account, title: string) =>
    (
      await rpc<{ space: { id: string } }>(
        request,
        `${SPACES}/CreateSpace`,
        { audience: "SPACE_AUDIENCE_PUBLIC", title },
        host,
      )
    ).space.id;
  const away = await createAccount(request, "ren");
  await befriend(request, me, away);
  await page.goto(`/spaces/${await open(away, "おうちラジオ")}`);
  await page.getByRole("button", { name: "その他" }).first().click();
  await expect(lead).toHaveAccessibleDescription("まだマップにいないよ。");

  await page.goto(`/spaces/${await open(aoi, "しぶやラジオ")}`);
  await page.getByRole("button", { name: "その他" }).first().click();
  await expect(lead).toHaveAccessibleDescription("");
  await lead.click();
  await expect(page).toHaveURL(/\/map/);
  await expect(pinOf(page, aoi)).toBeInViewport({ ratio: 1, timeout: 20_000 });
});

test("a call leads to the other one on the map, and goes on beside it", async ({
  page,
  me,
  request,
}) => {
  needs(page, "microphone");
  const aoi = await friendAt(request, me, "Aoi", [0.002, 0.002]);
  const { conversation } = await rpc<{ conversation: { id: string } }>(
    request,
    "tokuly.chat.v1.ConversationService/OpenDirect",
    { userId: aoi.userId },
    me,
  );
  await page.goto(`/chat/${conversation.id}`);
  await page.getByRole("button", { name: "音声通話" }).click();
  await page.getByTestId("call-on-map").click();
  await expect(page).toHaveURL(/\/map/);
  await expect(page.getByTestId("small-player")).toHaveAttribute("data-kind", "call");
  await expect(pinOf(page, aoi)).toBeInViewport({ ratio: 1, timeout: 20_000 });
});
