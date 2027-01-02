import type { APIRequestContext, Browser, Locator, Page } from "@playwright/test";
import { promptReached } from "./moment-prompt";
import { postMoment } from "./moments";
import { discPicture, uploadPicture } from "./pictures";
import { droppableConnection, holdAnswers, pushes } from "./races";
import { standIn } from "./server";
import { publishedPack } from "./stamp-packs";
import {
  type Account,
  adminAccount,
  answerSignOut,
  atRest,
  befriend,
  createAccount,
  createSharingAccount,
  dragDown,
  expect,
  has,
  howToAllow,
  keepTheMouse,
  make,
  mapAtRest,
  OF_THE_WEB,
  PASSWORD,
  permissionSays,
  pressUnderToast,
  restOnToast,
  rpc,
  shareHere,
  shareLocation,
  test,
} from "./support";

/** Where the browser is (the Playwright config's geolocation): Shibuya crossing. */
const HERE = { lat: 35.6595, lng: 139.7005 };

interface FriendLocation {
  userId: string;
  position?: { lat: number; lng: number };
  sharingPaused?: boolean;
  precision?: string;
}

/** A location sample as the API takes it, recorded `minutesAgo` minutes ago. */
function sample(lat: number, lng: number, minutesAgo = 0, extra: Record<string, unknown> = {}) {
  return {
    position: { lat, lng },
    accuracyMeters: 10,
    recordedAt: new Date(Date.now() - minutesAgo * 60_000).toISOString(),
    ...extra,
  };
}

/** Reports positions for an account through the API (what a phone in someone's pocket does). */
async function report(
  request: APIRequestContext,
  who: Account,
  ...samples: (ReturnType<typeof sample> & { mocked?: boolean })[]
) {
  await rpc(request, "tokuly.geo.v1.LocationService/ReportLocations", { samples }, who);
}

/** Where `viewer` sees `subject`, if at all. */
async function seenLocation(
  request: APIRequestContext,
  viewer: Account,
  subject: Account,
): Promise<FriendLocation | undefined> {
  const response = await rpc<{ locations?: FriendLocation[] }>(
    request,
    "tokuly.geo.v1.LocationService/ListFriendLocations",
    {},
    viewer,
  );
  return response.locations?.find((location) => location.userId === subject.userId);
}

/** Opens the map and waits until the browser's own position is on it (so it has been reported, too). */
async function openMap(page: Page, path = "/map") {
  await page.goto(path);
  await shareHere(page);
}

/**
 * Asks the map itself what it painted for a friend's "somewhere around here"
 * area: the height in degrees of latitude of the shape on screen (0 when
 * nothing is drawn). A 2 km radius is about 0.036°.
 */
async function drawnAreaHeight(page: Page, account: Account): Promise<number> {
  return page.evaluate((userId) => {
    type Feature = { properties: { id?: string }; geometry: { coordinates: unknown } };
    const holder = document.querySelector("[data-map-frame] .maplibregl-map") as
      | (Element & {
          tokulyMap?: { queryRenderedFeatures(options: { layers: string[] }): Feature[] };
        })
      | null;
    const drawn = (
      holder?.tokulyMap?.queryRenderedFeatures({ layers: ["tokuly-areas-fill"] }) ?? []
    ).filter((feature) => feature.properties.id === userId);
    const latitudes: number[] = [];
    const collect = (value: unknown) => {
      if (!Array.isArray(value)) return;
      if (typeof value[0] === "number") latitudes.push(value[1] as number);
      else for (const entry of value) collect(entry);
    };
    for (const feature of drawn) collect(feature.geometry.coordinates);
    return latitudes.length ? Math.max(...latitudes) - Math.min(...latitudes) : 0;
  }, account.userId);
}

/** The friend's area is really on the map, and about as wide as the blur (not a dot). */
async function expectDrawnArea(page: Page, account: Account) {
  await expect
    .poll(() => drawnAreaHeight(page, account), { timeout: 20_000 })
    .toBeGreaterThan(0.025);
}

const pinOf = (page: Page, account: Account) =>
  page.locator(`[data-testid="friend-pin"][data-user-id="${account.userId}"]`);

/** What the happenings layer draws for a person: the buttons it gives a screen reader. */
const happeningOf = (page: Page, account: Account) =>
  page.locator(`[data-testid="happening"][data-user-id="${account.userId}"]`);

/**
 * Taps what the canvas draws for a person, once it rests: a tap stops a camera on its way. The kind
 * of the thing tapped, or nothing while there is none.
 */
async function tapHappening(page: Page, account: Account): Promise<string | undefined> {
  const find = () =>
    page.getByTestId("happenings").evaluate((canvas, userId) => {
      const { tokulyHappenings } = canvas as HTMLCanvasElement & {
        tokulyHappenings: {
          drawn: { x: number; y: number; top: { kind: string; user?: { id: string } } }[];
        };
      };
      const box = canvas.getBoundingClientRect();
      const entry = tokulyHappenings.drawn.find(({ top }) => top.user?.id === userId);
      return entry && { kind: entry.top.kind, x: box.x + entry.x, y: box.y + entry.y };
    }, account.userId);
  // A tap on a map that flies ends the flight, and what was tapped is somewhere else.
  await mapAtRest(page);
  let drawn = await find();
  await expect(async () => {
    const before = drawn;
    await page.waitForTimeout(400);
    drawn = await find();
    expect(
      Math.hypot((drawn?.x ?? 0) - (before?.x ?? 0), (drawn?.y ?? 0) - (before?.y ?? 0)),
    ).toBeLessThan(1);
  }).toPass({ timeout: 10_000, intervals: [0] });
  if (drawn) await page.mouse.click(drawn.x, drawn.y);
  return drawn?.kind;
}

/** Opens one's own sheet, by the 👻 button, at one of its parts. */
async function openMine(page: Page, part: string) {
  await page.getByRole("button", { name: "ゴーストモード" }).click();
  await page.getByTestId("me-sheet").getByRole("tab", { name: part }).click();
}

async function openMore(page: Page, entry: string) {
  await page.getByRole("button", { name: "もっと", exact: true }).click();
  await page.getByRole("menuitem", { name: entry }).click();
}

/** What もっと has first. */
const openSos = (page: Page) => openMore(page, "SOS");

/** Horizontal distance in pixels from my own pin to a friend's. */
async function offsetFromMe(page: Page, pin: Locator): Promise<number> {
  const [mine, theirs] = await Promise.all([
    page.getByTestId("own-pin").boundingBox(),
    pin.boundingBox(),
  ]);
  if (!mine || !theirs) return Number.NaN;
  return theirs.x + theirs.width / 2 - (mine.x + mine.width / 2);
}

/** A friend of `me` with a position `north` / `east` degrees away from the browser. */
async function friendAt(
  request: APIRequestContext,
  me: Account,
  name: string,
  north: number,
  east: number,
  extra: Record<string, unknown> = {},
): Promise<Account> {
  const friend = await createSharingAccount(request, name);
  await befriend(request, me, friend);
  await report(request, friend, sample(HERE.lat + north, HERE.lng + east, 0, extra));
  return friend;
}

test.beforeEach(({ request, me }) => shareLocation(request, me));

test("a friend's pin appears on the map and moves when they report a new position", async ({
  page,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  await openMap(page);
  const pin = pinOf(page, aoi);
  await expect(pin).toBeVisible();
  // The map settles on my own position first; measure against my pin so camera moves do not count.
  await expect.poll(() => offsetFromMe(page, pin)).toBeGreaterThan(5);
  const before = await offsetFromMe(page, pin);

  await report(request, aoi, sample(HERE.lat + 0.001, HERE.lng + 0.004));
  await expect
    .poll(() => offsetFromMe(page, pin), { timeout: 20_000 })
    .toBeGreaterThan(before + 40);
});

test("a request I accept on another device brings the new friend to a map already open", async ({
  page,
  me,
  request,
}) => {
  await friendAt(request, me, "Mio", 0.002, 0.001);
  const aoi = await createSharingAccount(request, "Aoi");
  // Well beside Mio: two pins closer than a face is wide are one stack, and the map opens on 0.001° as 57 points.
  await report(request, aoi, sample(HERE.lat + 0.001, HERE.lng - 0.002));
  await openMap(page);
  await expect(page.getByTestId("friend-pin")).toHaveCount(1);
  // `befriend` accepts as its second account: here mine, outside this page.
  await befriend(request, aoi, me);
  await expect(pinOf(page, aoi)).toBeVisible({ timeout: 20_000 });
});

test("a friend's moment of today sits on the map where it was taken and opens it", async ({
  page,
  me,
  request,
}) => {
  test.setTimeout(90_000);
  const aoi = await friendAt(request, me, "Aoi", 0.002, -0.002);
  promptReached([me, aoi]);
  const moment = await postMoment(request, aoi, { onMap: true });
  // Mine unlocks theirs: before that the map shows none.
  await postMoment(request, me, { color: [40, 160, 220] });

  await openMap(page);
  await expect(happeningOf(page, aoi)).toHaveAttribute("data-kind", "post", { timeout: 20_000 });
  // Pressed once: what one press opens stays until it is closed.
  expect(await tapHappening(page, aoi)).toBe("post");
  await expect(page.getByTestId("post-card")).toBeVisible();
  await page.getByTestId("post-card").getByRole("link", { name: "ひらく" }).click();
  await expect(page).toHaveURL(new RegExp(`/moments/${moment}$`));
  await expect(page.getByTestId("moment-detail")).toBeVisible();
});

test("nothing a friend did lies under the card of sharing, and it is there again beside it", async ({
  page,
  me,
  request,
}) => {
  test.setTimeout(90_000);
  const aoi = await friendAt(request, me, "Aoi", 0.002, -0.002);
  promptReached([me, aoi]);
  await postMoment(request, aoi, { onMap: true });
  await postMoment(request, me, { color: [40, 160, 220] });
  await page.goto(`/map?friend=${aoi.userId}`);
  await expect(page.getByTestId("friend-sheet")).toBeVisible({ timeout: 20_000 });
  await page.keyboard.press("Escape");
  const notice = page.getByTestId("sharing-notice");
  await expect(notice).toBeVisible();
  const boxOf = async (part: Locator) => {
    const box = await part.boundingBox();
    if (!box) throw new Error("not on the screen");
    return box;
  };
  /** Drags the map until the friend's face has its middle there. */
  const bring = async (x: number, y: number) => {
    const face = await boxOf(pinOf(page, aoi));
    const { width, height } = page.viewportSize() ?? { width: 0, height: 0 };
    const from = { x: width * 0.6, y: height * 0.6 };
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + x - face.x - face.width / 2, from.y + y - face.y - 32, {
      steps: 12,
    });
    // Held still before it is let go: the map does not glide on.
    await page.waitForTimeout(200);
    await page.mouse.up();
  };
  /** The form of each thing the canvas draws: bubbles and badges. A screen reader has the list whatever is drawn. */
  const drawn = () =>
    page.getByTestId("happenings").evaluate((canvas) => {
      const { tokulyHappenings } = canvas as HTMLCanvasElement & {
        tokulyHappenings: { drawn: { form: string }[] };
      };
      return tokulyHappenings.drawn.map(({ form }) => form);
    });
  const card = await boxOf(notice);
  await mapAtRest(page);
  // At its lower edge: the bubble above the face and the badge at its foot would both be under the card.
  await bring(card.x + card.width / 2, card.y + card.height - 26);
  await expect.poll(drawn).toEqual([]);
  await bring(card.x + card.width / 2, card.y + card.height + 130);
  await expect.poll(drawn).toEqual(["bubble"]);
});

test("the layer rests on a map left open, and moves again when something comes", async ({
  page,
  me,
  request,
}) => {
  test.setTimeout(90_000);
  const aoi = await friendAt(request, me, "Aoi", 0.002, -0.002);
  promptReached([me, aoi]);
  await postMoment(request, aoi, { onMap: true });
  await postMoment(request, me, { color: [40, 160, 220] });
  await openMap(page);
  await expect(happeningOf(page, aoi)).toBeVisible({ timeout: 20_000 });
  /** How many frames the layer draws in two seconds. */
  const frames = () =>
    page.getByTestId("happenings").evaluate(async (canvas) => {
      const { tokulyHappenings } = canvas as HTMLCanvasElement & {
        tokulyHappenings: { frames: number };
      };
      const before = tokulyHappenings.frames;
      await new Promise((resolve) => setTimeout(resolve, 2_000));
      return tokulyHappenings.frames - before;
    });
  // Nothing happens: a frame now and then for a pin that moved, never one after the other.
  await expect.poll(frames, { timeout: 30_000 }).toBeLessThan(5);

  await postNote(request, aoi, "カフェなう");
  await page.waitForTimeout(1_100);
  // The phone in their pocket goes on reporting: what they did shows from then on.
  await report(request, aoi, sample(HERE.lat + 0.002, HERE.lng - 0.002));
  await expect.poll(frames, { timeout: 20_000, intervals: [0] }).toBeGreaterThan(5);
  await expect.poll(frames, { timeout: 30_000 }).toBeLessThan(5);
});

test("a friend's new note pops where they posted it and opens, also while they hide their position", async ({
  page,
  me,
  request,
}) => {
  test.setTimeout(90_000);
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.002);
  const ren = await friendAt(request, me, "Ren", -0.001, -0.002);
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/SetGhostMode",
    { userIds: [me.userId], mode: "GHOST_MODE_FROZEN" },
    ren,
  );
  const notes: Record<string, string> = {};
  const service = "tokuly.notes.v1.NoteService";
  for (const friend of [aoi, ren]) {
    const { version } = await rpc<{ version: number }>(
      request,
      `${service}/GetNoteRules`,
      {},
      friend,
    );
    await rpc(request, `${service}/AgreeToNoteRules`, { version }, friend);
    const { note } = await rpc<{ note: { id: string } }>(
      request,
      `${service}/CreateNote`,
      { visibility: "VISIBILITY_FRIENDS", text: "カフェなう", onMap: true },
      friend,
    );
    notes[friend.userId] = note.id;
    await page.waitForTimeout(1_100);
    // The phone in their pocket goes on reporting, whoever may see it.
    await report(request, friend, sample(HERE.lat + (friend === aoi ? 0.001 : -0.001), HERE.lng));
  }
  await openMap(page);
  await expect(pinOf(page, ren)).toBeVisible();
  await expect(happeningOf(page, aoi)).toHaveAttribute("data-kind", "post", { timeout: 20_000 });
  await expect(happeningOf(page, ren)).toHaveAttribute("data-kind", "post");

  // Calm: what was posted waits in the feed, and the map is pins again.
  await openMore(page, "しずかなマップにする");
  await expect(page.getByTestId("calm-bar")).toContainText("しずかなマップ");
  await expect(happeningOf(page, aoi)).toHaveCount(0);
  await page.getByTestId("calm-close").click();
  await expect(page.getByTestId("calm-bar")).toHaveCount(0);
  await expect(happeningOf(page, aoi)).toHaveCount(1);
  expect(await tapHappening(page, aoi)).toBe("post");
  await expect(page).toHaveURL(new RegExp(notes[aoi.userId] as string));
});

/** Posts a note for the caller's friends, on the map unless told otherwise. */
async function postNote(
  request: APIRequestContext,
  account: Account,
  text: string,
  onMap = true,
): Promise<void> {
  const service = "tokuly.notes.v1.NoteService";
  const { version } = await rpc<{ version: number }>(
    request,
    `${service}/GetNoteRules`,
    {},
    account,
  );
  await rpc(request, `${service}/AgreeToNoteRules`, { version }, account);
  await rpc(
    request,
    `${service}/CreateNote`,
    { visibility: "VISIBILITY_FRIENDS", text, onMap },
    account,
  );
}

