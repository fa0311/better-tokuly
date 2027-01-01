import type { APIRequestContext, Locator, Page } from "@playwright/test";
import { createCommunity, createThread, firstChannelId, join, unique } from "./communities";
import { pushes } from "./races";
import {
  type Account,
  atRest,
  createAccount,
  expect,
  rpc,
  signInAs,
  test,
  totalXpOf,
} from "./support";
import { makeShort, makeTestVideo, makeVideo, makeVideoChannel } from "./videos";

// The word for what arrived over a list that is read further down (`docs/develop/ui.md`, `ArrivedPill`).

test.describe.configure({ timeout: 120_000 });

const MANY = 14;
/** Every place that has the word: what it shows, how one more comes, and the word itself. */
interface Place {
  path: string;
  /** The topic it arrives on; none: it is sent to the person. */
  topic?: string;
  rows: (page: Page) => Locator;
  word: string;
  open?: (page: Page) => Promise<void>;
  arrives(text: string): Promise<unknown>;
}

async function comments(request: APIRequestContext, owner: Account, short: boolean) {
  const file = makeTestVideo("arrivals", {
    ...(short ? { width: 180, height: 320 } : { width: 320, height: 180 }),
    seconds: 4,
  });
  const channel = await makeVideoChannel(request, owner, "とどく部屋", "arrive");
  const { id, shortId } = short
    ? await makeShort(request, owner, file, `みじかい ${unique()}`)
    : await makeVideo(request, owner, file, `ながめ ${unique()}`);
  expect(channel.id).toBeTruthy();
  const subject = { type: short ? "SUBJECT_TYPE_SHORT" : "SUBJECT_TYPE_VIDEO", id };
  return {
    path: short ? `/shorts/${shortId}` : `/watch/${shortId}`,
    // `SubjectType` on the wire.
    topic: `subject:${short ? 6 : 5}:${id}`,
    rows: (page: Page) => page.getByTestId("comment-thread").getByTestId("comment"),
    word: "comments-arrived",
    ...(short && {
      open: (page: Page) => page.getByTestId("short-comments").first().click(),
    }),
    arrives: (text: string) =>
      rpc(request, "tokuly.engagement.v1.CommentService/CreateComment", { subject, text }, owner),
  };
}

async function asksToBeFriends(request: APIRequestContext, { userId }: Account, name: string) {
  const sender = await createAccount(request, name);
  await rpc(request, "tokuly.social.v1.FriendService/SendFriendRequest", { userId }, sender);
}

const PLACES: Record<
  string,
  (request: APIRequestContext, me: Account, other: Account) => Promise<Place>
> = {
  "the comments of a page": (request, _me, other) => comments(request, other, false),
  "the comments in a sheet": (request, _me, other) => comments(request, other, true),
  "the replies of a thread": async (request, me, other) => {
    const community = await createCommunity(request, me);
    await join(request, community, me, other);
    const channelId = await firstChannelId(request, community, me);
    const thread = await createThread(request, channelId, me, `とどくスレッド ${unique()}`);
    return {
      path: `/g/${community.handle}/t/${thread.shortId || thread.id}`,
      topic: `community:${community.id}`,
      rows: (page) => page.getByTestId("community-reply"),
      word: "replies-arrived",
      open: (page) => page.getByRole("button", { name: "古い順" }).click(),
      arrives: (body) =>
        rpc(
          request,
          "tokuly.community.v1.CommunityBoardService/CreateReply",
          { threadId: thread.id, body },
          other,
        ),
    };
  },
  "the notices": async (request, me) => ({
    path: "/notifications",
    rows: (page) => page.getByRole("listitem").filter({ hasText: "ともだちリクエスト" }),
    word: "inbox-arrived",
    arrives: (name) => asksToBeFriends(request, me, name),
  }),
};

