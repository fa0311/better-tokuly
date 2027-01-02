import { create, toBinary } from "@bufbuild/protobuf";
import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { federation } from "@tokuly/api";
import { createCommunity } from "./communities";
import { discPicture, uploadPicture } from "./pictures";
import type { Server } from "./server";
import { publishedPack } from "./stamp-packs";
import { type Account, befriend, createAccount, expect, rpc, test } from "./support";

/**
 * Nothing on the main pages moves while they load: their loading states take the room of what
 * comes, so the Cumulative Layout Shift of opening each, with something on it, stays under 0.05.
 */

const NOTES = "tokuly.notes.v1.NoteService";

async function post(request: APIRequestContext, account: Account, text: string): Promise<void> {
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, account);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, account);
  await rpc(request, `${NOTES}/CreateNote`, { text }, account);
}

/** Every shift the page made since it started loading that no input caused, summed. */
async function layoutShift(page: Page): Promise<{ total: number; sources: string[] }> {
  await page.waitForLoadState("networkidle");
  // What arrives after the requests settle: fonts, images, the parts loaded when idle.
  await page.waitForTimeout(1500);
  return page.evaluate(
    () => (window as unknown as { __shift: { total: number; sources: string[] } }).__shift,
  );
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const shift = { total: 0, sources: [] as string[] };
    (window as unknown as { __shift: typeof shift }).__shift = shift;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        value: number;
        hadRecentInput: boolean;
        sources?: { node?: Node }[];
      })[]) {
        if (entry.hadRecentInput) continue;
        shift.total += entry.value;
        for (const source of entry.sources ?? []) {
          const node = source.node;
          const element = node instanceof Element ? node : node?.parentElement;
          if (!element) continue;
          const label =
            element.getAttribute("data-testid") ??
            `${element.tagName.toLowerCase()}.${String(element.className).split(" ").slice(0, 4).join(".")}`;
          shift.sources.push(`${entry.value.toFixed(4)} ${label}`);
        }
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
});

const PAGES = [
  "/map",
  "/chat",
  "/notes",
  "/watch",
  "/shorts",
  "/settings",
  "/settings/birthdate",
  "/me",
  // Pages whose loading states were once smaller than what came.
  "/notifications/settings",
  "/stamps/studio",
  "/ask",
  "/plans/free",
  "/wallet",
  "/quest/ranking",
] as const;

test("the main pages do not move while they load", async ({ page, request, me }) => {
  test.setTimeout(180_000);
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  await post(request, friend, "きょうは晴れ！");
  await post(request, me, "こんにちは");

  const shifts: Record<string, { total: number; sources: string[] }> = {};
  for (const path of [...PAGES, `/u/${me.handle}`]) {
    await page.goto(path);
    shifts[path] = await layoutShift(page);
  }
  for (const [path, shift] of Object.entries(shifts))
    expect(shift.total, `layout shift of ${path}: ${shift.sources.join(", ")}`).toBeLessThan(0.05);
});

test("a page opened from another arrives with its words", async ({ page, me }) => {
  test.setTimeout(120_000);
  void me;
  for (const path of ["/wallet", "/friends", "/settings", "/quest"]) {
    await page.goto("/me");
    await page.waitForLoadState("networkidle");
    // Every frame from the tap on: a title drawn without its text is words that came late.
    await page.evaluate((target) => {
      const seen = { empty: false };
      (window as unknown as { __words: typeof seen }).__words = seen;
      const sample = () => {
        const title = document.querySelector("main h1");
        if (location.pathname === target && title && !title.textContent?.trim()) seen.empty = true;
        requestAnimationFrame(sample);
      };
      requestAnimationFrame(sample);
    }, path);
    await page.locator(`main a[href="${path}"]`).first().click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.locator("main h1").first()).not.toBeEmpty();
    await page.waitForTimeout(500);
    const words = await page.evaluate(
      () => (window as unknown as { __words: { empty: boolean } }).__words,
    );
    expect(words.empty, `${path} showed its title without the text`).toBe(false);
    const shift = await page.evaluate(
      () => (window as unknown as { __shift: { total: number; sources: string[] } }).__shift,
    );
    expect(shift.total, `layout shift of ${path}: ${shift.sources.join(", ")}`).toBeLessThan(0.05);
  }
});