test("what a friend posts while I look is there at once, and two at one spot are a stack that lists both", async ({
  page,
  me,
  request,
}) => {
  test.setTimeout(90_000);
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.002);
  const mei = await friendAt(request, me, "Mei", 0.001, 0.002);
  await openMap(page);
  await expect(page.getByTestId("cluster-pin").or(pinOf(page, aoi)).first()).toBeVisible();
  // Let the layer have its first look, so that what comes now is news.
  await expect(page.getByTestId("happenings")).toBeAttached();
  await postNote(request, aoi, "地図にのせない", false);
  await postNote(request, aoi, "カフェなう");
  const happening = page.getByTestId("happening");
  await expect(happening).toHaveCount(1, { timeout: 10_000 });
  await expect(happening).toContainText("カフェなう");
  await postNote(request, mei, "わたしも");
  await expect(page.locator('[data-testid="happening"][data-form="stack"]')).toHaveCount(1, {
    timeout: 20_000,
  });
  await tapHappening(page, mei);
  const panel = page.getByTestId("happenings-panel");
  await expect(panel).toContainText("カフェなう");
  await expect(panel).toContainText("わたしも");
  await expect(panel).not.toContainText("地図にのせない");
  // Theirs: nothing to do with it but open it.
  await expect(panel.getByRole("button", { name: /のメニュー/ })).toHaveCount(0);
});

test("my own note is on my map until I take it off, and stays a note", async ({
  page,
  me,
  request,
}) => {
  await openMap(page);
  // The pin stands at the device's own reading: a note gets its place once the server has it too.
  await expect
    .poll(async () => (await myLocation(request, me)).postedPlace, { timeout: 20_000 })
    .toBe("POSTED_PLACE_READY");
  await postNote(request, me, "ここにいるよ");
  const mine = happeningOf(page, me);
  await expect(mine).toHaveCount(1, { timeout: 20_000 });
  await tapHappening(page, me);
  const card = page.getByTestId("post-card");
  await expect(card).toContainText("ここにいるよ");
  await card.getByRole("button", { name: "地図から外す" }).click();
  await expect(page.getByText("地図から外したよ")).toBeVisible();
  await expect(mine).toHaveCount(0);
  await expect(card).toHaveCount(0);
  await page.reload();
  await expect(page.getByTestId("own-pin")).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(3_000);
  await expect(mine).toHaveCount(0);
});

test("a composer says why a post would not be on the map, and lets it be once it would", async ({
  page,
  me,
  request,
}) => {
  const aoi = await createAccount(request, "Aoi");
  await befriend(request, me, aoi);
  const service = "tokuly.notes.v1.NoteService";
  const { version } = await rpc<{ version: number }>(request, `${service}/GetNoteRules`, {}, me);
  await rpc(request, `${service}/AgreeToNoteRules`, { version }, me);
  const onTheMap = page.getByRole("switch", { name: /地図にのせる/ });
  const compose = async () => {
    await page.goto("/notes?tab=home");
    await make(page, "ノートを書く");
    await expect(onTheMap).toBeVisible();
  };

  // No position of mine has reached the server (this page does not share one).
  await compose();
  await expect(page.getByText("いまの場所がとどいてないよ")).toBeVisible();
  await expect(onTheMap).toBeDisabled();
  await expect(onTheMap).not.toBeChecked();

  // One that another app made up.
  await report(request, me, { ...sample(HERE.lat, HERE.lng), mocked: true });
  await compose();
  await expect(page.getByText("ほかのアプリが場所を決めてるみたい")).toBeVisible();
  await expect(onTheMap).toBeDisabled();

  await report(request, me, sample(HERE.lat, HERE.lng));
  await compose();
  await expect(page.getByText("これが見えるともだちに、いまの場所も見えるよ")).toBeVisible();
  await expect(onTheMap).toBeChecked();

  // Hidden from everybody: off, until they turn it on.
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/SetGhostMode",
    { userIds: [], mode: "GHOST_MODE_FROZEN" },
    me,
  );
  await compose();
  await expect(page.getByText("ゴーストモード中だから、オフにしてあるよ")).toBeVisible();
  await expect(onTheMap).not.toBeChecked();
  await onTheMap.click();
  await expect(onTheMap).toBeChecked();
});

test("a pin shows battery and how long the friend has been there, and so does their sheet", async ({
  page,
  me,
  request,
}) => {
  const ren = await createSharingAccount(request, "Ren");
  await befriend(request, me, ren);
  const spot = [HERE.lat - 0.002, HERE.lng + 0.002] as const;
  await report(
    request,
    ren,
    sample(...spot, 125, { batteryPercent: 60 }),
    sample(...spot, 60, { batteryPercent: 50 }),
    sample(...spot, 0, { batteryPercent: 42, charging: true }),
  );

  await openMap(page);
  const pin = pinOf(page, ren);
  await expect(pin.getByTestId("battery")).toContainText("42");
  await expect(pin.getByTestId("pin-caption")).toHaveText("2時間");

  await pin.click();
  const sheet = page.getByTestId("friend-sheet");
  await expect(sheet.getByRole("heading", { name: "Ren", exact: true })).toBeVisible();
  await expect(sheet.getByTestId("friend-facts")).toContainText("ここに2時間");
  await expect(sheet.getByTestId("friend-facts")).toContainText("充電中");
  // Walking distance and time, because we both see each other precisely.
  await expect(sheet.getByTestId("friend-where")).toContainText("m先");
  await expect(sheet.getByTestId("travel-time")).toContainText("分");
});

test("opening a friend's pin counts as a map view for them", async ({ page, me, request }) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  await openMap(page, `/map?friend=${aoi.userId}`);
  await expect(
    page.getByTestId("friend-sheet").getByRole("heading", { name: "Aoi", exact: true }),
  ).toBeVisible();
  await expect
    .poll(
      async () =>
        (
          await rpc<{ viewerCount?: number }>(
            request,
            "tokuly.social.v1.InteractionService/GetMapViews",
            {},
            aoi,
          )
        ).viewerCount ?? 0,
    )
    .toBe(1);
});

test("a blurred friend is drawn as an area, without distance, route or trip", async ({
  page,
  me,
  request,
}) => {
  const mio = await friendAt(request, me, "Mio", 0.02, -0.02);
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/SetGhostMode",
    { userIds: [me.userId], mode: "GHOST_MODE_BLURRED" },
    mio,
  );

  await openMap(page, `/map?friend=${mio.userId}`);
  const pin = pinOf(page, mio);
  await expect(pin).toHaveAttribute("data-precision", "blurred");
  await expectDrawnArea(page, mio);
  await expect(pin.getByTestId("pin-stem")).toHaveCount(0);
  await expect(pin.getByTestId("pin-caption")).toHaveText("このへん");

  const sheet = page.getByTestId("friend-sheet");
  await expect(sheet.getByTestId("friend-where")).toContainText("おおよその場所だけ見えてるよ");
  await expect(sheet.getByTestId("friend-where")).not.toContainText("m先");
  await expect(sheet.getByTestId("travel-time")).toHaveCount(0);
  await expect(sheet.getByRole("button", { name: "向かう" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});

test("freezing ghost mode stops my pin for the friend and stays visible on the map", async ({
  page,
  context,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  await openMap(page);
  const near = (target: { lat: number; lng: number }) => async () => {
    const position = (await seenLocation(request, aoi, me))?.position;
    return position ? Math.abs(position.lat - target.lat) + Math.abs(position.lng - target.lng) : 1;
  };
  await expect.poll(near(HERE), { timeout: 20_000 }).toBeLessThan(0.0005);

  await page.getByRole("button", { name: "ゴーストモード" }).click();
  await page.getByTestId("ghost-panel").getByTestId("ghost-frozen").click();
  const indicator = page.getByTestId("ghost-indicator");
  await expect(indicator).toContainText("フリーズ中");
  await expect(indicator).toContainText("みんなに");

  // I walk away: the friend keeps seeing the spot where I froze.
  const moved = { lat: HERE.lat + 0.01, lng: HERE.lng + 0.01 };
  await context.setGeolocation({ latitude: moved.lat, longitude: moved.lng, accuracy: 12 });
  await page.waitForTimeout(8000);
  expect(await near(HERE)()).toBeLessThan(0.0005);

  // Back to precise: the friend gets the live position, which proves it was being reported all along.
  await indicator.click();
  await page.getByTestId("ghost-panel").getByTestId("ghost-precise").click();
  await expect(indicator).toHaveCount(0);
  await expect.poll(near(moved), { timeout: 20_000 }).toBeLessThan(0.0005);
});

test("everything about how I am seen is in one sheet", async ({ page, me: _me }, testInfo) => {
  const sheet = page.getByTestId("me-sheet");
  const height = async () => (await sheet.boundingBox())?.height;
  await openMap(page);
  await page.getByTestId("own-pin").click();
  await expect(sheet.getByRole("tab", { name: "共有" })).toHaveAttribute("aria-selected", "true");
  await expect(sheet.getByTestId("map-views")).toBeVisible();
  await page.waitForTimeout(600);
  const tall = await height();
  for (const [tab, panel] of [
    ["ゴースト", "ghost"],
    ["みまもり", "safety"],
    ["おでかけ", "trips"],
    ["リンク", "shares"],
  ] as const) {
    await sheet.getByRole("tab", { name: tab }).click();
    await expect(sheet.getByTestId(`${panel}-panel`)).toBeVisible();
    expect(await height()).toBe(tall);
    await page.screenshot({ path: testInfo.outputPath(`me-${panel}.png`) });
  }
  // One sheet: closing it from any part leaves the map.
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);

  // The address of a part opens the sheet at it.
  await page.goto("/map?panel=shares");
  await expect(sheet.getByTestId("shares-panel")).toBeVisible();
});

test("もっと has what changes the map, and SOS before it", async ({ page, me: _me }, testInfo) => {
  await page.goto("/map?panel=sos");
  await expect(page.getByTestId("sos-sheet").getByTestId("sos-hold")).toBeVisible({
    timeout: 30_000,
  });
  await page.getByTestId("sos-sheet").getByRole("button", { name: "閉じる" }).click();
  await page.getByRole("button", { name: "もっと", exact: true }).click();
  await expect(page.getByRole("menuitem")).toHaveText([
    "SOS",
    "1日をリプレイ",
    "まんなかで集まる",
    "みんなのなわばりを見る",
    "しずかなマップにする",
  ]);
  await page.screenshot({ path: testInfo.outputPath("more.png") });
});

test("every state of the map is named by one bar, in one place, and left there", async ({
  page,
  me: _me,
}, testInfo) => {
  test.setTimeout(60_000);
  await openMap(page);
  const places: { x: number; bottom: number; width: number }[] = [];
  for (const [entry, state] of [
    ["1日をリプレイ", "replay"],
    ["まんなかで集まる", "meet"],
    ["みんなのなわばりを見る", "footprints"],
    ["しずかなマップにする", "calm"],
  ] as const) {
    await openMore(page, entry);
    const bar = page.getByTestId(`${state}-bar`);
    await expect(bar.getByRole("heading")).toBeVisible();
    await expect(page.getByRole("menuitem")).toHaveCount(0);
    await page.screenshot({ path: testInfo.outputPath(`state-${state}.png`) });
    const box = await bar.boundingBox();
    if (box) places.push({ x: box.x, bottom: box.y + box.height, width: box.width });
    await page.getByTestId(`${state}-close`).click();
    await expect(bar).toHaveCount(0);
  }
  expect(places).toHaveLength(4);
  for (const place of places) expect(place).toEqual(places[0]);
});

test("what is going on is in one line, an SOS first, and nothing moves for it", async ({
  page,
  me,
  request,
}, testInfo) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/SetGhostMode",
    { mode: "GHOST_MODE_BLURRED" },
    me,
  );
  await openMap(page);
  const ghost = page.getByTestId("ghost-indicator");
  await expect(ghost).toBeVisible();
  // What the mouse is over lifts a little.
  await page.mouse.move(0, 0);
  const before = await ghost.boundingBox();
  await rpc(request, "tokuly.geo.v1.SafetyService/TriggerSos", { message: "まよった" }, aoi);
  const sos = page.getByTestId("map-status").getByTestId("sos-friend");
  await expect(sos).toBeInViewport({ ratio: 1, timeout: 20_000 });
  const [first, then] = [await sos.boundingBox(), await ghost.boundingBox()];
  expect(first?.y).toBeCloseTo(before?.y ?? 0, 0);
  expect(first?.x).toBeCloseTo(before?.x ?? 0, 0);
  expect(then?.y).toBeCloseTo(before?.y ?? 0, 0);
  expect(then?.x).toBeGreaterThan((first?.x ?? 0) + (first?.width ?? 0));
  await page.screenshot({ path: testInfo.outputPath("status-line.png") });
});

test("ghost mode can be set for one friend only", async ({ page, me, request }) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  const ren = await friendAt(request, me, "Ren", -0.001, 0.002);
  await openMap(page);
  await expect
    .poll(async () => (await seenLocation(request, aoi, me))?.precision, { timeout: 20_000 })
    .toBe("GHOST_MODE_PRECISE");

  await page.getByRole("button", { name: "ゴーストモード" }).click();
  const row = page.getByTestId("ghost-friend-row").filter({ hasText: "Aoi" });
  await row.getByRole("radio", { name: "ぼかし" }).click();
  await expect(row).toContainText("別の設定");
  await expect(page.getByTestId("ghost-indicator")).toContainText("1人に");

  await expect
    .poll(async () => (await seenLocation(request, aoi, me))?.precision)
    .toBe("GHOST_MODE_BLURRED");
  expect((await seenLocation(request, ren, me))?.precision).toBe("GHOST_MODE_PRECISE");
});

test("a map reaction from a friend plays on the map", async ({ page, me, request }) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  await openMap(page);
  // The realtime connection may still be coming up: send until one arrives live.
  await expect(async () => {
    await rpc(
      request,
      "tokuly.social.v1.InteractionService/SendMapReaction",
      { userIds: [me.userId], kind: "MAP_REACTION_KIND_HEARTS", intensity: 3 },
      aoi,
    );
    await expect(page.getByTestId("effect-reaction").first()).toContainText("Aoiから", {
      timeout: 4000,
    });
  }).toPass({ timeout: 30_000 });
});

test("a friend's stamp is called by its name, and flies under what the map says", async ({
  page,
  me,
  request,
}) => {
  // Whoever is not on the map throws from its top, where the words are.
  const pack = await publishedPack(request, { stamps: 1 });
  await befriend(request, me, pack.creator);
  await openMap(page);
  const said = page.getByTestId("effect-reaction");
  // Watched from before the first is thrown: how far under the words each frame's highest one is.
  const under = await page.evaluateHandle(() => {
    const seen = { highest: Number.POSITIVE_INFINITY };
    const look = () => {
      const words = document.querySelector('[data-testid="effect-reaction"]');
      for (const glyph of document.querySelectorAll('span[style*="will-change"]')) {
        // Where it is well to be seen: its two ends fade.
        if (words && Number(getComputedStyle(glyph).opacity) > 0.5)
          seen.highest = Math.min(
            seen.highest,
            glyph.getBoundingClientRect().top - words.getBoundingClientRect().bottom,
          );
      }
      requestAnimationFrame(look);
    };
    look();
    return seen;
  });
  // The realtime connection may still be coming up: send until one arrives live.
  await expect(async () => {
    await rpc(
      request,
      "tokuly.social.v1.InteractionService/SendMapReaction",
      {
        userIds: [me.userId],
        kind: "MAP_REACTION_KIND_STAMP",
        stampId: pack.stampIds[0],
        intensity: 5,
      },
      pack.creator,
    );
    await expect(said.first()).toContainText(`${pack.name}1`, { timeout: 4000 });
  }).toPass({ timeout: 30_000 });
  await expect(page.locator('span[style*="will-change"]')).toHaveCount(0);
  const { highest } = await under.jsonValue();
  expect(highest).toBeLessThan(Number.POSITIVE_INFINITY);
  expect(highest).toBeGreaterThanOrEqual(0);
});

