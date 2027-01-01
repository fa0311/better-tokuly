import type { APIRequestContext, Locator, Page } from "@playwright/test";
import {
  type Account,
  atRest,
  befriend,
  createAccount,
  dragDown,
  expect,
  needs,
  pressInToast,
  rpc,
  test,
} from "./support";

// Something open over a page with unsaved work: each way out of it asks once, about what that way would lose,
// and nothing where nothing would be. On a phone each is a sheet, on a wide screen a dialog and an anchored panel
// (`src/lib/unsent.ts`, `src/lib/followed-link.ts`, `src/components/leave-guard.tsx`). A sheet's own words at every width
// are in `unsent-words.spec.ts`, a link pressed inside one in `followed-links.spec.ts`.

/** About what is in the overlay. */
const closing = (page: Page) => page.getByRole("dialog", { name: "とちゅうのまま閉じる？" });
/** About what is on the page. */
const leaving = (page: Page) => page.getByRole("dialog", { name: "保存していない変更があるよ" });

/** One question stands, and it is `asked`. */
async function onlyAsked(page: Page, asked: Locator) {
  await expect(asked).toBeVisible();
  await expect(closing(page).or(leaving(page))).toHaveCount(1);
}

const STAYS: Record<string, (page: Page, overlay: Locator) => Promise<unknown>> = {
  Escape: (page) => page.keyboard.press("Escape"),
  "the X": (_page, overlay) => overlay.getByRole("button", { name: "閉じる", exact: true }).click(),
  "a press outside": (page) => page.mouse.click(8, 8),
  "the back button": (page) => page.goBack(),
  "a drag down": (page, overlay) => dragDown(page, overlay),
};

/** What leads to another page, pressed over the overlay. */
const LEAVES: Record<
  string,
  {
    to: RegExp;
    ready(page: Page, request: APIRequestContext, me: Account): Promise<() => Promise<void>>;
  }
> = {
  "a notification": {
    to: /\/friends$/,
    ready: async (page) => () =>
      page.evaluate(() => {
        const { port1 } = new MessageChannel();
        navigator.serviceWorker.dispatchEvent(
          new MessageEvent("message", {
            data: { type: "tokuly:notification-click", id: "", path: "/friends" },
            ports: [port1],
          }),
        );
      }),
  },
  "a toast": {
    to: /\/school\/rooms\/[^/]+$/,
    ready: async (page, request, me) => {
      const host = await createAccount(request, "host");
      await befriend(request, host, me);
      // What a first friend earns is said in toasts too, and those would lie over this one.
      await page.goto("/settings");
      const toasts = page.locator("[data-sonner-toast]");
      await toasts
        .first()
        .waitFor({ timeout: 5_000 })
        .catch(() => {});
      await expect(toasts).toHaveCount(0, { timeout: 20_000 });
      const asHost = <T>(procedure: string, body: object) =>
        rpc<T>(request, `tokuly.school.v1.StudyRoomService/${procedure}`, body, host);
      let roomId: string | undefined;
      return async () => {
        const open = toasts.filter({ hasText: "テスト前" }).getByRole("button", { name: "ひらく" });
        // Said once, to whoever is connected: a page just opened may not be yet.
        await expect(async () => {
          if (roomId) await asHost("CloseStudyRoom", { roomId });
          const { room } = await asHost<{ room: { id: string } }>("CreateStudyRoom", {
            title: "テスト前",
            inviteUserIds: [me.userId],
          });
          roomId = room.id;
          await expect(open).toHaveCount(1, { timeout: 2_000 });
        }).toPass({ timeout: 15_000 });
        await pressInToast(open);
      };
    },
  },
};

interface Over {
  path: string;
  /** The page's field, and what is typed in it. */
  field: string;
  open(page: Page): Promise<void>;
  overlay(page: Page): Locator;
  /** A field of the overlay whose words are lost with it; without one it only offers a choice. */
  words?: string;
  /** Whether it has an X; without one its button closes it too. */
  hasX: boolean;
}

const OVER: Record<string, Over> = {
  "a dialog": {
    path: "/settings/profile",
    field: "ひとこと",
    open: (page) => page.getByRole("button", { name: "設定する", exact: true }).click(),
    overlay: (page) => page.getByRole("dialog", { name: "いま、なにしてる？" }),
    words: "ひとこと",
    hasX: true,
  },
  "a panel to pick from": {
    path: "/plans/new",
    field: "なにする？",
    open: (page) => page.getByRole("button", { name: "絵文字をえらぶ" }).click(),
    overlay: (page) => page.getByRole("dialog", { name: "絵文字をえらぶ" }),
    hasX: false,
  },
};

const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 640;