/** The errors that say something: a form's own (`FormError`) is there, empty, from the start. */
const said = (within: Locator) => within.getByRole("alert").filter({ hasText: /\S/ });

/** The boxes of some controls, rounded: what a press beside them must not change. */
async function places(page: Page, testIds: readonly string[]) {
  const boxes: Record<string, number[]> = {};
  for (const id of testIds) {
    const box = await page.getByTestId(id).first().boundingBox();
    boxes[id] = box ? [box.x, box.y, box.width, box.height].map(Math.round) : [];
  }
  return boxes;
}

test("a tie's button keeps its size and moves nothing beside it", async ({ page, request, me }) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  await page.goto(`/u/${friend.handle}`);
  const row = ["follow-button", "main-message", "profile-more"] as const;
  const follow = page.getByTestId("follow-button");
  await expect(follow).toHaveAttribute("data-relation", "none");
  await page.waitForLoadState("networkidle");
  const before = await places(page, row);
  await follow.click();
  await expect(follow).toHaveAttribute("data-relation", "active");
  await expect(follow).toBeEnabled();
  // The pointer is off it: a hovered button is lifted by a pixel, and takes a moment to come down.
  await page.mouse.move(0, 0);
  await page.waitForTimeout(300);
  await expect.poll(() => places(page, row)).toEqual(before);
});

test("an error of a form takes the room kept for it: the button stays under the finger", async ({
  page,
}) => {
  const button = page.locator("form button[type=submit]");
  // Where it is laid out: a button lifts a little under the pointer.
  const place = () => button.evaluate((element: HTMLElement) => element.offsetTop);

  await page.goto("/login");
  await page.getByLabel("メールアドレス または ハンドル").fill("devtest-nobody@example.com");
  await page.getByLabel("パスワード", { exact: true }).fill("not-the-password");
  const before = await place();
  await button.click();
  await expect(said(page.locator("form"))).toBeVisible();
  expect(await place()).toBe(before);

  // The box's own error: the terms are agreed to no more.
  await page.goto("/signup");
  const box = page.getByRole("checkbox");
  await box.check();
  const beforeBox = await place();
  await box.uncheck();
  // Left, as with the key that goes on: in Safari the mouse puts no focus on it.
  await box.focus();
  await box.blur();
  await expect(said(page.locator("form"))).toBeVisible();
  expect(await place()).toBe(beforeBox);
});

/** Where the headings and every part of the forms are laid out (a hovered button is only lifted). */
function laidOut(page: Page): Promise<string[]> {
  return page.evaluate(() =>
    [
      ...document.querySelectorAll<HTMLElement>(
        "main :is(h2, form :is(label, input, textarea, button))",
      ),
    ].map((element) => {
      let y = 0;
      for (let at: Element | null = element; at instanceof HTMLElement; at = at.offsetParent)
        y += at.offsetTop;
      const name = element.getAttribute("name") ?? element.textContent?.trim().slice(0, 20);
      return `${element.tagName.toLowerCase()} ${name}: ${y}, ${element.offsetHeight} high`;
    }),
  );
}

/** Makes the errors come and go: neither moves anything. */
async function errorsMoveNothing(
  page: Page,
  wrong: () => Promise<void>,
  right: () => Promise<void>,
) {
  const errors = said(page.locator("main"));
  await expect(errors).toHaveCount(0);
  const before = await laidOut(page);
  await wrong();
  await expect(errors.first()).toBeVisible();
  expect(await laidOut(page)).toEqual(before);
  await right();
  await expect(errors).toHaveCount(0);
  expect(await laidOut(page)).toEqual(before);
}