test("a friend's stamp stays over the toasts of a phone", async ({
  page,
  me,
  request,
}, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "on wide screens they stand in a corner");
  const pack = await publishedPack(request, { stamps: 1 });
  await befriend(request, me, pack.creator);
  const asking = await Promise.all(
    ["Aoi", "Hina", "Ren"].map((name) => createAccount(request, name)),
  );
  // Whose place is not known is hit in the middle of the map; anybody else, where they are.
  await page.context().clearPermissions();
  await page.goto("/map");
  await mapAtRest(page);
  const said = page.getByTestId("effect-reaction");
  const flying = page.locator('[data-map-frame] span[style*="will-change"]');
  const throwOne = () =>
    rpc(
      request,
      "tokuly.social.v1.InteractionService/SendMapReaction",
      {
        userIds: [me.userId],
        kind: "MAP_REACTION_KIND_STAMP",
        stampId: pack.stampIds[0],
        intensity: 5,
      },
      pack.creator,
    );
  // The realtime connection may still be coming up: send until one arrives live.
  await expect(async () => {
    await throwOne();
    await expect(said.first()).toBeVisible({ timeout: 4000 });
  }).toPass({ timeout: 30_000 });
  await expect(flying).toHaveCount(0);

  await Promise.all(
    asking.map((one) =>
      rpc(request, "tokuly.social.v1.FriendService/SendFriendRequest", { userId: me.userId }, one),
    ),
  );
  await Promise.all(
    ["Aoi", "Hina", "Ren"].map(async (name) => {
      const toast = page.locator("[data-sonner-toast]", { hasText: name });
      await expect(toast).toBeVisible();
      await atRest(toast);
    }),
  );
  // How far over the highest toast that stands as it is thrown each frame's lowest one looks out:
  // another that comes on the way (a mission is cleared) comes over it.
  const over = await page.evaluateHandle(() => {
    const seen = { least: Number.POSITIVE_INFINITY };
    const standing = [...document.querySelectorAll("[data-sonner-toast]")];
    const look = () => {
      const tops = standing
        .filter((toast) => toast.isConnected)
        .map((toast) => toast.getBoundingClientRect().top);
      for (const glyph of document.querySelectorAll(
        '[data-map-frame] span[style*="will-change"]',
      )) {
        const { top } = glyph.getBoundingClientRect();
        if (tops.length > 0 && Number(getComputedStyle(glyph).opacity) > 0.5)
          seen.least = Math.min(seen.least, Math.min(...tops) - top);
      }
      requestAnimationFrame(look);
    };
    look();
    return seen;
  });
  await throwOne();
  await expect(flying.first()).toBeAttached();
  await expect(flying).toHaveCount(0);
  const { least } = await over.jsonValue();
  expect(least).toBeLessThan(Number.POSITIVE_INFINITY);
  expect(least).toBeGreaterThan(0);
});

test("a toast is in front of a stamp in the air, whichever of them came first", async ({
  page,
  me,
  request,
}, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "on wide screens nobody's pin is where they stand");
  const pack = await publishedPack(request, { stamps: 1 });
  await befriend(request, me, pack.creator);
  const asking = await Promise.all(["Aoi", "Hina"].map((name) => createAccount(request, name)));
  await openMap(page);
  // One's own pin is where toasts stand: that is where the stamp lands.
  const { width, height } = page.viewportSize() ?? { width: 0, height: 0 };
  await page.mouse.move(width / 3, height * 0.3);
  await page.mouse.down();
  await page.mouse.move(width / 3, height * 0.65, { steps: 12 });
  await page.mouse.up();
  await mapAtRest(page);
  const flying = page.locator('[data-map-frame] span[style*="will-change"]');
  const toast = (name: string) => page.locator("[data-sonner-toast]", { hasText: name });
  const throwOne = () =>
    rpc(
      request,
      "tokuly.social.v1.InteractionService/SendMapReaction",
      {
        userIds: [me.userId],
        kind: "MAP_REACTION_KIND_STAMP",
        stampId: pack.stampIds[0],
        intensity: 5,
      },
      pack.creator,
    );
  const ask = (one: (typeof asking)[number]) =>
    rpc(request, "tokuly.social.v1.FriendService/SendFriendRequest", { userId: me.userId }, one);
  // The realtime connection may still be coming up: send until one arrives live.
  await expect(async () => {
    await throwOne();
    await expect(page.getByTestId("effect-reaction").first()).toBeVisible({ timeout: 4000 });
  }).toPass({ timeout: 30_000 });
  await expect(flying).toHaveCount(0);

  // What flies takes no tap; for this it does, so that the page says which of the two is on top.
  await page.addStyleTag({
    content: '[data-map-frame] span[style*="will-change"] { pointer-events: auto !important; }',
  });
  const met = await page.evaluateHandle(() => {
    const seen = { toast: 0, stamp: 0 };
    const look = () => {
      for (const glyph of document.querySelectorAll(
        '[data-map-frame] span[style*="will-change"]',
      )) {
        const box = glyph.getBoundingClientRect();
        const at = [box.left + box.width / 2, box.top + box.height / 2] as const;
        const all = document.elementsFromPoint(...at);
        const over = all.findIndex((one) => one.closest("[data-sonner-toast]"));
        const under = all.findIndex((one) => glyph.contains(one));
        if (over >= 0 && under >= 0) seen[over < under ? "toast" : "stamp"]++;
      }
      requestAnimationFrame(look);
    };
    look();
    return seen;
  });
  const [aoi, hina] = asking;
  if (!aoi || !hina) throw new Error("two people ask");

  // The stamp first.
  await throwOne();
  await expect(flying.first()).toBeAttached();
  await ask(aoi);
  await expect(toast("Aoi")).toBeVisible();
  await expect(flying).toHaveCount(0);
  const first = await met.jsonValue();
  expect(first.toast).toBeGreaterThan(0);
  expect(first.stamp).toBe(0);
  await expect(toast("Aoi")).toHaveCount(0);

  // The toast first.
  await ask(hina);
  await expect(toast("Hina")).toBeVisible();
  await throwOne();
  await expect(flying.first()).toBeAttached();
  await expect(flying).toHaveCount(0);
  const both = await met.jsonValue();
  expect(both.toast).toBeGreaterThan(first.toast);
  expect(both.stamp).toBe(0);
});

test("a knock is said once: by the open map, and by a toast on another page", async ({
  page,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  const knock = () =>
    rpc(request, "tokuly.social.v1.InteractionService/Knock", { userId: me.userId, count: 2 }, aoi);
  const told = page.locator("[data-sonner-toast]", { hasText: "Aoi" });
  await openMap(page);
  // The realtime connection may still be coming up: send until one arrives live.
  await expect(async () => {
    await knock();
    await expect(page.getByTestId("effect-knock").first()).toContainText("Aoi", { timeout: 4000 });
  }).toPass({ timeout: 30_000 });
  // The notification of it comes a moment after: give a toast the time to be there.
  await page.waitForTimeout(3000);
  await expect(told).toHaveCount(0);

  await page.goto("/notes");
  await expect(async () => {
    await knock();
    await expect(told.first()).toBeVisible({ timeout: 4000 });
  }).toPass({ timeout: 30_000 });
  await expect(page.getByTestId("effect-knock")).toHaveCount(0);
});

test("a call for help is said once, by the open map", async ({ page, me, request }) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  const safety = (method: string, body: object) =>
    rpc<{ sos?: { id: string } }>(request, `tokuly.geo.v1.SafetyService/${method}`, body, aoi);
  const told = page.locator("[data-sonner-toast]", { hasText: "Aoi" });
  await openMap(page);
  // The realtime connection may still be coming up: call until one arrives live.
  await expect(async () => {
    const { sos } = await safety("TriggerSos", { notifyUserIds: [me.userId] });
    try {
      const said = page.getByTestId("effect-news").and(page.getByRole("alert"));
      await expect(said.first()).toContainText("Aoi", { timeout: 4000 });
    } finally {
      await safety("ResolveSos", { sosId: sos?.id });
    }
  }).toPass({ timeout: 30_000 });
  // The notification of it comes a moment after: give a toast the time to be there.
  await page.waitForTimeout(3000);
  await expect(told).toHaveCount(0);
});

test("reactions received while away replay as a recap when the map opens", async ({
  page,
  me,
  request,
}) => {
  const aoi = await createAccount(request, "Aoi");
  await befriend(request, me, aoi);
  for (const kind of ["MAP_REACTION_KIND_HEARTS", "MAP_REACTION_KIND_EYES"]) {
    await rpc(
      request,
      "tokuly.social.v1.InteractionService/SendMapReaction",
      { userIds: [me.userId], kind, intensity: 1 },
      aoi,
    );
  }
  const pending = async () =>
    (
      await rpc<{ reactions?: unknown[] }>(
        request,
        "tokuly.social.v1.InteractionService/ListPendingMapReactions",
        {},
        me,
      )
    ).reactions?.length ?? 0;
  expect(await pending()).toBe(2);

  await openMap(page);
  await expect(page.getByTestId("effect-recap")).toContainText("るすの間にAoiから2件");
  // Played once: they are acknowledged and do not come back.
  await expect.poll(pending).toBe(0);
});

test("my reaction, a knock and the rules of buzz and bump from a friend's sheet", async ({
  page,
  me,
  request,
}) => {
  // About 5 km away: far too far for a buzz or a bump.
  const aoi = await friendAt(request, me, "Aoi", 0.03, 0.04);
  await openMap(page, `/map?friend=${aoi.userId}`);
  const sheet = page.getByTestId("friend-sheet");

  const buzz = sheet.getByTestId("nudge-buzz");
  await expect(buzz).toHaveAttribute("aria-disabled", "true");
  await expect(buzz).toContainText("200m以内にいるときだけ鳴らせるよ");
  await expect(buzz).toContainText(/いまは.+km先だよ/);
  const bump = sheet.getByTestId("nudge-bump");
  await expect(bump).toHaveAttribute("aria-disabled", "true");
  await expect(bump).toContainText("すぐそばでスマホを振り合うとバンプ");

  // Hearts fly to them and wait in their recap.
  await sheet.getByRole("button", { name: "ハート" }).click();
  await expect(page.getByText("飛ばしたよ！")).toBeVisible();
  await expect
    .poll(async () =>
      (
        await rpc<{ reactions?: { kind: string }[] }>(
          request,
          "tokuly.social.v1.InteractionService/ListPendingMapReactions",
          {},
          aoi,
        )
      ).reactions?.map((reaction) => reaction.kind),
    )
    .toEqual(["MAP_REACTION_KIND_HEARTS"]);

  // Three quick knocks go out as one burst: one request, three knocks. The
  // taps are dispatched in one go: three separate clicks each wait for the
  // page, and on a busy machine that can take longer than the pause that
  // ends a burst.
  const sent: string[] = [];
  page.on("request", (sending) => {
    if (sending.url().endsWith("/tokuly.social.v1.InteractionService/Knock"))
      sent.push(sending.url());
  });
  const knock = sheet.getByTestId("nudge-knock");
  await expect(knock).toBeVisible();
  await knock.evaluate((button: HTMLElement) => {
    button.click();
    button.click();
    button.click();
  });
  await expect(page.getByText("Aoiを3回ノックしたよ！")).toBeVisible();
  expect(sent).toHaveLength(1);
});

test("a friend's card starts a plan with them, says why something waits, and holds the rest", async ({
  page,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.01, 0.01);
  await openMap(page, `/map?friend=${aoi.userId}`);
  const tiles = page.getByTestId("friend-sheet").getByTestId("action-tiles");

  // Nothing on their reel yet: dimmed where it stands, and a press says so.
  const reel = tiles.getByRole("button", { name: "ストーリー" });
  await expect(reel).toHaveAttribute("aria-disabled", "true");
  await reel.click({ force: true });
  await expect(page.getByText("いまはストーリーがないよ")).toBeVisible();

  await tiles.getByRole("button", { name: "もっと見る" }).click();
  await expect(page.getByRole("menuitem", { name: "リンクをコピー" })).toBeVisible();
  await page.getByRole("menuitem", { name: "通報する" }).click();
  const report = page.getByRole("dialog", { name: "通報する" });
  await expect(report.getByText(`@${aoi.handle}`)).toBeVisible();
  // Until it has the focus, Escape is still the card's under it.
  await expect(report.and(page.locator(":focus-within"))).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(report).toHaveCount(0);

  await tiles.getByRole("link", { name: "予定をつくる" }).click();
  await expect(page).toHaveURL(/\/plans\/new\?invite=/);
  await expect(page.getByRole("heading", { name: "あたらしい予定" })).toBeVisible();
  await expect(page.getByRole("main").getByText("Aoi", { exact: true })).toBeVisible();
});

test("a friend's card calls them over the map", async ({ page, me, request }) => {
  const aoi = await friendAt(request, me, "Aoi", 0.01, 0.01);
  await permissionSays(page, "microphone", "denied");
  await openMap(page, `/map?friend=${aoi.userId}`);
  const tiles = page.getByTestId("friend-sheet").getByTestId("action-tiles");
  await tiles.getByRole("button", { name: "音声通話" }).click();
  // The call is there, and asks for the microphone this browser refuses (`chat.spec.ts` talks).
  await expect(page.getByText("Aoiとの通話")).toBeAttached();
  await expect(page.getByText("マイクがオフになってるよ")).toBeVisible();
});

test("a buzz works for a friend who is right here", async ({ page, me, request }) => {
  const aoi = await friendAt(request, me, "Aoi", 0.0003, 0.0003);
  await openMap(page, `/map?friend=${aoi.userId}`);
  const buzz = page.getByTestId("friend-sheet").getByTestId("nudge-buzz");
  await expect(buzz).not.toHaveAttribute("aria-disabled", "true");
  // The server needs my own position, which the browser reports as the map opens.
  await expect(async () => {
    await buzz.click();
    await expect(page.getByText("Aoiにブザーを鳴らしたよ！")).toBeVisible({ timeout: 3000 });
  }).toPass({ timeout: 30_000 });
});

test("two friends in the same spot become a gathering marker with a member list", async ({
  page,
  me,
  request,
}) => {
  const hina = await createSharingAccount(request, "Hina");
  const kai = await createSharingAccount(request, "Kai");
  await befriend(request, me, hina);
  await befriend(request, me, kai);
  await befriend(request, hina, kai);
  // Side by side for four minutes (the server wants two).
  for (const minutesAgo of [4.5, 3.5, 2.5, 1.5, 0.5]) {
    await report(request, hina, sample(HERE.lat + 0.003, HERE.lng - 0.002, minutesAgo));
    await report(request, kai, sample(HERE.lat + 0.00303, HERE.lng - 0.00197, minutesAgo - 0.3));
  }

  await openMap(page);
  const marker = page.getByTestId("gathering-pin");
  await expect(marker).toContainText("2人が集合中！");
  await expect(pinOf(page, hina)).toHaveCount(0);

  await marker.click();
  const sheet = page.getByTestId("gathering-sheet");
  await expect(sheet.getByRole("heading", { name: "2人が集合中！" })).toBeVisible();
  await expect(sheet.getByText("Hina", { exact: true })).toBeVisible();
  await expect(sheet.getByText("Kai", { exact: true })).toBeVisible();
});

test("overlapping pins stack into one and fan out on tap", async ({ page, me, request }) => {
  // A little south-west of me and about 6 m apart: one stack at any zoom the map opens with.
  const aoi = await friendAt(request, me, "Aoi", -0.0015, -0.002);
  const ren = await friendAt(request, me, "Ren", -0.00145, -0.00197);
  await openMap(page);
  const stack = page.getByTestId("cluster-pin");
  await expect(stack).toHaveAccessibleName(/2人がこのあたり/);
  await expect(pinOf(page, aoi)).toHaveCount(0);

  await stack.click();
  await expect(pinOf(page, aoi)).toBeVisible();
  await expect(pinOf(page, ren)).toBeVisible();
  const [first, second] = await Promise.all([
    pinOf(page, aoi).boundingBox(),
    pinOf(page, ren).boundingBox(),
  ]);
  expect(
    Math.abs((first?.x ?? 0) - (second?.x ?? 0)) + Math.abs((first?.y ?? 0) - (second?.y ?? 0)),
  ).toBeGreaterThan(50);

  // Whoever's sheet is open has a pin of their own; closed, the two are a stack again, as before the tap.
  await pinOf(page, aoi).click();
  const sheet = page.getByTestId("friend-sheet");
  await expect(sheet).toBeVisible();
  await expect(stack).toHaveCount(0);
  await sheet.getByRole("button", { name: "閉じる" }).click();
  await expect(stack).toHaveAttribute("aria-expanded", "false");
  await expect(pinOf(page, aoi)).toHaveCount(0);
});