for (const [where, make] of Object.entries(PLACES))
  test(`the word for what arrived stays in view further down ${where}, and leads to it`, async ({
    page,
    me,
    request,
  }, info) => {
    const other = await createAccount(request, "other");
    const place = await make(request, me, other);
    for (let i = 0; i < MANY; i++) await place.arrives(`before${i}`);
    await signInAs(page, me);
    const followed = await pushes(page, place.topic);
    await page.goto(place.path);
    await place.open?.(page);
    const rows = place.rows(page);
    await expect(rows).toHaveCount(MANY);
    await expect.poll(followed, { timeout: 20_000 }).toBeGreaterThan(0);
    const last = rows.last();
    await last.evaluate((element) => element.scrollIntoView({ block: "center" }));
    const before = await last.boundingBox();

    await place.arrives("justnow");
    const word = page.getByTestId(place.word);
    await expect(word).toBeInViewport({ ratio: 1 });
    expect(await last.boundingBox()).toEqual(before);

    // A toast that comes meanwhile lies off it: a wide screen has both at the top of the page.
    if (place.path !== "/notifications") {
      await asksToBeFriends(request, me, "tomo");
      const toast = page.locator("[data-sonner-toast]").filter({ hasText: "tomo" });
      await expect(toast).toBeInViewport({ ratio: 1 });
      await atRest(toast);
      await page.screenshot({ path: info.outputPath("toast.png") });
      const [said, came] = [(await word.boundingBox())!, (await toast.boundingBox())!];
      expect(came.y >= said.y + said.height || came.y + came.height <= said.y).toBe(true);
    }

    // Pressed where it stands: nothing lies over it.
    await word.click();
    await expect(word).toHaveCount(0);
    const news = rows.filter({ hasText: "justnow" });
    await expect(news).toBeInViewport({ ratio: 1 });
    // Not under a bar that sticks to the top either.
    await news.click({ trial: true, position: { x: 60, y: 4 } });
  });

test("a toast that was up before the sheet stays where it is, and the next one lies off the word", async ({
  page,
  me,
  request,
}, info) => {
  test.skip(info.project.name !== "desktop", "a phone's toasts stand at the bottom");
  const other = await createAccount(request, "other");
  const place = await comments(request, other, true);
  for (let i = 0; i < MANY; i++) await place.arrives(`before${i}`);
  // The XP of signing up is in first: its toast would stand in front of the others, if the page heard of it at all.
  await expect.poll(() => totalXpOf(request, me), { timeout: 30_000 }).toBe(10);
  await signInAs(page, me);
  const connected = await pushes(page);
  const followed = await pushes(page, place.topic);
  // Toasts wait with their time for a page nobody sees (sonner asks `hidden`): each is there to the end.
  await page.addInitScript(() => Object.defineProperty(document, "hidden", { get: () => true }));
  await page.goto(place.path);
  await expect.poll(connected, { timeout: 20_000 }).toBeGreaterThan(0);
  const toast = (name: string) =>
    page.locator('[data-sonner-toast][data-removed="false"]').filter({ hasText: name });
  await asksToBeFriends(request, me, "saki");
  await expect(toast("saki")).toBeInViewport({ ratio: 1 });
  await atRest(toast("saki"));
  const stands = (await toast("saki").boundingBox())!;
  await place.open?.(page);
  const rows = place.rows(page);
  await expect(rows).toHaveCount(MANY);
  await expect.poll(followed, { timeout: 20_000 }).toBeGreaterThan(0);
  await rows.last().evaluate((element) => element.scrollIntoView({ block: "center" }));
  await place.arrives("justnow");
  const word = page.getByTestId(place.word);
  await expect(word).toBeInViewport({ ratio: 1 });

  await asksToBeFriends(request, me, "tomo");
  await expect(toast("tomo")).toBeInViewport({ ratio: 1 });
  await atRest(toast("tomo"));
  await page.screenshot({ path: info.outputPath("both.png") });
  const [said, came] = [(await word.boundingBox())!, (await toast("tomo").boundingBox())!];
  expect(await toast("saki").boundingBox()).toEqual(stands);
  expect(came.y).toBeGreaterThanOrEqual(said.y + said.height);
  expect(came.y).toBeGreaterThanOrEqual(stands.y + stands.height);
});