test("the errors of fields come and go and nothing moves: signed out", async ({ page }) => {
  await page.goto("/login");
  const send = page.locator("form button[type=submit]");
  await expect(send).toBeEnabled();
  await errorsMoveNothing(
    page,
    () => send.click(),
    async () => {
      await page.locator("input[name=identifier]").fill("devtest-nobody");
      await page.locator("input[name=password]").fill("a-password");
    },
  );

  await page.goto("/signup");
  await expect(send).toBeEnabled();
  await errorsMoveNothing(
    page,
    async () => {
      await page.locator("input[name=handle]").fill("a");
      await send.click();
      await expect(said(page.locator("main"))).toHaveCount(6);
    },
    async () => {
      await page.locator("input[name=displayName]").fill("ためし");
      await page.locator("input[name=handle]").fill(`devtest_${Date.now().toString(36)}`);
      await page.locator("input[name=email]").fill("devtest-nobody@example.com");
      await page.locator("input[name=password]").fill("correct-horse-battery");
      await page.locator("input[name=birthdate]").fill("2008-04-02");
      await page.getByRole("checkbox").check();
    },
  );
});

test("the errors of fields come and go and nothing moves: the profile's forms", async ({
  page,
  me,
}) => {
  await page.goto("/settings/profile");
  const name = page.locator("input[name=displayName]");
  await expect(name).toHaveValue(me.displayName);
  await expect(page.locator("input[name=schoolName]")).toBeVisible();
  // A dense one: two fields and a button on a row, which share one line.
  await page.getByRole("button", { name: "リンクを追加" }).click();
  await page.waitForLoadState("networkidle");
  const title = page.locator('input[name="links[0].title"]');
  const url = page.locator('input[name="links[0].url"]');
  await errorsMoveNothing(
    page,
    async () => {
      await name.fill("");
      await page.locator("input[name=handle]").fill("a");
      await page.locator("textarea[name=bio]").fill("あ".repeat(600));
      await title.fill("ブログ");
      await url.fill("no address");
      await url.blur();
      await expect(said(page.locator("main"))).toHaveCount(4);
    },
    async () => {
      await name.fill("ためし");
      await page.locator("input[name=handle]").fill(me.handle);
      await page.locator("textarea[name=bio]").fill("こんにちは");
      await url.fill("https://example.com/");
    },
  );
});

/** Where everything of a part of the page is laid out, but for the errors themselves. */
function everyPlace(within: Locator): Promise<string[]> {
  return within.evaluate((root) =>
    [...root.querySelectorAll<HTMLElement>("*")]
      .filter((element) => !element.closest("svg, [role=alert]"))
      .map((element) => {
        let y = 0;
        for (let at: Element | null = element; at instanceof HTMLElement; at = at.offsetParent)
          y += at.offsetTop;
        const { offsetHeight = 0 } = element;
        // Its own words, without its children's: an error's stand in a box that was there.
        const words = [...element.childNodes]
          .map((node) => (node instanceof Text ? node.data : ""))
          .join("")
          .slice(0, 20);
        return `${element.tagName.toLowerCase()} ${words}: ${y}, ${offsetHeight} high`;
      }),
  );
}

/** Brings the form's own error: its words come, and everything else is where it was. */
async function errorMovesNothing(within: Locator, wrong: () => Promise<void>): Promise<void> {
  const page = within.page();
  await page.waitForLoadState("networkidle");
  const before = await everyPlace(within);
  await wrong();
  await expect(said(page.locator("body")).first()).toBeVisible();
  expect(await everyPlace(within)).toEqual(before);
}