test("a stack too big to fan out zooms in to where its pins part", async ({
  page,
  me,
  request,
}) => {
  // Nine friends a few metres apart: one stack at the zoom the map opens with.
  const friends = [];
  for (let index = 0; index < 9; index++)
    friends.push(await friendAt(request, me, `Crowd ${index}`, -0.0015 + index * 0.00012, -0.002));
  await openMap(page);
  // The stack of all nine, not the smaller ones it splits into.
  const stack = page.getByRole("button", { name: /^9人がこのあたり/ });
  await expect(stack).toBeVisible();

  // Zoomed in to the stack's expansion zoom: the nine split into smaller stacks and pins. (A tap
  // during the map's opening camera move is taken over by it, so the tap is tried again.)
  await expect(async () => {
    if (await stack.isVisible()) await stack.click({ timeout: 2_000 });
    await expect(stack).toHaveCount(0, { timeout: 2_000 });
  }).toPass({ timeout: 15_000 });
  await expect(
    page.getByRole("button", { name: /^[2-8]人がこのあたり|^Crowd \d$/ }).first(),
  ).toBeVisible();
});

test("the friend list sorts, searches and opens a friend", async ({ page, me, request }) => {
  await friendAt(request, me, "Aoi", 0.02, 0.02);
  await friendAt(request, me, "Ren", 0.001, 0.001);
  await openMap(page);
  await page.getByRole("button", { name: "ともだち", exact: true }).click();
  const list = page.getByTestId("friend-list");
  const rows = list.getByTestId("friend-row");
  await expect(rows).toHaveCount(2);
  // Nearest first.
  await expect(rows.first()).toContainText("Ren");

  await list.getByPlaceholder("なまえ または @ハンドル").fill("ao");
  await expect(rows).toHaveCount(1);
  await rows.first().click();
  await expect(
    page.getByTestId("friend-sheet").getByRole("heading", { name: "Aoi", exact: true }),
  ).toBeVisible();
});

async function settledView(page: Page, at: { lat: number; lng: number }) {
  return page.evaluate(
    ({ lat, lng }) =>
      new Promise<{ x: number; y: number; bottom: number }>((resolve) => {
        const holder = document.querySelector("[data-map-frame] .maplibregl-map") as Element & {
          tokulyMap: {
            isMoving(): boolean;
            once(event: "idle", listener: () => void): void;
            getPadding(): { bottom: number };
            project(lngLat: [number, number]): { x: number; y: number };
          };
        };
        const map = holder.tokulyMap;
        const read = () => {
          const { x, y } = map.project([lng, lat]);
          resolve({ x, y, bottom: map.getPadding().bottom });
        };
        if (map.isMoving()) map.once("idle", read);
        else read();
      }),
    at,
  );
}

/** How much of the map the friends' strip covers, from the map's bottom edge to the strip's top. */
async function underStrip(page: Page): Promise<number> {
  return Math.round(
    await page.evaluate(() => {
      const frame = document.querySelector("[data-map-frame]") as Element;
      const strip = document.querySelector('[data-testid="friend-carousel"]') as Element;
      return frame.getBoundingClientRect().bottom - strip.getBoundingClientRect().top;
    }),
  );
}

test("a sheet opening and closing leaves the map where it is", async ({
  page,
  me,
  request,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "phone",
    "on wide screens the side panel never comes or goes",
  );
  const spot = { lat: HERE.lat + 0.001, lng: HERE.lng + 0.001 };
  await friendAt(request, me, "Aoi", 0.001, 0.001);
  await openMap(page);
  await page.reload();
  await shareHere(page);
  await expect(page.getByTestId("friend-carousel")).toBeVisible();
  // The strip has just arrived: the map makes room for it first, and that is where it starts from.
  await expect
    .poll(async () => (await settledView(page, spot)).bottom)
    .toBe(await underStrip(page));
  const start = await settledView(page, spot);
  const expectUnmoved = async () => {
    const now = await settledView(page, spot);
    expect(Math.abs(now.x - start.x)).toBeLessThan(1);
    expect(Math.abs(now.y - start.y)).toBeLessThan(1);
  };

  await page.getByRole("button", { name: "ともだち", exact: true }).click();
  const list = page.getByTestId("friend-list");
  await expect(list.getByTestId("friend-row")).toHaveCount(1);
  await expect
    .poll(async () => (await settledView(page, spot)).bottom)
    .toBeGreaterThan(start.bottom);
  await expectUnmoved();

  await list.getByRole("button", { name: "閉じる" }).click();
  await expect(list).toBeHidden();
  await expect.poll(async () => (await settledView(page, spot)).bottom).toBe(start.bottom);
  await expectUnmoved();

  await page.reload();
  await shareHere(page);
  await expect(page.getByTestId("friend-carousel")).toBeVisible();
  await expect.poll(async () => (await settledView(page, spot)).bottom).toBe(start.bottom);
  await expectUnmoved();
});

test("slow friends are not no friends, and the map makes room for their strip when it comes", async ({
  page,
  server,
  me,
  request,
}, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "the strip is the phone's");
  await friendAt(request, me, "Aoi", 0.001, 0.001);
  let release = () => {};
  const held = new Promise<void>((resolve) => {
    release = resolve;
  });
  await server.route("**/*.FriendService/ListFriends", async (route) => {
    await held;
    await route.continue();
  });
  await openMap(page);
  // The map is there before the friends are: nothing invites someone with friends to find some.
  await expect(page.getByTestId("map-empty")).toHaveCount(0);
  release();
  await expect(page.getByTestId("friend-carousel")).toBeVisible();
  await expect(page.getByTestId("map-empty")).toHaveCount(0);
  await expect
    .poll(async () => (await settledView(page, HERE)).bottom)
    .toBe(await underStrip(page));
});

test("what the map could not read says so with another try, and never that there is nothing", async ({
  page,
  server,
  me,
  request,
}, testInfo) => {
  test.slow();
  const friend = await friendAt(request, me, "Aoi", 0.001, 0.001);
  let failing = true;
  await server.route(
    /tokuly\.(geo\.v1\.\w+|social\.v1\.(Friend|Interaction)Service|feed\.v1\.MapStoryService)\/(Get|List)/,
    (route) => (failing ? route.abort() : route.continue()),
  );

  const unread = page.getByTestId("map-unread");
  const retry = (within: Locator) => within.getByRole("button", { name: "もう一度" });
  const sheet = page.getByTestId("me-sheet");
  await page.goto("/map?panel=ghost");
  await expect(unread).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId("map-empty")).toHaveCount(0);
  const parts = [
    ["共有", "この24時間はまだ誰も見てないみたい"],
    ["ゴースト", "正確"],
    ["みまもり", "通知はまだないよ"],
    ["おでかけ", "いまはだれも移動してないみたい"],
    ["リンク", "共有中のリンクはないよ"],
  ] as const;
  for (const [tab, untrue] of parts) {
    await sheet.getByRole("tab", { name: tab }).click();
    await expect(retry(sheet).first()).toBeVisible({ timeout: 30_000 });
    await expect(sheet.getByText(untrue, { exact: true })).toHaveCount(0);
    await page.screenshot({ path: testInfo.outputPath(`unread-${tab}.png`) });
  }
  // A link to somebody, before it is known whether they are a friend.
  await page.goto(`/map?friend=${friend.userId}`);
  const refused = page.locator("[data-sonner-toast]").filter({ has: page.getByText("もう一度") });
  await expect(refused).toBeVisible({ timeout: 30_000 });
  failing = false;
  // It leaves by its time, which a map that is still starting can outlast: no wait for it to stand still.
  await refused.getByRole("button", { name: "もう一度" }).dispatchEvent("click");
  await expect(page.getByTestId("friend-sheet")).toBeVisible({ timeout: 30_000 });
  failing = true;

  await page.goto("/map?panel=ghost");
  await expect(unread).toBeVisible({ timeout: 30_000 });
  failing = false;
  await unread.click();
  await expect(unread).toHaveCount(0);
  for (const [tab, known] of parts) {
    await sheet.getByRole("tab", { name: tab }).click();
    // What was read meanwhile has come back by itself.
    await expect(async () => {
      if (await retry(sheet).count()) await retry(sheet).first().click();
      await expect(sheet.getByText(known, { exact: true }).first()).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 30_000 });
  }
});

test("where friends are says that it could not be read, and another try brings the pins", async ({
  page,
  server,
  me,
  request,
}) => {
  const friend = await friendAt(request, me, "Aoi", 0.001, 0.001);
  let failing = true;
  await server.route("**/api/tokuly.geo.v1.LocationService/ListFriendLocations", (route) =>
    failing ? route.abort() : route.continue(),
  );
  await page.goto(`/map?friend=${friend.userId}`);
  const sheet = page.getByTestId("friend-sheet");
  await expect(sheet.getByRole("button", { name: "もう一度" })).toBeVisible({ timeout: 60_000 });
  await expect(sheet.getByTestId("friend-where")).toHaveCount(0);
  const unread = page.getByTestId("map-unread");
  await expect(unread).toBeAttached();
  failing = false;
  await unread.dispatchEvent("click");
  await expect(unread).toHaveCount(0);
  await expect(sheet.getByTestId("friend-where")).toContainText("📍");
});

test("a friend who comes online while the map is read again stays online", async ({
  page,
  server,
  me,
  request,
  browser,
  baseURL,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  const connection = await droppableConnection(page);
  await openMap(page);
  await page.getByRole("button", { name: "ともだち", exact: true }).click();
  const row = page.getByTestId("friend-list").getByTestId("friend-row").filter({ hasText: "Aoi" });
  await expect(row).toBeVisible();
  await expect(row.getByLabel("online")).toHaveCount(0);

  // The connection drops; the Welcome after it reads friends' pins again. That read is answered
  // now, while Aoi is offline, and lands only after Aoi came online.
  const reconnected = await connection.drop();
  let answered = () => {};
  const read = new Promise<void>((resolve) => (answered = resolve));
  let release = () => {};
  const released = new Promise<void>((resolve) => (release = resolve));
  let landed = () => {};
  const delivered = new Promise<void>((resolve) => (landed = resolve));
  await server.route("**/api/tokuly.geo.v1.LocationService/ListFriendLocations", async (route) => {
    if (!reconnected()) return route.continue();
    const response = await route.fetch();
    answered();
    await released;
    await route.fulfill({ response }).catch(() => {});
    landed();
  });
  await read;
  const theirs = await signedInPage(browser, baseURL, aoi, []);
  await theirs.page.goto("/me");
  await expect(row.getByLabel("online")).toBeVisible({ timeout: 30_000 });

  release();
  await delivered;
  await page.waitForTimeout(1000);
  await expect(row.getByLabel("online")).toBeVisible();
  await theirs.context.close();
});

test("a trip to a friend shows for both sides and can be ended", async ({ page, me, request }) => {
  const aoi = await friendAt(request, me, "Aoi", 0.004, 0.003);
  await openMap(page, `/map?friend=${aoi.userId}`);
  const tripsOf = async (who: Account) =>
    (
      await rpc<{ trips?: { user: { id: string } }[] }>(
        request,
        "tokuly.geo.v1.TripService/ListActiveTrips",
        {},
        who,
      )
    ).trips ?? [];

  // The server must know where I am before a trip can start.
  await expect
    .poll(async () => Boolean((await seenLocation(request, aoi, me))?.position), {
      timeout: 20_000,
    })
    .toBe(true);
  await page.getByTestId("friend-sheet").getByRole("button", { name: "向かう" }).click();
  await page.getByRole("button", { name: "出発！" }).click();

  const card = page.getByTestId("trips-panel").getByTestId("trip-card");
  await expect(card).toContainText("Aoiへ");
  await expect(card).toContainText("着）");
  await expect(page.getByTestId("trip-chip")).toContainText("Aoiへ");
  await expect(page.getByTestId("trip-destination")).toBeVisible();
  // The friend I am heading to sees it too.
  await expect
    .poll(async () => (await tripsOf(aoi)).map((trip) => trip.user.id))
    .toEqual([me.userId]);

  await card.getByRole("button", { name: "おわる" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "おわる" }).click();
  await expect(card).toHaveCount(0);
  await expect.poll(async () => (await tripsOf(aoi)).length).toBe(0);
});

test("a place alert: I ask, the friend approves, it fires, I delete it", async ({
  page,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.02, 0.02);
  await openMap(page, `/map?friend=${aoi.userId}`);
  // Behind the tiles that stand in front (`SURFACES.mapCard`).
  const tiles = page.getByTestId("friend-sheet").getByTestId("action-tiles");
  await tiles.getByRole("button", { name: "もっと見る" }).click();
  await page.getByRole("menuitem", { name: "着いたら通知" }).click();

  const dialog = page.getByRole("dialog");
  await dialog.getByRole("combobox").click();
  await page.getByRole("option", { name: "じぶんがいまいる場所" }).click();
  await dialog.getByRole("switch").click();
  await dialog.getByRole("button", { name: "設定する" }).click();
  await expect(page.getByText("リクエストを送ったよ")).toBeVisible();

  await openMine(page, "みまもり");
  const row = page.getByTestId("safety-panel").getByTestId("alert-row");
  await expect(row).toContainText("Aoiが待ち合わせ場所に着いたら教えてもらう");
  await expect(row).toContainText("承認待ち");

  // The friend says yes; my list follows live.
  const alerts = await rpc<{ aboutMe: { id: string }[] }>(
    request,
    "tokuly.geo.v1.SafetyService/ListPlaceAlerts",
    {},
    aoi,
  );
  await rpc(
    request,
    "tokuly.geo.v1.SafetyService/RespondPlaceAlert",
    { alertId: alerts.aboutMe[0]?.id, approve: true },
    aoi,
  );
  await expect(row).toContainText("オン");

  // The friend is seen elsewhere, then arrives where I am.
  await report(request, aoi, sample(HERE.lat + 0.021, HERE.lng + 0.02));
  await page.waitForTimeout(1500);
  await report(request, aoi, sample(HERE.lat, HERE.lng));
  await expect(page.getByText("Aoiが待ち合わせ場所に着いたよ！")).toBeVisible({ timeout: 20_000 });

  await row.getByRole("button", { name: "削除する" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "削除する" }).click();
  await expect(row).toHaveCount(0);
  await expect
    .poll(
      async () =>
        (
          await rpc<{ aboutMe?: unknown[] }>(
            request,
            "tokuly.geo.v1.SafetyService/ListPlaceAlerts",
            {},
            aoi,
          )
        ).aboutMe?.length ?? 0,
    )
    .toBe(0);
});

test("a friend's request for a recurring alert about me can be approved", async ({
  page,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.02, 0.02);
  await rpc(
    request,
    "tokuly.geo.v1.SafetyService/CreatePlaceAlert",
    {
      subjectUserId: me.userId,
      center: HERE,
      placeName: "駅",
      trigger: "ALERT_TRIGGER_LEAVE",
      recurring: true,
    },
    aoi,
  );

  // The notice leads to where it is approved.
  await page.goto("/notifications");
  await page.getByText("Aoiさんから通知のリクエストが届いたよ").click();
  const row = page.getByTestId("safety-panel").getByTestId("alert-row");
  await expect(row).toContainText("あなたが駅を出たら、Aoiに通知がいく");
  await row.getByRole("button", { name: "OK" }).click();
  await expect(row).toContainText("オン");
  const mine = await rpc<{ mine: { status: string }[] }>(
    request,
    "tokuly.geo.v1.SafetyService/ListPlaceAlerts",
    {},
    aoi,
  );
  expect(mine.mine[0]?.status).toBe("ALERT_STATUS_ACTIVE");
});

test("SOS: hold, count down, friends get the live position, resolve", async ({
  page,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.02, 0.02);
  // Frozen for everyone: an SOS must still show the friend where I am.
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/SetGhostMode",
    { mode: "GHOST_MODE_FROZEN" },
    me,
  );
  await openMap(page);
  await openSos(page);

  const hold = page.getByTestId("sos-hold");
  await hold.dispatchEvent("pointerdown");
  await expect(page.getByTestId("sos-countdown")).toBeVisible({ timeout: 5000 });
  await hold.dispatchEvent("pointerup");
  // The countdown can be cut short — or cancelled.
  await page
    .getByRole("dialog")
    .getByPlaceholder("例：道にまよった、気分がわるい")
    .fill("道にまよった");
  await page.getByRole("dialog").getByRole("button", { name: "いますぐ送る" }).click();

  const banner = page.getByTestId("sos-mine");
  await expect(banner).toContainText("SOS発信中");
  const friendsSos = async () =>
    (
      await rpc<{
        friends?: { message: string; user: { id: string }; location?: { precision: string } }[];
      }>(request, "tokuly.geo.v1.SafetyService/GetActiveSos", {}, aoi)
    ).friends ?? [];
  await expect
    .poll(async () => (await friendsSos()).map((sos) => [sos.user.id, sos.message]))
    .toEqual([[me.userId, "道にまよった"]]);

  await banner.getByRole("button", { name: "もう大丈夫" }).click();
  await expect(banner).toHaveCount(0);
  await expect.poll(async () => (await friendsSos()).length).toBe(0);
});