for (const [what, over] of Object.entries(OVER)) {
  const begin = async (page: Page) => {
    await page.goto(over.path);
    const field = page.getByRole("main").getByRole("textbox", { name: over.field }).first();
    await field.fill("ねこがすき");
    const overlay = over.overlay(page);
    const open = async (words = false) => {
      await over.open(page);
      await atRest(overlay);
      if (words) await overlay.getByRole("textbox", { name: over.words }).fill("べんきょう中");
    };
    const kept = () => expect(field).toHaveValue("ねこがすき");
    return { overlay, open, kept };
  };

  for (const [way, close] of Object.entries(STAYS))
    test(`${way} out of ${what} over unsaved work asks about its own words only`, async ({
      page,
      me: _,
    }) => {
      test.skip(way === "the X" && !over.hasX, "it has no X");
      test.skip(way === "a drag down" && !isPhone(page), "only a phone's sheet is dragged");
      if (way === "a drag down") needs(page, "finger");
      const { overlay, open, kept } = await begin(page);
      await open();
      await close(page, overlay);
      await expect(overlay).toBeHidden();
      await expect(closing(page).or(leaving(page))).toHaveCount(0);
      await kept();
      await expect(page).toHaveURL(new RegExp(`${over.path}$`));
      if (!over.words) return;

      await open(true);
      await close(page, overlay);
      await onlyAsked(page, closing(page));
      await closing(page).getByRole("button", { name: "つづける" }).click();
      await expect(closing(page)).toBeHidden();
      await expect(overlay.getByRole("textbox", { name: over.words })).toHaveValue("べんきょう中");
      await atRest(overlay);
      await close(page, overlay);
      await closing(page).getByRole("button", { name: "消して閉じる" }).click();
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await kept();
      await expect(page).toHaveURL(new RegExp(`${over.path}$`));
    });

  for (const [way, { to, ready }] of Object.entries(LEAVES))
    for (const words of over.words ? [false, true] : [false])
      test(`${way} followed over ${what}${words ? " with words in it" : ""} asks once, for the page it leaves`, async ({
        page,
        request,
        me,
      }) => {
        const press = await ready(page, request, me);
        const { overlay, open } = await begin(page);
        await open(words);

        await press();
        await onlyAsked(page, leaving(page));
        await leaving(page).getByRole("button", { name: "つづける" }).click();
        await expect(leaving(page)).toBeHidden();
        // The answer is to the question, and what lies under it stays. A toast's button is a press beside the panel of
        // a wide screen, which closes at one: nothing is lost with it.
        if (over.words || isPhone(page) || way !== "a toast") await expect(overlay).toBeVisible();
        else {
          await expect(overlay).toBeHidden();
          await open();
        }
        if (words)
          await expect(overlay.getByRole("textbox", { name: over.words })).toHaveValue(
            "べんきょう中",
          );
        await expect(page).toHaveURL(new RegExp(`${over.path}$`));
        await atRest(overlay);

        await press();
        await leaving(page).getByRole("button", { name: "やめる" }).click();
        await expect(page).toHaveURL(to);
        await expect(page.getByRole("dialog")).toHaveCount(0);
      });
}

test("a toast's button over a dialog asks once about words in it, and nothing over an empty one", async ({
  page,
  request,
  me,
}) => {
  const press = await LEAVES["a toast"]!.ready(page, request, me);
  const { path, open, overlay, words } = OVER["a dialog"]!;
  for (const typed of [false, true]) {
    await page.goto(path);
    await open(page);
    await atRest(overlay(page));
    const field = overlay(page).getByRole("textbox", { name: words });
    if (typed) {
      await field.fill("べんきょう中");
      await press();
      await onlyAsked(page, closing(page));
      await closing(page).getByRole("button", { name: "つづける" }).click();
      await expect(field).toHaveValue("べんきょう中");
      await atRest(overlay(page));
    }
    await press();
    if (typed) await closing(page).getByRole("button", { name: "消して閉じる" }).click();
    await expect(page).toHaveURL(LEAVES["a toast"]!.to);
    await expect(page.getByRole("dialog")).toHaveCount(0);
  }
});

test("a link inside a dialog over unsaved work asks once, for the page it leaves", async ({
  page,
  me: _,
}) => {
  await page.goto("/settings/profile");
  await page
    .getByRole("main")
    .getByRole("textbox", { name: "ひとこと" })
    .first()
    .fill("ねこがすき");
  const palette = page.getByRole("dialog", { name: "クイック検索" });
  const follow = async () => {
    await page.keyboard.press("ControlOrMeta+k");
    await atRest(palette);
    await palette.getByRole("link", { name: "さがすページを開く" }).click();
  };
  await follow();
  await onlyAsked(page, leaving(page));
  await leaving(page).getByRole("button", { name: "つづける" }).click();
  // It closes as something in it is pressed.
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page).toHaveURL(/\/settings\/profile$/);
  await follow();
  await leaving(page).getByRole("button", { name: "やめる" }).click();
  await expect(page).toHaveURL(/\/search$/);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});