/** The server fails at `method`: a refusal that is about no field. */
async function failAt(server: Server, method: string): Promise<void> {
  await server.route(`**/api/**/${method}`, (route) =>
    route.fulfill({
      status: 500,
      contentType: "application/json",
      body: JSON.stringify({ code: "internal", message: "e2e" }),
    }),
  );
}

for (const width of [320, 360])
  test.describe(`a form's own error at ${width} px`, () => {
    test.use({ viewport: { width, height: 1200 } });

    test("approving another device's login", async ({ page, server, request, me }) => {
      void me;
      const { userCode } = await rpc<{ userCode: string }>(
        request,
        "tokuly.identity.v1.AuthService/StartDeviceLogin",
        { client: { deviceName: "TV" } },
      );
      await failAt(server, "ApproveDeviceLogin");
      await page.goto(`/settings/security/device?code=${userCode}`);
      await expect(page.getByTestId("device-code")).toBeVisible();
      await errorMovesNothing(page.locator("main"), () =>
        page.getByRole("button", { name: "拒否する" }).click(),
      );
    });

    test("an app that asks for access", async ({ page, server, request, me }) => {
      const { app } = await rpc<{ app: { id: string } }>(
        request,
        "tokuly.dev.v1.AppService/CreateApp",
        {
          name: "Layout",
          description: "e2e",
          redirectUris: ["https://client.e2e.test/callback"],
          scopes: ["identity:read"],
          clientType: "APP_CLIENT_TYPE_PUBLIC",
        },
        me,
      );
      await failAt(server, "DenyAuthorization");
      const query = new URLSearchParams({
        response_type: "code",
        client_id: app.id,
        redirect_uri: "https://client.e2e.test/callback",
        scope: "identity:read",
        // Of no verifier: nothing is exchanged here.
        code_challenge: "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
        code_challenge_method: "S256",
      });
      await page.goto(`/oauth/authorize?${query}`);
      await expect(page.getByRole("button", { name: "許可する", exact: true })).toBeVisible();
      await errorMovesNothing(page.locator("body"), () =>
        page.getByRole("button", { name: "許可しない" }).click(),
      );
    });

    test("a pack that costs more than there is", async ({ page, server, request, me }) => {
      void me;
      const pack = await publishedPack(request, { price: 40, stamps: 1 });
      // The balance answers when the dialog is up: what it lacks is said then.
      let answer = () => {};
      const asked = new Promise<void>((resolve) => {
        answer = resolve;
      });
      await server.route("**/api/**/GetBalance", async (route) => {
        await asked;
        await route.continue();
      });
      await page.goto(`/stamps/${pack.shortId}`);
      await page.getByRole("button", { name: "40コインで購入" }).click();
      const dialog = page.getByRole("dialog", { name: "コインで購入する" });
      await expect(dialog.getByTestId("purchase-price")).toBeVisible();
      // Where it is laid out: it is still sliding up from below.
      const laid = () =>
        dialog.evaluate((element: HTMLElement) => [element.offsetTop, element.offsetHeight]);
      const before = await laid();
      answer();
      await expect(said(dialog)).toHaveText("コインが40枚たりないよ…");
      expect(await laid()).toEqual(before);
    });
  });