/** How many pixels of `under` toasts lie on, up and down; 0 when they keep off it. */
async function toastsOver(page: Page, under: Locator): Promise<number> {
  const box = await under.boundingBox();
  if (!box) throw new Error("nothing to lie on");
  return page.locator("[data-sonner-toast]").evaluateAll(
    (toasts, { x, y, width, height }) =>
      Math.max(
        0,
        ...toasts.map((toast) => {
          const at = toast.getBoundingClientRect();
          const across = at.left < x + width && at.right > x;
          return across ? Math.min(at.bottom, y + height) - Math.max(at.top, y) : 0;
        }),
      ),
    box,
  );
}

test("no toast lies on the banner that ends an SOS, not even when a mouse opens them", async ({
  page,
  server,
  me,
  request,
}) => {
  await friendAt(request, me, "Aoi", 0.02, 0.02);
  await openMap(page);
  await openSos(page);
  const hold = page.getByTestId("sos-hold");
  await hold.dispatchEvent("pointerdown");
  await expect(page.getByTestId("sos-countdown")).toBeVisible({ timeout: 5000 });
  await hold.dispatchEvent("pointerup");
  await page.getByRole("dialog").getByRole("button", { name: "いますぐ送る" }).click();
  const banner = page.getByTestId("sos-mine");
  await expect(banner).toBeVisible();

  // It does not end, and says so: the button is needed again while that is still being said.
  const ending = "**/tokuly.geo.v1.SafetyService/ResolveSos";
  await server.route(ending, (route) => route.fulfill({ status: 503, body: "" }));
  const end = banner.getByRole("button", { name: "もう大丈夫" });
  const toasts = page.locator("[data-sonner-toast]:not([data-removed=true])");
  await end.click();
  await expect(toasts.first()).toBeVisible();
  await expect(end).toBeEnabled();
  await end.click();
  await expect.poll(() => toasts.count()).toBeGreaterThan(1);
  await restOnToast(toasts.first());
  await expect(toasts.first()).toHaveAttribute("data-expanded", "true");
  // While they open, and open.
  for (let look = 0; look < 6; look += 1) {
    expect(await toastsOver(page, banner)).toBe(0);
    await page.waitForTimeout(100);
  }
  await server.unroute(ending);
  await end.click({ timeout: 2_000 });
  await expect(banner).toHaveCount(0);
});

/** How far toasts move on their way out from now on, each from where it stood: as far as the furthest did in any frame. */
async function movesOnTheWayOut(page: Page): Promise<() => Promise<number>> {
  await page.evaluate(() => {
    const out = { furthest: 0 };
    Object.assign(window, { out });
    new MutationObserver((changes) => {
      for (const { target } of changes) {
        const toast = target as HTMLElement;
        if (toast.dataset.removed !== "true") continue;
        const from = toast.getBoundingClientRect().top;
        const look = () => {
          if (!toast.isConnected) return;
          const now = Math.abs(toast.getBoundingClientRect().top - from);
          out.furthest = Math.max(out.furthest, now);
          requestAnimationFrame(look);
        };
        look();
      }
    }).observe(document, { subtree: true, attributeFilter: ["data-removed"] });
  });
  return () =>
    page.evaluate(() => (window as unknown as { out: { furthest: number } }).out.furthest);
}

for (const [name, lose] of [
  [
    "go to the other edge under a resting mouse",
    async (page: Page) => {
      await page
        .getByRole("toolbar", { name: "マップの操作" })
        .getByRole("button", { name: "ともだち", exact: true })
        .press("Enter");
      await expect(page.locator("[data-sonner-toaster][data-y-position=top]")).toBeAttached();
    },
  ],
  [
    "were pressed with the right button, released elsewhere",
    async (page: Page) => {
      await page.mouse.down({ button: "right" });
      await page.mouse.move(5, 300);
      await page.mouse.up({ button: "right" });
    },
  ],
] as const)
  test(`toasts that ${name} still leave by their time`, async ({ page, me: _me }, testInfo) => {
    test.skip(testInfo.project.name !== "phone", "on wide screens they have one edge");
    // So short that a sheet of the map leaves no room above it.
    await page.setViewportSize({ width: 390, height: 540 });
    await keepTheMouse(page);
    await page.goto("/map");
    await page.getByTestId("sharing-notice").getByRole("button", { name: "オンにする" }).click();
    const toasts = page.locator("[data-sonner-toast]");
    // Sharing began, the first landing, perhaps a badge: the first is held until another is there.
    await expect(toasts.first()).toBeVisible({ timeout: 20_000 });
    await restOnToast(toasts.first());
    await expect.poll(() => toasts.count(), { timeout: 20_000 }).toBeGreaterThan(1);
    await restOnToast(toasts.first());
    const held = await toasts.allTextContents();
    const moved = await movesOnTheWayOut(page);
    await lose(page);
    for (const text of held)
      await expect(toasts.filter({ hasText: text })).toHaveCount(0, { timeout: 12_000 });
    // Each fades where it stood: one that went over the page would pass under the mouse.
    expect(await moved()).toBeLessThan(2);
  });

/** Every name the map's title shows from the start of the page. */
async function titlesShown(page: Page): Promise<() => Promise<string[]>> {
  await page.addInitScript(() => {
    const shown: string[] = [];
    Object.assign(window, { shownTitles: shown });
    new MutationObserver(() => {
      const title = document.querySelector("[data-map-frame] h1")?.textContent;
      if (title && shown.at(-1) !== title) shown.push(title);
    }).observe(document, { subtree: true, childList: true, characterData: true });
  });
  return () => page.evaluate(() => (window as unknown as { shownTitles: string[] }).shownTitles);
}

test("the map's title names one place while the map opens, the one it opens at", async ({
  page,
  me: _me,
}) => {
  const titles = await titlesShown(page);
  // Nobody knows yet where the person is: the middle of what can be seen of Tokyo.
  await page.goto("/map");
  await mapAtRest(page);
  await page.waitForTimeout(1500);
  expect(await titles()).toHaveLength(1);

  // It is theirs once they share, and the next time from the start, without the place of before.
  await shareHere(page);
  const title = page.locator("[data-map-frame] h1");
  await expect(title).toHaveText("渋谷区");
  await page.evaluate(() => window.localStorage.removeItem("tokuly.map.view"));
  await page.addInitScript(() => window.localStorage.removeItem("tokuly.map.view"));
  await page.reload();
  await mapAtRest(page);
  await page.waitForTimeout(1500);
  expect(await titles()).toEqual(["渋谷区"]);

  // Something that covers part of the map does not move it.
  await page.getByRole("button", { name: "ゴーストモード" }).click();
  await expect(page.getByTestId("ghost-panel")).toBeVisible();
  await page.waitForTimeout(1000);
  expect(await titles()).toEqual(["渋谷区"]);
});

test("a friend's SOS shows as a banner that leads to them", async ({ page, me, request }) => {
  const aoi = await friendAt(request, me, "Aoi", 0.003, 0.003);
  await openMap(page);
  await rpc(request, "tokuly.geo.v1.SafetyService/TriggerSos", { message: "たすけて" }, aoi);
  const banner = page.getByTestId("sos-friend");
  await expect(banner).toContainText("AoiさんがSOSを出してる！");
  await expect(banner).toContainText("たすけて");
  await banner.click();
  await expect(
    page.getByTestId("friend-sheet").getByRole("heading", { name: "Aoi", exact: true }),
  ).toBeVisible();
});

test("an SOS notification opens the map on the person in need, and says so when it is over", async ({
  page,
  me,
  request,
}) => {
  // Two friends in one spot: the pin of the one in need is never inside the stack.
  const aoi = await friendAt(request, me, "Aoi", 0.02, 0.02);
  await friendAt(request, me, "Mio", 0.02, 0.02);
  await rpc(request, "tokuly.geo.v1.SafetyService/TriggerSos", { message: "たすけて" }, aoi);
  const { friends } = await rpc<{ friends: { id: string }[] }>(
    request,
    "tokuly.geo.v1.SafetyService/GetActiveSos",
    {},
    me,
  );
  const path = `/map?sos=${friends[0]?.id}`;
  await openMap(page);
  await openMap(page, path);
  await expect(
    page.getByTestId("friend-sheet").getByRole("heading", { name: "Aoi", exact: true }),
  ).toBeVisible();
  await expect(
    page.locator(`[data-testid="friend-pin"][data-user-id="${aoi.userId}"]`),
  ).toBeInViewport();
  await expect(page).toHaveURL(/\/map$/);

  await rpc(request, "tokuly.geo.v1.SafetyService/ResolveSos", { sosId: friends[0]?.id }, aoi);
  await expect(page.getByTestId("sos-friend")).toHaveCount(0);
  await openMap(page, path);
  await expect(page.getByText("いまはマップで見られないよ")).toBeVisible();
  await expect(page.getByTestId("friend-sheet")).toHaveCount(0);
});

test("the map's address opens a friend, a gathering, a place or a point", async ({
  page,
  me,
  request,
}) => {
  test.slow(); // The page is loaded anew for each address.
  const hina = await createSharingAccount(request, "Hina");
  const kai = await createSharingAccount(request, "Kai");
  const stranger = await createSharingAccount(request, "Stranger");
  await befriend(request, me, hina);
  await befriend(request, me, kai);
  await befriend(request, hina, kai);
  for (const minutesAgo of [4.5, 3.5, 2.5, 1.5, 0.5]) {
    await report(request, hina, sample(HERE.lat + 0.03, HERE.lng - 0.02, minutesAgo));
    await report(request, kai, sample(HERE.lat + 0.03003, HERE.lng - 0.01997, minutesAgo - 0.3));
  }
  const place = async (visibility: string) =>
    (
      await rpc<{ place: { id: string } }>(
        request,
        "tokuly.geo.v1.PlaceService/CreatePlace",
        {
          name: "たまり場",
          label: "PLACE_LABEL_CUSTOM",
          center: { lat: HERE.lat - 0.03, lng: HERE.lng },
          visibility,
        },
        hina,
      )
    ).place.id;
  const { gatherings } = await rpc<{ gatherings: { id: string }[] }>(
    request,
    "tokuly.geo.v1.LocationService/ListGatherings",
    {},
    me,
  );

  await openMap(page);
  await openMap(page, `/map?gathering=${gatherings[0]?.id}`);
  await expect(page.getByTestId("gathering-sheet").getByText("Kai", { exact: true })).toBeVisible();
  await expect(page.getByTestId("gathering-pin")).toBeInViewport();

  const spot = await place("VISIBILITY_FRIENDS");
  await openMap(page, `/map?place=${spot}`);
  await expect(
    page.getByTestId("place-sheet").getByRole("link", { name: /たまり場/ }),
  ).toBeVisible();
  await expect(page.getByTestId("linked-point")).toBeInViewport();
  // The sheet's address: a reload comes back to it, and the plain map is what is left without it.
  await expect(page).toHaveURL(new RegExp(`/map\\?place=${spot}$`));
  await page.reload();
  await expect(page.getByTestId("place-sheet")).toBeVisible({ timeout: 30_000 });
  await page.getByTestId("place-sheet").getByRole("button", { name: "閉じる" }).click();
  await expect(page.getByTestId("place-sheet")).toHaveCount(0);
  await expect(page).toHaveURL(/\/map$/);

  await openMap(page, `/map?at=${HERE.lat + 0.05},${HERE.lng}`);
  await expect(page.getByTestId("linked-point")).toBeInViewport();
  await expect(page.getByTestId("point-sheet")).toBeVisible();
  await expect(page).toHaveURL(/\/map\?at=/);
  await page.goBack();
  await expect(page.getByTestId("point-sheet")).toHaveCount(0);
  await expect(page).toHaveURL(/\/map$/);

  await openMap(page, `/map?friend=${hina.userId}`);
  await expect(
    page.getByTestId("friend-sheet").getByRole("heading", { name: "Hina", exact: true }),
  ).toBeVisible();

  await openMap(page, `/map?reel=${hina.userId}`);
  await expect(page.getByTestId("story-panel")).toBeVisible();

  // Not the viewer's to see, and nothing at all: the same line.
  for (const gone of [
    `friend=${stranger.userId}`,
    `reel=${stranger.userId}`,
    `place=${await place("VISIBILITY_PRIVATE")}`,
    "gathering=nothing",
    "place=nothing",
  ]) {
    await openMap(page, `/map?${gone}`);
    await expect(page.getByText("いまはマップで見られないよ")).toBeVisible();
    await expect(page.locator("[data-map-sheet]")).toHaveCount(listAlwaysThere(page));
  }
});

/** Wide screens keep the friend list beside the map; a phone has nothing open. */
function listAlwaysThere(page: Page): number {
  return (page.viewportSize()?.width ?? 0) >= 768 ? 1 : 0;
}

/**
 * Stands between the page and the realtime gateway and holds back everything
 * the page sends (its Hello first) until `release()`: until then the gateway
 * has not subscribed the page to anything, so what is published meanwhile
 * never reaches it. The page is kept on WebSocket, which Playwright can stand in.
 */
async function holdRealtime(page: Page) {
  let held: (() => void)[] | null = [];
  await page.addInitScript(() => {
    Reflect.deleteProperty(globalThis, "WebTransport");
  });
  await page.routeWebSocket(/\/rt\/ws/, (ws) => {
    const server = ws.connectToServer();
    ws.onMessage((message) => {
      if (held) held.push(() => server.send(message));
      else server.send(message);
    });
  });
  return {
    release() {
      for (const send of held ?? []) send();
      held = null;
    },
  };
}

test("a friend's SOS sent before the connection is up shows without waiting", async ({
  page,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.003, 0.003);
  const gate = await holdRealtime(page);
  const firstRead = page.waitForResponse("**/tokuly.geo.v1.SafetyService/GetActiveSos");
  await openMap(page);
  await firstRead;
  // Read before it was sent, and never pushed: the gateway has not heard the page's Hello yet.
  await rpc(request, "tokuly.geo.v1.SafetyService/TriggerSos", { message: "まってて" }, aoi);
  await expect(page.getByTestId("sos-friend")).toHaveCount(0);

  gate.release();
  // The first Welcome reads again.
  await expect(page.getByTestId("sos-friend")).toContainText("AoiさんがSOSを出してる！");
  await expect(page.getByTestId("sos-friend")).toContainText("まってて");
});

test("a live share link shows my moving pin to someone signed out, until it is revoked", async ({
  page,
  context,
  browser,
  me,
}) => {
  await openMap(page);
  await openMine(page, "リンク");
  const panel = page.getByTestId("shares-panel");
  await panel.getByPlaceholder("例：駅までむかえに来て").fill("むかえに来て");
  await panel.getByRole("button", { name: "リンクをつくる" }).click();
  const row = panel.getByTestId("share-row");
  await expect(row).toContainText("むかえに来て");
  const url = (await row.getByTestId("share-url").textContent())?.trim() ?? "";
  expect(url).toMatch(/\/share\/\w{20,}$/);

  // Someone without an account opens the link.
  const outside = await browser.newContext({ locale: "ja-JP" });
  const visitor = await outside.newPage();
  await visitor.goto(url);
  // A fresh browser loads the whole app first: give it time.
  await expect(visitor.getByTestId("share-card")).toContainText(`${me.displayName}のいま`, {
    timeout: 30_000,
  });
  await expect(visitor.getByTestId("share-card")).toContainText("むかえに来て");
  const pin = visitor.getByTestId("share-pin");
  await expect(pin).toBeVisible({ timeout: 30_000 });
  await expect(pin).toHaveAttribute("data-lat", HERE.lat.toFixed(5));

  // I move; the visitor's pin follows.
  await context.setGeolocation({ latitude: HERE.lat + 0.002, longitude: HERE.lng, accuracy: 12 });
  await expect(pin).toHaveAttribute("data-lat", (HERE.lat + 0.002).toFixed(5), { timeout: 30_000 });

  await row.getByRole("button", { name: "共有をやめる" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "共有をやめる" }).click();
  await expect(row).toHaveCount(0);
  await expect(visitor.getByTestId("share-ended")).toContainText("この共有はおわったよ", {
    timeout: 20_000,
  });

  // The link stays dead on a fresh visit.
  await visitor.reload();
  await expect(visitor.getByTestId("share-ended")).toBeVisible();
  await outside.close();
});