for (const outcome of ["arrives", "fails"] as const)
  test(`an emoji in the words of an account elsewhere has its room: its picture ${outcome}`, async ({
    page,
    server,
    me: _,
  }) => {
    const address = "@bob@elsewhere.example";
    const file = "/media/remote/e2e-sunset.png";
    // Answered here: the server the tests run against may not federate.
    const { GetFederationSettingsResponseSchema, LookUpRemoteAccountResponseSchema } = federation;
    const answer = (method: string, body: Uint8Array) =>
      server.route(`**/api/**/${method}`, (route) =>
        route.fulfill({ contentType: "application/proto", body: Buffer.from(body) }),
      );
    await answer(
      "GetFederationSettings",
      toBinary(
        GetFederationSettingsResponseSchema,
        create(GetFederationSettingsResponseSchema, {
          settings: { enabled: true, address: "@me@here.example" },
        }),
      ),
    );
    await answer(
      "LookUpRemoteAccount",
      toBinary(
        LookUpRemoteAccountResponseSchema,
        create(LookUpRemoteAccountResponseSchema, {
          account: {
            id: "e2e",
            actorUrl: "https://elsewhere.example/bob",
            address,
            displayName: "Bob",
            fields: [{ name: "好きなもの", value: "夕焼け :sunset:" }],
            emojis: [{ name: "sunset", image: { url: file, width: 64, height: 64 } }],
          },
        }),
      ),
    );
    let settle = () => {};
    const asked = new Promise<void>((resolve) => {
      settle = resolve;
    });
    await server.route(`**${file}`, async (route) => {
      await asked;
      if (outcome === "arrives") await route.fulfill({ path: "e2e/fixtures/remote-emoji.png" });
      else await route.abort();
    });
    await page.goto("/settings/federation");
    await page.getByRole("textbox", { name: "ほかのサーバーのアカウントを探す" }).fill(address);
    await page.getByRole("button", { name: "探す" }).click();
    const fields = page.getByTestId("remote-fields");
    // The picture, and what stands in its place when it does not load.
    const emoji = fields.getByTitle(":sunset:");
    const picture = fields.getByRole("img", { name: ":sunset:" });
    await picture.scrollIntoViewIfNeeded();
    const room = async () => {
      const { x, y, width, height } = (await emoji.boundingBox())!;
      const words = (await fields.boundingBox())!;
      return [words.height, x - words.x, y - words.y, width, height];
    };
    const before = await room();
    settle();
    if (outcome === "arrives")
      await expect
        .poll(() => picture.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth))
        .toBeGreaterThan(0);
    else {
      await expect(picture).toHaveCount(0);
      await expect(emoji.locator("svg")).toBeVisible();
    }
    expect(await room()).toEqual(before);
  });

/** A story of one picture, as somebody posts it from another device. */
async function postStory(request: APIRequestContext, by: Account): Promise<void> {
  const assetId = await uploadPicture(
    request,
    by,
    discPicture("story.png", [79, 195, 255], 256),
    "ASSET_PURPOSE_STORY",
  );
  await rpc(
    request,
    "tokuly.notes.v1.StoryService/CreateStory",
    { title: "あさごはん", items: [{ assetId, caption: "" }] },
    by,
  );
}

/** Holds the answers to `method` back until the returned function is called. */
async function holdBack(server: Server, method: string): Promise<() => void> {
  let release = () => {};
  const until = new Promise<void>((resolve) => {
    release = resolve;
  });
  await server.route(`**/api/**/${method}*`, async (route) => {
    await until;
    await route.continue();
  });
  return release;
}