test("an open live share page is over at once when its owner is suspended", async ({
  browser,
  request,
}) => {
  const owner = await createAccount(request, "shared");
  await report(request, owner, sample(HERE.lat, HERE.lng));
  const { share } = await rpc<{ share: { url: string } }>(
    request,
    "tokuly.geo.v1.LocationService/CreateLiveShare",
    { durationSeconds: 3600 },
    owner,
  );
  // Someone without an account has the page open.
  const outside = await browser.newContext({ locale: "ja-JP" });
  const visitor = await outside.newPage();
  await visitor.goto(share.url);
  await expect(visitor.getByTestId("share-pin")).toBeVisible({ timeout: 30_000 });

  await rpc(
    request,
    "tokuly.admin.v1.UserAdminService/SuspendUser",
    { userId: owner.userId, reason: "e2e", permanent: true },
    await adminAccount(request),
  );
  await expect(visitor.getByTestId("share-ended")).toContainText("この共有はおわったよ", {
    timeout: 20_000,
  });
  await expect(visitor.getByTestId("share-pin")).toHaveCount(0);
  await visitor.reload();
  await expect(visitor.getByTestId("share-ended")).toBeVisible();
  await outside.close();
});

test("sharing can be stopped and resumed", async ({ page, context, me, request }) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  await openMap(page);
  await expect
    .poll(async () => Boolean((await seenLocation(request, aoi, me))?.position), {
      timeout: 20_000,
    })
    .toBe(true);

  await page.getByTestId("own-pin").click();
  const sheet = page.getByTestId("me-sheet");
  await sheet.getByRole("button", { name: "共有をやめる" }).click();
  await expect(page.getByTestId("own-pin")).toHaveCount(0);
  await expect(page.getByTestId("sharing-notice")).toContainText("共有をお休み中");
  await expect.poll(async () => (await seenLocation(request, aoi, me))?.sharingPaused).toBe(true);

  await page.getByTestId("sharing-notice").getByRole("button", { name: "再開する" }).click();
  await expect(page.getByTestId("own-pin")).toBeVisible();
  // The next fresh reading of the device goes out (a reading from before the stop is not sent again).
  await context.setGeolocation({ latitude: HERE.lat + 0.0005, longitude: HERE.lng, accuracy: 12 });
  await expect
    .poll(async () => (await seenLocation(request, aoi, me))?.sharingPaused ?? false, {
      timeout: 20_000,
    })
    .toBe(false);
});

/** A signed-in page in a browser context of its own (the `page` fixture always has location allowed). */
async function signedInPage(
  browser: Browser,
  baseURL: string | undefined,
  account: Account,
  permissions: string[],
) {
  const context = await browser.newContext({
    baseURL,
    locale: "ja-JP",
    permissions,
    geolocation: { latitude: HERE.lat, longitude: HERE.lng, accuracy: 12 },
  });
  const page = await context.newPage();
  const response = await page.request.post("/api/tokuly.identity.v1.AuthService/SignIn", {
    data: { identifier: account.handle, password: PASSWORD },
    headers: OF_THE_WEB,
  });
  expect(response.ok()).toBeTruthy();
  await page.addInitScript(() => window.localStorage.setItem("tokuly.signedIn", "1"));
  return { context, page };
}

test("with location blocked the map says how to allow it, and starts once it is allowed", async ({
  browser,
  browserName,
  baseURL,
  request,
}) => {
  const { context, page } = await signedInPage(
    browser,
    baseURL,
    await createAccount(request, "Yui"),
    [],
  );
  await page.goto("/map");
  const notice = page.getByTestId("sharing-notice");
  await notice.getByRole("button", { name: "オンにする" }).click({ timeout: 30_000 });
  await expect(notice).toContainText("位置情報がブロックされてるよ");
  // The steps of this browser to allow it again.
  await expect(notice).toContainText(howToAllow(browserName, "位置情報"));
  await expect(page.getByTestId("own-pin")).toHaveCount(0);

  await context.grantPermissions(["geolocation"]);
  await page.reload();
  await expect(page.getByTestId("own-pin")).toBeVisible({ timeout: 30_000 });
  await expect(notice).toHaveCount(0);
  await context.close();
});

test("the browser is only asked for location when the person taps turn on", async ({
  browser,
  baseURL,
  request,
}) => {
  const { context, page } = await signedInPage(
    browser,
    baseURL,
    await createAccount(request, "Yui"),
    ["geolocation"],
  );
  // A browser that has not been asked yet, counting how often the page reaches for the position.
  await page.addInitScript(() => {
    const counter = window as unknown as { locationCalls: number };
    counter.locationCalls = 0;
    navigator.permissions.query = async () =>
      ({
        state: "prompt",
        addEventListener() {},
        removeEventListener() {},
      }) as unknown as PermissionStatus;
    const watch = navigator.geolocation.watchPosition.bind(navigator.geolocation);
    navigator.geolocation.watchPosition = (...args) => {
      counter.locationCalls += 1;
      return watch(...args);
    };
  });
  await page.goto("/map");
  const notice = page.getByTestId("sharing-notice");
  await expect(notice).toContainText("いまどこ？をシェアしよう！", { timeout: 30_000 });
  await expect(page.getByTestId("own-pin")).toHaveCount(0);
  expect(
    await page.evaluate(() => (window as unknown as { locationCalls: number }).locationCalls),
  ).toBe(0);

  await notice.getByRole("button", { name: "オンにする" }).click();
  await expect(page.getByTestId("own-pin")).toBeVisible({ timeout: 20_000 });
  await expect(notice).toHaveCount(0);
  await context.close();
});

test("map stories: a friend's reel plays along the map and remembers it was seen", async ({
  page,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.003, 0.003);
  await rpc(
    request,
    "tokuly.geo.v1.PlaceService/CheckIn",
    { position: { lat: HERE.lat + 0.003, lng: HERE.lng + 0.003 }, message: "タピオカなう" },
    aoi,
  );
  const unseen = async () =>
    (
      await rpc<{ unseenReelCount?: number }>(
        request,
        "tokuly.feed.v1.MapStoryService/GetMapStoryTray",
        {},
        me,
      )
    ).unseenReelCount ?? 0;
  await expect.poll(unseen, { timeout: 20_000 }).toBe(1);

  // Where a friend's sheet and their actions lead; the row over the map is that of ノート.
  await page.goto(`/map?reel=${aoi.userId}`);
  const panel = page.getByTestId("story-panel");
  await expect(panel.getByTestId("story-item")).toContainText("チェックイン");
  // The happenings layer stands the friend where it happened, for as long as it plays.
  await expect(page.getByTestId("happenings")).toHaveAttribute("data-playing", aoi.userId);
  await expect.poll(unseen).toBe(0);
});

test("a friend's reel opens at what is new, also when all of it was watched before, and at its beginning when nothing is", async ({
  page,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.003, 0.003);
  const checkIn = (message: string) =>
    rpc(
      request,
      "tokuly.geo.v1.PlaceService/CheckIn",
      { position: { lat: HERE.lat + 0.003, lng: HERE.lng + 0.003 }, message },
      aoi,
    );
  /** What the server says of the reel: `true` for each entry I have watched. */
  const watched = async () =>
    (
      await rpc<{ reels?: { items?: { seen?: boolean }[] }[] }>(
        request,
        "tokuly.feed.v1.MapStoryService/ListMapStories",
        { userId: aoi.userId },
        me,
      )
    ).reels?.[0]?.items?.map(({ seen = false }) => seen) ?? [];
  await checkIn("いちばんめ");
  await expect.poll(watched, { timeout: 20_000 }).toEqual([false]);
  await checkIn("にばんめ");
  await expect.poll(watched, { timeout: 20_000 }).toEqual([false, false]);

  await openMap(page, `/map?friend=${aoi.userId}`);
  const play = page.getByTestId("friend-sheet").getByRole("button", { name: "ストーリー" });
  const panel = page.getByTestId("story-panel");
  const item = panel.getByTestId("story-item");
  const next = panel.getByRole("button", { name: "つぎへ" });
  await play.click();
  await expect(item).toContainText("1 / 2");
  await panel.getByRole("button", { name: "一時停止" }).click();
  await next.click();
  await expect(item).toContainText("2 / 2");
  await expect.poll(watched).toEqual([true, true]);
  await next.click();
  await expect(panel).toHaveCount(0);

  await checkIn("さんばんめ");
  await expect.poll(watched, { timeout: 20_000 }).toEqual([true, true, false]);
  await play.click();
  await expect(item).toContainText("3 / 3");
  await expect.poll(watched).toEqual([true, true, true]);
  await panel.getByRole("button", { name: "一時停止" }).click();
  await next.click();
  await expect(panel).toHaveCount(0);

  await play.click();
  await expect(item).toContainText("1 / 3");
});

test("a friend's reel that is never answered plays what was kept once the call's limit is over", async ({
  page,
  me,
  request,
  server,
}) => {
  test.setTimeout(90_000);
  const aoi = await friendAt(request, me, "Aoi", 0.003, 0.003);
  const reel = "tokuly.feed.v1.MapStoryService/ListMapStories";
  const entries = async () =>
    (await rpc<{ reels?: { items?: unknown[] }[] }>(request, reel, { userId: aoi.userId }, me))
      .reels?.[0]?.items?.length ?? 0;
  for (const message of ["いちばんめ", "にばんめ"])
    await rpc(
      request,
      "tokuly.geo.v1.PlaceService/CheckIn",
      { position: { lat: HERE.lat + 0.003, lng: HERE.lng + 0.003 }, message },
      aoi,
    );
  await expect.poll(entries, { timeout: 20_000 }).toBe(2);

  await page.clock.install();
  await openMap(page, `/map?friend=${aoi.userId}`);
  const play = page.getByTestId("friend-sheet").getByRole("button", { name: "ストーリー" });
  const panel = page.getByTestId("story-panel");
  const item = panel.getByTestId("story-item");
  await play.click();
  await expect(item).toContainText("1 / 2");
  await panel.getByRole("button", { name: "一時停止" }).click();
  const next = panel.getByRole("button", { name: "つぎへ" });
  await next.click();
  await next.click();
  await expect(panel).toHaveCount(0);

  // From now on the connection is dead: neither answered nor refused.
  let asked = 0;
  await server.route(`**/${reel}`, () => {
    asked += 1;
  });
  await play.click();
  await expect.poll(() => asked).toBe(1);
  // The time stands still from here, and goes on only as far as it is told to.
  await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1_000);
  await page.clock.runFor(25_000);
  await expect(panel).toBeVisible();
  await expect(item).toHaveCount(0);
  const waiting = await panel.boundingBox();
  await page.clock.runFor(5_000);
  await expect(item).toContainText("/ 2");
  await expect(page.getByText("最新の内容を読み込めなかった")).toBeVisible();
  expect(await panel.boundingBox()).toEqual(waiting);
  expect(asked).toBe(1);
});