test("ひま！ stands where it stood once the friends who are free are known", async ({
  page,
  server,
  request,
  me,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  await rpc(
    request,
    "tokuly.plans.v1.FreeService/SetFreeStatus",
    { window: "FREE_WINDOW_TODAY", audience: "FREE_AUDIENCE_FRIENDS" },
    friend,
  );
  const release = await holdBack(server, "ListFreeFriends");
  await page.goto("/chat");
  const own = page.getByTestId("free-row").getByRole("button", { name: "ひま！" });
  await expect(own).toBeVisible();
  const before = await own.boundingBox();
  await expect(page.getByTestId("free-friend")).toHaveCount(0);
  release();
  await expect(page.getByTestId("free-friend")).toBeVisible();
  expect(await own.boundingBox()).toEqual(before);
});

test("the box to write a comment in comes with the order and the owner's way in, and pushes nothing shown", async ({
  page,
  server,
  request,
  me,
}) => {
  const { plan } = await rpc<{ plan: { id: string } }>(
    request,
    "tokuly.plans.v1.PlanService/CreatePlan",
    { title: "みんなでカラオケ" },
    me,
  );
  const comments = await holdBack(server, "ListComments");
  const channels = await holdBack(server, "ListMyChannels");
  await page.goto(`/plans/${plan.id}`);
  const thread = page.getByTestId("comment-thread");
  await expect(thread.locator("[data-held]")).toBeAttached();
  await thread.scrollIntoViewIfNeeded();
  // The typeface comes in pieces, each with the first word that needs it: until then a machine with no Japanese
  // typeface of its own draws a narrower sign for it, and what stands beside it moves. The page has these already.
  await page.evaluate(() =>
    document.fonts.load('700 16px "M PLUS Rounded 1c"', "人気順新しい順コメントを管理"),
  );
  // What moves in the thread from here on: the rest of the page may still be coming.
  await thread.evaluate((element) => {
    const moved: string[] = [];
    (window as unknown as { __moved: string[] }).__moved = moved;
    const from = performance.now();
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as (PerformanceEntry & {
        sources?: { node?: Node }[];
      })[])
        for (const { node } of entry.sources ?? [])
          if (entry.startTime > from && node && element.contains(node))
            moved.push(node.textContent ?? "");
    }).observe({ type: "layout-shift", buffered: true });
  });
  const read = page.waitForResponse("**/ListComments*");
  comments();
  await read;
  await expect(page.getByTestId("comment-count")).toBeVisible();
  await expect(thread.getByRole("link", { name: "コメントを管理" })).toHaveCount(0);
  channels();
  await expect(thread.getByTestId("comment-composer")).toBeVisible();
  await expect(thread.getByRole("link", { name: "コメントを管理" })).toBeVisible();
  await page.waitForLoadState("networkidle");
  expect(await page.evaluate(() => (window as unknown as { __moved: string[] }).__moved)).toEqual(
    [],
  );
});

test("a list that failed is read again with nothing under it in sight, and pushes nothing when it comes", async ({
  page,
  server,
  me: _me,
}) => {
  let away = true;
  let release = () => {};
  const until = new Promise<void>((resolve) => {
    release = resolve;
  });
  await server.route("**/api/**/ListSessions*", async (route) => {
    if (away) return route.abort();
    await until;
    await route.continue();
  });
  await page.goto("/settings/security");
  const again = page.getByRole("button", { name: "もう一度" });
  const under = page.getByRole("link", { name: /別のデバイスのログインを承認/ });
  await expect(again).toBeVisible({ timeout: 30_000 });
  await expect(under).toBeVisible();
  away = false;
  await again.click();
  await expect(under).toBeHidden();
  // What was pressed stays where it is, busy.
  await expect(page.getByRole("alert").first()).toBeVisible();
  release();
  await expect(page.getByTestId("session-row").first()).toBeVisible();
  await expect(under).toBeVisible();
});