test("a reel keeps its height and its buttons from entry to entry, and back from what an entry opens leads to it", async ({
  page,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.003, 0.003);
  const picture = await uploadPicture(
    request,
    aoi,
    discPicture("story.png", [240, 120, 80], 256),
    "ASSET_PURPOSE_STORY",
  );
  await rpc(
    request,
    "tokuly.notes.v1.StoryService/CreateStory",
    { items: [{ assetId: picture, caption: "" }], title: "ゆうやけ", onMap: true },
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
  await rpc(
    request,
    "tokuly.geo.v1.PlaceService/CheckIn",
    { position: { lat: HERE.lat + 0.003, lng: HERE.lng + 0.003 }, message: "タピオカなう" },
    aoi,
  );
  const entries = async () =>
    (
      await rpc<{ reels?: { items?: unknown[] }[] }>(
        request,
        "tokuly.feed.v1.MapStoryService/ListMapStories",
        { userId: aoi.userId },
        me,
      )
    ).reels?.[0]?.items?.length ?? 0;
  await expect.poll(entries, { timeout: 20_000 }).toBe(3);

  await page.goto(`/map?reel=${aoi.userId}`);
  const panel = page.getByTestId("story-panel");
  const item = panel.getByTestId("story-item");
  await expect(item).toBeVisible();
  await panel.getByRole("button", { name: "一時停止" }).click();
  while (await panel.getByRole("button", { name: "まえへ" }).isEnabled())
    await panel.getByRole("button", { name: "まえへ" }).click();
  const stands = async () => {
    // A button under the mouse is lifted by a pixel.
    await item.hover();
    await atRest(panel);
    return {
      panel: await panel.boundingBox(),
      next: await panel.getByRole("button", { name: "つぎへ" }).boundingBox(),
      open: await panel.getByRole("button", { name: "ひらく" }).boundingBox(),
    };
  };
  const first = await stands();
  const pictures: number[] = [];
  for (const nth of [1, 2, 3]) {
    await expect(item).toContainText(`${nth} / 3`);
    expect(await stands()).toEqual(first);
    pictures.push(await panel.getByTestId("story-picture").count());
    if (nth < 3) await panel.getByRole("button", { name: "つぎへ" }).click();
  }
  expect(pictures.toSorted()).toEqual([0, 0, 1]);
  await expect(panel.getByRole("button", { name: "つぎへ" })).toBeInViewport({ ratio: 1 });

  while (!(await item.textContent())?.includes("チェックイン"))
    await panel.getByRole("button", { name: "まえへ" }).click();
  await panel.getByRole("button", { name: "ひらく" }).click();
  const spot = page.getByTestId("point-sheet").or(page.getByTestId("place-sheet"));
  await expect(spot).toBeVisible();
  await expect(panel).toHaveCount(0);

  // Back from the spot on the map, and from a page: the entry one left, as it was left.
  await page.goBack();
  await expect(item).toContainText("チェックイン");
  await expect(spot).toHaveCount(0);
  await expect(panel.getByRole("button", { name: "再生" })).toBeVisible();
  while (!(await item.textContent())?.includes("ながいことば"))
    await panel.getByRole("button", { name: "まえへ" }).click();
  await panel.getByRole("button", { name: "ひらく" }).click();
  await expect(page).toHaveURL(/\/notes\//);
  await expect(panel).toHaveCount(0);
  await page.goBack();
  await expect(item).toContainText("ながいことば");

  // It closes like any other sheet, and stays closed.
  await page.goBack();
  await expect(panel).toHaveCount(0);
  await expect(page).toHaveURL(/\/map$/);
});

test("back from what a friend's card opened leads to the card, and from there to the list it was opened from", async ({
  page,
  me,
  request,
}) => {
  test.slow();
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  await rpc(
    request,
    "tokuly.plans.v1.FreeService/SetFreeStatus",
    {
      window: "FREE_WINDOW_TODAY",
      audience: "FREE_AUDIENCE_FRIENDS",
      area: { lat: HERE.lat + 0.02, lng: HERE.lng + 0.02 },
      areaName: "はらじゅく",
    },
    aoi,
  );
  await openMap(page);
  await page.getByRole("button", { name: "ともだち", exact: true }).click();
  const list = page.getByTestId("friend-list");
  await list.getByTestId("friend-row").first().click();
  const card = page.getByTestId("friend-sheet");
  await expect(card).toBeVisible();

  // A link, and a page the code goes to.
  await card.getByRole("link", { name: /Aoi/ }).first().click();
  await expect(page).toHaveURL(new RegExp(`/u/${aoi.handle}$`));
  await expect(card).toHaveCount(0);
  await page.goBack();
  await expect(card.getByRole("heading", { name: "Aoi", exact: true })).toBeVisible();
  await card.getByRole("button", { name: "メッセージ" }).click();
  await expect(page).toHaveURL(/\/chat\//);
  await expect(card).toHaveCount(0);
  await page.goBack();
  await expect(card).toBeVisible();

  // Where their ひま is: on the map itself.
  const spot = page.getByTestId("point-sheet").or(page.getByTestId("place-sheet"));
  await card
    .getByTestId("friend-facts")
    .getByRole("link", { name: /はらじゅく/ })
    .click();
  await expect(spot).toContainText("はらじゅく");
  await expect(card).toHaveCount(0);
  await page.goBack();
  await expect(spot).toHaveCount(0);
  await expect(card).toBeVisible();

  // From there on it is the sheet it was: back leads to what it was opened from, and then to the map alone.
  await page.goBack();
  await expect(card).toHaveCount(0);
  await expect(list).toBeVisible();
  await page.goBack();
  await expect(page.locator("[data-map-sheet]")).toHaveCount(listAlwaysThere(page));
  await expect(page).toHaveURL(/\/map$/);
});

test("back from a page leads to the sheet of the map it was opened from: a place, a point, a drop, a plan's flag", async ({
  page,
  me,
  request,
}) => {
  test.slow(); // The page is loaded anew for each sheet.
  const aoi = await friendAt(request, me, "Aoi", 0, 0);
  const near = { lat: HERE.lat + 0.002, lng: HERE.lng + 0.002 };
  const { place } = await rpc<{ place: { id: string } }>(
    request,
    "tokuly.geo.v1.PlaceService/CreatePlace",
    {
      name: "たまり場",
      label: "PLACE_LABEL_CUSTOM",
      center: near,
      visibility: "VISIBILITY_PUBLIC",
    },
    me,
  );
  const { drop } = await rpc<{ drop: { id: string } }>(
    request,
    "tokuly.geo.v1.DropService/CreateDrop",
    { position: HERE, text: "ベンチの裏", audience: "DROP_AUDIENCE_FRIENDS" },
    me,
  );
  await rpc(request, "tokuly.geo.v1.DropService/OpenDrop", { dropId: drop.id }, aoi);
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    "tokuly.plans.v1.PlanService/CreatePlan",
    {
      title: "花火みよ",
      time: { startAt: new Date(Date.now() + 5 * 3_600_000).toISOString() },
      place: { name: "河川敷", location: near },
    },
    me,
  );

  for (const [address, testId, link, opened] of [
    [`place=${place.id}`, "place-sheet", /場所のページ/, `/places/${place.id}`],
    [`at=${near.lat},${near.lng}`, "point-sheet", "予定", "/plans/new"],
    [`drop=${drop.id}`, "drop-sheet", /Aoi/, `/u/${aoi.handle}`],
    [`plan=${plan.id}`, "flag-sheet", /予定のページを見る/, `/plans/${plan.id}`],
  ] as const) {
    await openMap(page, `/map?${address}`);
    const sheet = page.getByTestId(testId);
    await sheet.getByRole("link", { name: link }).first().click();
    await expect.poll(() => new URL(page.url()).pathname).toBe(opened);
    await expect(sheet).toHaveCount(0);
    await page.goBack();
    await expect(sheet).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`/map\\?${address.split("=")[0]}=`));
    await page.goBack();
    await expect(sheet).toHaveCount(0);
    await expect(page).toHaveURL(/\/map$/);
  }

  // Opened anew the map has nothing open. A talk on a phone has no menu to open it from.
  if (listAlwaysThere(page) === 0) return;
  await openMap(page, `/map?friend=${aoi.userId}`);
  await page.getByTestId("friend-sheet").getByRole("button", { name: "メッセージ" }).click();
  await expect(page).toHaveURL(/\/chat\//);
  await page.getByRole("link", { name: "マップ", exact: true }).first().click();
  await expect(page).toHaveURL(/\/map$/);
  await expect(pinOf(page, aoi).or(page.getByTestId("cluster-pin")).first()).toBeAttached();
  await expect(page.locator("[data-map-sheet]")).toHaveCount(1);
});

test("a check-in on the map has no page of its own: a tap plays the friend's reel", async ({
  page,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  await rpc(
    request,
    "tokuly.geo.v1.PlaceService/CheckIn",
    { position: { lat: HERE.lat + 0.002, lng: HERE.lng - 0.002 }, message: "タピオカなう" },
    aoi,
  );
  await openMap(page);
  // A screen reader hears what it is.
  await expect(happeningOf(page, aoi)).toContainText("チェックイン");
  await expect(happeningOf(page, aoi)).toHaveAttribute("data-kind", "other", { timeout: 20_000 });
  // An entry stays for six seconds, which a page that is slow to answer can let pass: it notes the first one itself.
  const reel = await page.evaluateHandle(() => ({
    first: new Promise<string>((resolve) => {
      new MutationObserver((_changes, observer) => {
        const entry = document.querySelector(
          '[data-testid="story-panel"] [data-testid="story-item"]',
        );
        if (!entry) return;
        observer.disconnect();
        resolve(entry.textContent ?? "");
      }).observe(document.body, { childList: true, subtree: true });
    }),
  }));
  // Pressed once: the map flies to the entry as the reel shows it, so a second press would wait for that flight.
  expect(await tapHappening(page, aoi)).toBe("other");
  expect(await reel.evaluate(({ first }) => first)).toContain("チェックイン");
});

test("the own pin sits in the middle of the part of the map nothing covers", async ({
  page,
  me: _me,
}) => {
  await openMap(page);
  const viewport = page.viewportSize() ?? { width: 0, height: 0 };
  const phone = viewport.width < 768;
  // What covers the map: the card or side panel, and the tab bar on phones.
  const cover = await (phone
    ? page.getByTestId("map-empty")
    : page.getByTestId("friend-list")
  ).boundingBox();
  expect(cover).not.toBeNull();
  const free = phone
    ? { left: 0, right: viewport.width, top: 0, bottom: cover?.y ?? 0 }
    : {
        left: (cover?.x ?? 0) + (cover?.width ?? 0),
        right: viewport.width,
        top: 0,
        bottom: viewport.height,
      };

  await expect(async () => {
    const pin = await page.getByTestId("own-pin").boundingBox();
    expect(pin).not.toBeNull();
    const x = (pin?.x ?? 0) + (pin?.width ?? 0) / 2;
    const y = (pin?.y ?? 0) + (pin?.height ?? 0) / 2;
    // Within the middle third of the free area, both ways, and fully inside it.
    expect(Math.abs(x - (free.left + free.right) / 2)).toBeLessThan((free.right - free.left) / 6);
    expect(Math.abs(y - (free.top + free.bottom) / 2)).toBeLessThan((free.bottom - free.top) / 6);
    expect((pin?.y ?? 0) + (pin?.height ?? 0)).toBeLessThan(free.bottom);
  }).toPass({ timeout: 15_000 });

  if (phone) {
    // The empty-state card keeps its title on one line.
    const title = await page.getByTestId("map-empty").getByText("ともだちを呼ぼう！").boundingBox();
    expect(title?.height ?? 99).toBeLessThan(28);
  }
});

test("the first landings are one toast, above the invitation, and a touch does not hold it", async ({
  page,
  me: _me,
}, testInfo) => {
  test.skip(testInfo.project.name !== "phone", "a phone's toasts stand over the foot of the map");
  await page.goto("/map");
  // Touches alone: a mouse used before would be what the browser takes to have left the toast.
  await page.getByTestId("sharing-notice").getByRole("button", { name: "オンにする" }).tap();
  const landed = page.locator("[data-sonner-toast]").filter({ hasText: "日本・東京都に初上陸！" });
  await expect(landed).toBeVisible({ timeout: 20_000 });
  await expect(page.locator("[data-sonner-toast]").filter({ hasText: "初上陸" })).toHaveCount(1);
  const card = await page.getByTestId("map-empty").boundingBox();
  // Where it comes to rest.
  await expect(async () => {
    const box = await landed.boundingBox();
    expect((box?.y ?? 0) + (box?.height ?? 0)).toBeLessThanOrEqual(card?.y ?? 0);
  }).toPass({ timeout: 3_000 });
  // The mouse events a browser sends after a touch leave no pointer resting on it.
  const box = await landed.boundingBox();
  await page.touchscreen.tap((box?.x ?? 0) + 40, (box?.y ?? 0) + (box?.height ?? 0) / 2);
  await page.waitForTimeout(6_000);
  expect(await landed.count()).toBe(0);
});

test("map controls work from the keyboard", async ({ page, me: _me }) => {
  await openMap(page);
  const toolbar = page.getByRole("toolbar", { name: "マップの操作" });
  await toolbar.getByRole("button", { name: "ゴーストモード" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("ghost-panel")).toBeVisible();
  await page.getByTestId("me-sheet").getByRole("button", { name: "閉じる" }).press("Enter");
  await expect(page.getByTestId("ghost-panel")).toHaveCount(0);
  await toolbar.getByRole("button", { name: "現在地へ" }).press("Enter");
  await expect(page.getByTestId("own-pin")).toBeVisible();
});

test("a sheet over the map closes by its control, Escape, back, a tap on the map and a drag", async ({
  page,
  me: _me,
}, testInfo) => {
  const phone = testInfo.project.name === "phone";
  await page.goto("/notes");
  await openMap(page);
  const panel = page.getByTestId("me-sheet");
  const open = async () => {
    await page.getByRole("button", { name: "ゴーストモード" }).click();
    await expect(panel).toBeVisible();
    await page.waitForTimeout(400);
  };

  await open();
  await panel.getByRole("button", { name: "閉じる" }).click();
  await expect(panel).toHaveCount(0);

  await open();
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);

  // A tap on the map itself, away from the pins and the chrome.
  await open();
  const viewport = page.viewportSize()!;
  // On a phone: just above the sheet, below the chrome, once toasts (such as XP) have gone.
  if (phone) {
    await expect(page.locator("[data-sonner-toast]")).toHaveCount(0, { timeout: 15_000 });
    const top = (await panel.boundingBox())!.y;
    await page.touchscreen.tap(viewport.width * 0.2, top - 16);
  } else await page.mouse.click(viewport.width * 0.75, viewport.height * 0.6);
  await expect(panel).toHaveCount(0);

  if (phone && has(page, "finger")) {
    // It leaves the map usable, and drags down to close.
    await open();
    const box = (await panel.boundingBox())!;
    await dragDown(page, panel, viewport.height - box.y - 10);
    await expect(panel).toHaveCount(0);
  }

  await open();
  await page.goBack();
  await expect(panel).toHaveCount(0);
  await expect(page).toHaveURL(/\/map$/);
  await page.goBack();
  await expect(page).toHaveURL(/\/notes$/);
});

/** From one's own page to the settings. The toast of a sharing that began may lie over the link. */
async function toSettings(page: Page) {
  await pressUnderToast(
    page.getByRole("main").getByRole("link", { name: "設定", exact: true }).first(),
  );
  await expect(page).toHaveURL(/\/settings$/);
}

/**
 * Signs out and signs in as someone else through the app itself, without a
 * page load in between: whatever the first account left in memory is still
 * there if nothing cleared it.
 */
async function switchAccount(page: Page, to: Account) {
  await page.evaluate(() => {
    (window as unknown as { samePage: boolean }).samePage = true;
  });
  await page.getByRole("link", { name: "じぶん" }).first().click();
  await toSettings(page);
  await page.getByRole("button", { name: "ログアウト", exact: true }).first().click();
  await answerSignOut(page);
  await expect(page).toHaveURL(/\/$/);
  await page
    .getByRole("link", { name: /ログイン/ })
    .first()
    .click();
  await page.locator('input[autocomplete~="username"]').fill(to.handle);
  await page.locator('input[type="password"]').fill(PASSWORD);
  await page.locator('form button[type="submit"]').click();
  await expect(page).toHaveURL(/\/map/);
  expect(await page.evaluate(() => (window as unknown as { samePage?: boolean }).samePage)).toBe(
    true,
  );
}

const myLocation = async (request: APIRequestContext, who: Account) =>
  rpc<{ location?: FriendLocation; sharing?: boolean; postedPlace?: string }>(
    request,
    "tokuly.geo.v1.LocationService/GetMyLocation",
    {},
    who,
  );

test("a second account on the same browser shares nothing until it says yes", async ({
  page,
  me,
  request,
}) => {
  const ren = await friendAt(request, me, "Ren", 0.001, 0.001);
  const aoi = await createAccount(request, "Aoi");
  await openMap(page);
  await expect
    .poll(async () => Boolean((await seenLocation(request, ren, me))?.position), {
      timeout: 20_000,
    })
    .toBe(true);

  await switchAccount(page, aoi);
  // The first account's sign-out told its friends that this device stopped.
  await expect.poll(async () => (await seenLocation(request, ren, me))?.sharingPaused).toBe(true);

  // The browser still allows location, but Aoi never agreed: she is asked, and nothing goes out.
  const notice = page.getByTestId("sharing-notice");
  await expect(notice).toContainText("いまどこ？をシェアしよう！");
  await expect(page.getByTestId("own-pin")).toHaveCount(0);
  await page.waitForTimeout(7000);
  expect((await myLocation(request, aoi)).location).toBeUndefined();
  await expect(page.getByTestId("own-pin")).toHaveCount(0);

  // One tap: she is told it is on, and it is.
  await notice.getByRole("button", { name: "オンにする" }).click();
  await expect(page.getByText("いまの場所の共有をはじめたよ")).toBeVisible();
  await expect(page.getByTestId("own-pin")).toBeVisible({ timeout: 20_000 });
  await expect
    .poll(async () => Boolean((await myLocation(request, aoi)).location?.position), {
      timeout: 20_000,
    })
    .toBe(true);
});

test("signing out empties the map of the previous account's friends", async ({
  page,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  const ren = await createAccount(request, "Ren");
  await openMap(page);
  await expect(pinOf(page, aoi)).toBeVisible();

  await switchAccount(page, ren);
  await shareHere(page);
  await expect(page.getByTestId("friend-pin")).toHaveCount(0);
  await expect(page.getByTestId("friend-carousel")).toHaveCount(0);
  // "Show everyone" has nobody else to frame: the map stays on the own pin.
  await page.getByRole("button", { name: "みんなを表示" }).click();
  await page.getByRole("button", { name: "ともだち", exact: true }).click();
  await expect(page.getByTestId("friend-list").getByTestId("friend-row")).toHaveCount(0);
});

test("stopping in one tab stops every tab", async ({ page, context, me, request }) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  await openMap(page);
  const second = await context.newPage();
  await second.goto("/map");
  await expect(second.getByTestId("own-pin")).toBeVisible({ timeout: 30_000 });
  await expect
    .poll(async () => Boolean((await seenLocation(request, aoi, me))?.position), {
      timeout: 20_000,
    })
    .toBe(true);

  await page.getByTestId("own-pin").click();
  await page.getByTestId("me-sheet").getByRole("button", { name: "共有をやめる" }).click();
  await expect(page.getByText("共有を止めたよ")).toBeVisible();
  // The other tab follows without being touched.
  await expect(second.getByTestId("own-pin")).toHaveCount(0);
  await expect(second.getByTestId("sharing-notice")).toContainText("共有をお休み中");
  await expect.poll(async () => (await seenLocation(request, aoi, me))?.sharingPaused).toBe(true);

  // Moving afterwards changes nothing for the friend: neither tab sends any more.
  await context.setGeolocation({
    latitude: HERE.lat + 0.01,
    longitude: HERE.lng + 0.01,
    accuracy: 12,
  });
  await second.bringToFront();
  await second.waitForTimeout(7000);
  const seen = await seenLocation(request, aoi, me);
  expect(seen?.sharingPaused).toBe(true);
  expect(Math.abs((seen?.position?.lat ?? 0) - HERE.lat)).toBeLessThan(0.0005);
  await second.close();
});

test("a failed stop is shown, not swallowed", async ({ page, server, me: _me }) => {
  await openMap(page);
  await server.route("**/tokuly.geo.v1.LocationService/StopSharing", (route) => route.abort());
  await page.getByTestId("own-pin").click();
  await page.getByTestId("me-sheet").getByRole("button", { name: "共有をやめる" }).click();
  const warning = page.getByTestId("me-sheet").getByTestId("stop-failed");
  await expect(warning).toContainText("まだ伝えられていないよ");
  await expect(page.getByTestId("sharing-notice")).toHaveAttribute("data-state", "stopFailed");

  await server.unroute("**/tokuly.geo.v1.LocationService/StopSharing");
  await warning.getByRole("button", { name: "もう一度伝える" }).click();
  await expect(warning).toHaveCount(0);
  await expect(page.getByTestId("sharing-notice")).toHaveAttribute("data-state", "stopped");
});

test("an old blurred pin is still drawn as an area, never as a point", async ({
  page,
  me,
  request,
}) => {
  const mio = await createSharingAccount(request, "Mio");
  await befriend(request, me, mio);
  await report(request, mio, sample(HERE.lat + 0.02, HERE.lng - 0.02, 50));
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/SetGhostMode",
    { userIds: [me.userId], mode: "GHOST_MODE_BLURRED" },
    mio,
  );

  await openMap(page, `/map?friend=${mio.userId}`);
  const pin = pinOf(page, mio);
  await expect(pin).toHaveAttribute("data-state", "stale");
  await expect(pin).toHaveAttribute("data-precision", "blurred");
  await expectDrawnArea(page, mio);
  await expect(pin.getByTestId("pin-stem")).toHaveCount(0);
  const where = page.getByTestId("friend-sheet").getByTestId("friend-where");
  await expect(where).toContainText("おおよその場所だけ見えてるよ");
  await expect(where).not.toContainText("m先");
});

test("a failed SOS stays on screen with a retry", async ({ page, server, me, request }) => {
  const aoi = await friendAt(request, me, "Aoi", 0.02, 0.02);
  await openMap(page);
  await openSos(page);
  await server.route("**/tokuly.geo.v1.SafetyService/TriggerSos", (route) => route.abort());

  const hold = page.getByTestId("sos-hold");
  await hold.dispatchEvent("pointerdown");
  await expect(page.getByTestId("sos-countdown")).toBeVisible({ timeout: 5000 });
  await hold.dispatchEvent("pointerup");
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "いますぐ送る" }).click();

  // Nothing went out, and the dialog says so instead of closing.
  await expect(dialog.getByTestId("sos-failed")).toContainText("まだだれにも届いていないよ");
  await expect(page.getByTestId("sos-mine")).toHaveCount(0);
  const active = async () =>
    (
      await rpc<{ friends?: unknown[] }>(
        request,
        "tokuly.geo.v1.SafetyService/GetActiveSos",
        {},
        aoi,
      )
    ).friends?.length ?? 0;
  expect(await active()).toBe(0);

  // A link that opens something else on the map takes the panel's place, not the SOS's.
  await page.evaluate((path) => history.pushState({}, "", path), `/map?friend=${aoi.userId}`);
  await expect(page.getByTestId("friend-sheet")).toBeVisible();
  await expect(page.getByTestId("sos-failed")).toBeVisible();

  await server.unroute("**/tokuly.geo.v1.SafetyService/TriggerSos");
  await dialog.getByRole("button", { name: "もう一度送る" }).click();
  await expect(page.getByTestId("sos-mine")).toContainText("SOS発信中");
  await expect.poll(active).toBe(1);
});

test("signing out completes even when telling the server hangs", async ({
  page,
  server,
  me: _me,
}) => {
  await openMap(page);
  // The sign-out hook tells the server that sharing stopped; here that request never answers.
  await server.route("**/tokuly.geo.v1.LocationService/StopSharing", () => undefined);
  await page.getByRole("link", { name: "じぶん" }).first().click();
  await toSettings(page);
  await page.getByRole("button", { name: "ログアウト", exact: true }).first().click();
  await answerSignOut(page);
  await expect(page).toHaveURL(/\/$/, { timeout: 8000 });
  await page.goto("/map");
  await expect(page).toHaveURL(/\/login/);
});

test("signing out in one tab signs the other out at once and stops its sharing", async ({
  page,
  context,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  await openMap(page);
  const second = await context.newPage();
  await second.goto("/map");
  await expect(second.getByTestId("own-pin")).toBeVisible({ timeout: 30_000 });
  await expect
    .poll(async () => Boolean((await seenLocation(request, aoi, me))?.position), {
      timeout: 20_000,
    })
    .toBe(true);

  await page.getByRole("link", { name: "じぶん" }).first().click();
  await toSettings(page);
  await page.getByRole("button", { name: "ログアウト", exact: true }).first().click();
  await answerSignOut(page);
  await expect(page).toHaveURL(/\/$/);

  // The other tab was never touched: it asks the server at once instead of showing the account
  // until the realtime connection's next check (seconds later), and leaves for the sign-in page.
  await second.bringToFront();
  await expect(second).toHaveURL(/\/login/, { timeout: 4000 });
  await expect(second.getByTestId("own-pin")).toHaveCount(0);
  await expect.poll(async () => (await seenLocation(request, aoi, me))?.sharingPaused).toBe(true);
  await second.close();
});

test("signing out in one tab stops sharing from another that cannot reach the server", async ({
  page,
  context,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  // A worker is of every tab: the first one has none either.
  await standIn(page);
  await openMap(page);
  const second = await context.newPage();
  const secondServer = await standIn(second);
  await second.goto("/map");
  await expect(second.getByTestId("own-pin")).toBeVisible({ timeout: 30_000 });
  await expect
    .poll(async () => Boolean((await seenLocation(request, aoi, me))?.position), {
      timeout: 20_000,
    })
    .toBe(true);
  // The other tab cannot learn from the server that its session ended: it stays on the map.
  await secondServer.route("**/tokuly.identity.v1.AuthService/RefreshToken", (route) =>
    route.abort(),
  );

  await page.getByRole("link", { name: "じぶん" }).first().click();
  await toSettings(page);
  await page.getByRole("button", { name: "ログアウト", exact: true }).first().click();
  await answerSignOut(page);
  await expect(page).toHaveURL(/\/$/);

  // The other tab was never touched: it says so and its own pin is gone.
  await second.bringToFront();
  await expect(second.getByTestId("sharing-notice")).toContainText("ログアウトしたよ");
  await expect(second.getByTestId("own-pin")).toHaveCount(0);
  await expect.poll(async () => (await seenLocation(request, aoi, me))?.sharingPaused).toBe(true);

  // Moving afterwards reaches nobody.
  await context.setGeolocation({
    latitude: HERE.lat + 0.01,
    longitude: HERE.lng + 0.01,
    accuracy: 12,
  });
  await second.waitForTimeout(7000);
  const seen = await seenLocation(request, aoi, me);
  expect(seen?.sharingPaused).toBe(true);
  expect(Math.abs((seen?.position?.lat ?? 0) - HERE.lat)).toBeLessThan(0.0005);
  await second.close();
});

test("stopping and resuming at once does not leave the friend with a stopped pin", async ({
  page,
  context,
  me,
  request,
}) => {
  const aoi = await friendAt(request, me, "Aoi", 0.001, 0.001);
  await openMap(page);
  await expect
    .poll(async () => Boolean((await seenLocation(request, aoi, me))?.position), {
      timeout: 20_000,
    })
    .toBe(true);
  // A stop sent before the resume is harmless (on a slow machine the button can take longer than the
  // stop's wait for other tabs): the samples after it carry later sequences and resume sharing. One
  // sent after the resume would land on top of them.
  let resumed = false;
  let stopsAfterResume = 0;
  page.on("request", (sent) => {
    if (resumed && sent.url().endsWith("LocationService/StopSharing")) stopsAfterResume += 1;
  });

  await page.getByTestId("own-pin").click();
  await expect(
    page.getByTestId("me-sheet").getByRole("button", { name: "共有をやめる" }),
  ).toBeVisible();
  // Stop, and resume as soon as the button exists: well inside the moment the stop waits for other tabs.
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        const byName = (name: string) =>
          [...document.querySelectorAll<HTMLButtonElement>('[data-testid="me-sheet"] button')].find(
            (button) => button.textContent?.includes(name),
          );
        byName("共有をやめる")?.click();
        const resume = () => {
          const button = byName("再開する");
          if (!button) return void requestAnimationFrame(resume);
          button.click();
          resolve();
        };
        resume();
      }),
  );
  resumed = true;
  await expect(page.getByTestId("own-pin")).toBeVisible({ timeout: 20_000 });
  await context.setGeolocation({ latitude: HERE.lat + 0.0005, longitude: HERE.lng, accuracy: 12 });
  await page.waitForTimeout(2000);
  // No "stopped" went out behind the resume, and the friend sees a live pin.
  expect(stopsAfterResume).toBe(0);
  await expect
    .poll(async () => (await seenLocation(request, aoi, me))?.sharingPaused ?? false, {
      timeout: 20_000,
    })
    .toBe(false);
  await expect
    .poll(
      async () =>
        Math.abs(
          ((await seenLocation(request, aoi, me))?.position?.lat ?? 0) - (HERE.lat + 0.0005),
        ),
      { timeout: 20_000 },
    )
    .toBeLessThan(0.0002);
});

test("when the browser cannot save the choice, sharing still starts and says it will ask again", async ({
  page,
  me: _me,
}) => {
  // Storage that refuses the map's keys (a full or blocked store).
  await page.addInitScript(() => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key: string, value: string) {
      if (key.startsWith("tokuly.map.sharing."))
        throw new DOMException("quota", "QuotaExceededError");
      return setItem.call(this, key, value);
    };
  });
  await page.goto("/map");
  const notice = page.getByTestId("sharing-notice");
  await notice.getByRole("button", { name: "オンにする" }).click({ timeout: 30_000 });
  await expect(page.getByText("次に開いたときにもう一度きくね")).toBeVisible();
  await expect(page.getByTestId("own-pin")).toBeVisible({ timeout: 20_000 });

  // Nothing was saved, so the next visit asks again instead of sharing silently.
  await page.reload();
  await expect(notice).toContainText("いまどこ？をシェアしよう！", { timeout: 30_000 });
  await expect(page.getByTestId("own-pin")).toHaveCount(0);
});

// A read answered before a push and landing after it does not undo the push
// (`docs/domains/realtime.md#client-contract`, rule 2): what ended does not come back with
// where the people in it are.

/** Two friends of `me`, friends with each other, side by side long enough to be a gathering. */
async function gatheringOf(
  request: APIRequestContext,
  me: Account,
  names: [string, string],
  north: number,
) {
  const [first, second] = await Promise.all(
    names.map((name) => createSharingAccount(request, name)),
  );
  if (!first || !second) throw new Error("two accounts");
  await befriend(request, me, first);
  await befriend(request, me, second);
  await befriend(request, first, second);
  for (const minutesAgo of [4.5, 3.5, 2.5, 1.5, 0.5]) {
    await report(request, first, sample(HERE.lat + north, HERE.lng - 0.002, minutesAgo));
    await report(
      request,
      second,
      sample(HERE.lat + north + 0.00003, HERE.lng - 0.00197, minutesAgo - 0.3),
    );
  }
  return [first, second] as const;
}

test("a gathering that ends while the map loads does not come back with where its members are", async ({
  page,
  me,
  request,
  server,
}) => {
  const [, kai] = await gatheringOf(request, me, ["Hina", "Kai"], 0.003);
  // Another one that goes on: the map has its answer once this one shows.
  await gatheringOf(request, me, ["Sora", "Mei"], -0.003);
  const gatherings = async () =>
    (
      await rpc<{ gatherings?: { id: string; members: { user: { id: string } }[] }[] }>(
        request,
        "tokuly.geo.v1.LocationService/ListGatherings",
        {},
        me,
      )
    ).gatherings ?? [];
  await expect.poll(async () => (await gatherings()).length, { timeout: 20_000 }).toBe(2);
  const ending = (await gatherings()).find((gathering) =>
    gathering.members.some((member) => member.user.id === kai.userId),
  );
  if (!ending) throw new Error("the gathering with Kai");
  const connected = await pushes(page);
  const aboutTheGathering = await pushes(page, ending.id);
  const read = await holdAnswers(server, "tokuly.geo.v1.LocationService/ListGatherings");

  await openMap(page);
  await expect.poll(connected).toBeGreaterThan(0);
  await expect.poll(read.answered).toBe(true);
  // Kai stops sharing: the gathering is down to one, and over.
  await rpc(request, "tokuly.geo.v1.LocationService/StopSharing", {}, kai);
  await expect.poll(aboutTheGathering).toBeGreaterThan(0);

  await read.release();
  await expect(page.getByTestId("gathering-pin")).toHaveCount(1);
  await page.getByTestId("gathering-pin").click();
  const sheet = page.getByTestId("gathering-sheet");
  await expect(sheet.getByText("Sora", { exact: true })).toBeVisible();
  await expect(sheet.getByText("Kai", { exact: true })).toHaveCount(0);
});

test("a friend's trip that ends while the map loads does not come back", async ({
  page,
  me,
  request,
  server,
}) => {
  const travellers = [
    await friendAt(request, me, "Aoi", 0.004, 0.003),
    await friendAt(request, me, "Ren", -0.004, 0.003),
  ];
  const trips = await Promise.all(
    travellers.map(async (traveller) => {
      const { trip } = await rpc<{ trip: { id: string } }>(
        request,
        "tokuly.geo.v1.TripService/StartTrip",
        {
          destination: { position: { lat: HERE.lat + 0.01, lng: HERE.lng }, name: "代々木公園" },
          mode: "TRAVEL_MODE_WALK",
        },
        traveller,
      );
      return trip;
    }),
  );
  const [aoi] = travellers;
  const [ending] = trips;
  if (!aoi || !ending) throw new Error("Aoi's trip");
  const connected = await pushes(page);
  const aboutTheTrip = await pushes(page, ending.id);
  const read = await holdAnswers(server, "tokuly.geo.v1.TripService/ListActiveTrips");

  await openMap(page);
  await expect.poll(connected).toBeGreaterThan(0);
  await expect.poll(read.answered).toBe(true);
  await rpc(request, "tokuly.geo.v1.TripService/EndTrip", { tripId: ending.id }, aoi);
  await expect.poll(aboutTheTrip).toBeGreaterThan(0);

  await read.release();
  await openMine(page, "おでかけ");
  const cards = page.getByTestId("trips-panel").getByTestId("trip-card");
  // Ren's trip goes on, so the answer is in; Aoi's ended.
  await expect(cards.filter({ hasText: "Ren" })).toHaveCount(1);
  await expect(cards.filter({ hasText: "Aoi" })).toHaveCount(0);
});

test.describe("sharing from the web, where the app is to be had", () => {
  test.use({
    userAgent:
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  });

  test("the map and the location settings offer the app, and one 'later' rests both", async ({
    page,
    server,
    me: _me,
  }) => {
    await server.route("**/app-stores.json", (route) =>
      route.fulfill({
        json: {
          android: "https://github.com/fa0311/better-tokuly/releases/tag/v0.3.0-rc.8",
          ios: null,
          latest: null,
          minimum: null,
        },
      }),
    );
    await openMap(page);
    const card = page.getByTestId("location-app-card");
    await expect(card).toContainText("アプリならバックグラウンドでも位置情報を共有できるよ！");
    await expect(card.getByRole("button", { name: "アプリを入手する" })).toBeVisible();
    if (process.env.WALK_OUT)
      await page.screenshot({ path: `${process.env.WALK_OUT}/map-location-app.png` });

    await page.goto("/settings/privacy");
    await expect(page.getByTestId("sharing-offer")).toContainText("Tokulyを開いている間だけ");
    // A fresh page may first send the fix the server already has: the next report settles it.
    await expect(card).toBeVisible({ timeout: 20_000 });
    await card.getByRole("button", { name: "あとで" }).click();
    await expect(card).toHaveCount(0);

    await openMap(page);
    await expect(page.getByTestId("own-pin")).toBeVisible();
    await expect(card).toHaveCount(0);
  });

  test("without an app for this phone, nothing is said about one", async ({
    page,
    server,
    me: _me,
  }) => {
    await server.route("**/app-stores.json", (route) =>
      route.fulfill({ json: { android: null, ios: null, latest: null, minimum: null } }),
    );
    await openMap(page);
    await page.goto("/settings/privacy");
    await expect(page.getByTestId("sharing-offer")).toContainText("Tokulyを開いている間だけ");
    await expect(page.getByTestId("location-app-card")).toHaveCount(0);
  });
});