test("an SOS is on the map before the stories are read, and they do not push it down", async ({
  page,
  server,
  request,
  me,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  await rpc(request, "tokuly.geo.v1.SafetyService/TriggerSos", { message: "まよった" }, friend);
  await postStory(request, friend);
  const release = await holdBack(server, "GetStoryTray");
  await page.goto("/map");
  const sos = page.getByTestId("sos-friend");
  await expect(sos).toBeVisible();
  // It slides in.
  await page.waitForTimeout(1000);
  const before = await sos.boundingBox();
  const read = page.waitForResponse("**/GetStoryTray*");
  release();
  await read;
  await page.waitForTimeout(1000);
  expect(await sos.boundingBox()).toEqual(before);
});

test("the notice of sharing waits for no read of the map, and what is read comes after it", async ({
  page,
  server,
  request,
  me,
}) => {
  await rpc(
    request,
    "tokuly.geo.v1.LocationService/SetGhostMode",
    { mode: "GHOST_MODE_BLURRED" },
    me,
  );
  const releases = [];
  for (const read of [
    "ListFriends",
    "ListFriendLocations",
    "ListGatherings",
    "ListActiveTrips",
    "GetGhostSettings",
    "GetActiveSos",
  ])
    releases.push(await holdBack(server, read));
  await page.goto("/map");
  const notice = page.getByTestId("sharing-notice");
  await expect(notice.getByRole("button", { name: "オンにする" })).toBeVisible();
  await page.waitForTimeout(1000);
  const before = await notice.boundingBox();
  const ghost = page.getByTestId("ghost-indicator");
  await expect(ghost).toHaveCount(0);
  for (const release of releases) release();
  await expect(ghost).toBeAttached();
  await page.waitForTimeout(1000);
  expect(await notice.boundingBox()).toEqual(before);
});

test("a story posted while the map is open waits at the end of the status line, until it is asked for", async ({
  page,
  request,
  me,
}) => {
  const friend = await createAccount(request, "friend");
  await befriend(request, me, friend);
  await page.goto("/map");
  const notice = page.getByTestId("sharing-notice");
  await expect(notice).toBeVisible();
  await page.waitForTimeout(1000);
  const before = await notice.boundingBox();
  await postStory(request, friend);
  const arrived = page.getByTestId("day-arrived");
  await expect(arrived).toBeAttached({ timeout: 20_000 });
  await expect(page.getByTestId("day-row")).toHaveCount(0);
  expect(await notice.boundingBox()).toEqual(before);
  await arrived.click();
  await expect(page.getByTestId("day-reel")).toHaveCount(1);
  await expect(arrived).toHaveCount(0);
});

for (const has of ["nothing more", "a community and a follower one knows"])
  test(`a profile's late parts that failed move nothing when the connection comes back: someone with ${has}`, async ({
    page,
    server,
    context,
    request,
    me,
  }) => {
    const aoi = await createAccount(request, "Aoi");
    await befriend(request, me, aoi);
    if (has !== "nothing more") {
      const { id: communityId } = await createCommunity(request, aoi);
      await rpc(
        request,
        "tokuly.community.v1.CommunityService/UpdateMembership",
        { communityId, showOnProfile: true },
        aoi,
      );
      const mio = await createAccount(request, "Mio");
      const follow = "tokuly.social.v1.FollowService/Follow";
      await rpc(request, follow, { userId: mio.userId }, me);
      await rpc(request, follow, { userId: aoi.userId }, mio);
    }
    const late =
      /\/(ListHighlights|ListUserCommunities|ListTogether|GetFollowSummary|GetBox)(\?|$)/;
    let waits = true;
    const waiting: (() => void)[] = [];
    const came = new Set<string>();
    await server.route(late, async (route) => {
      if (waits) await new Promise<void>((go) => waiting.push(go));
      // Without a connection this fails as any request does.
      await route.continue();
    });
    page.on("response", (response) => {
      const [, read] = late.exec(response.url()) ?? [];
      if (read && !waits && response.ok()) came.add(read);
    });
    await page.goto(`/u/${aoi.handle}`);
    const tabs = page.locator("main [role=tablist]");
    await expect.poll(() => waiting.length).toBeGreaterThanOrEqual(5);
    await expect(tabs).toBeHidden();
    await context.setOffline(true);
    for (const go of waiting) go();
    await expect(tabs).toBeVisible();
    const place = await tabs.boundingBox();
    waits = false;
    await context.setOffline(false);
    await expect.poll(() => came.size).toBe(5);
    await expect(page.getByTestId("offline-line")).toHaveCount(0);
    await page.waitForTimeout(500);
    expect(await tabs.boundingBox()).toEqual(place);
    // The next time it is opened everything is there.
    if (has === "nothing more") return;
    await page.reload();
    await expect(tabs).toBeVisible();
    await expect(page.getByTestId("profile-known-followers")).toBeVisible();
    await expect(page.locator('main a[href^="/g/"]')).toBeVisible();
  });
