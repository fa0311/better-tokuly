import path from "node:path";
import type { APIRequestContext } from "@playwright/test";
import { expectOwnCard, expectPicture, expectSiteCard, tagsOf } from "./page-tags";
import { discPicture, uploadPicture } from "./pictures";
import { type Account, createAccount, expect, needsOwnOrigin, rpc, test } from "./support";
import { makeShort, makeVideo, makeVideoChannel } from "./videos";

// A link to a page of this server, pasted into another product, shows a card: the thing's own
// when everyone may see it, the site's for anything else (`src/lib/page-card.ts`).

const NOTES = "tokuly.notes.v1.NoteService";
const COMMUNITY = "tokuly.community.v1.CommunityService";
const VIDEOS = "tokuly.video.v1.VideoService";
const PLAYLISTS = "tokuly.video.v1.PlaylistService";
const CLIPS = "tokuly.live.v1.ClipService";
const STREAMS = "tokuly.live.v1.LiveStreamService";
const PLACES = "tokuly.geo.v1.PlaceService";

/** Three seconds of video. */
const FILM = path.join(import.meta.dirname, "fixtures", "remote-clip.mp4");

const tag = () => `${Date.now().toString(36).slice(-5)}${Math.random().toString(36).slice(2, 6)}`;

async function post(
  request: APIRequestContext,
  as: Account,
  text: string,
  visibility: string,
): Promise<string> {
  const rules = await rpc<{ version: number }>(request, `${NOTES}/GetNoteRules`, {}, as);
  await rpc(request, `${NOTES}/AgreeToNoteRules`, { version: rules.version }, as);
  const { note } = await rpc<{ note: { id: string } }>(
    request,
    `${NOTES}/CreateNote`,
    { text, visibility },
    as,
  );
  return note.id;
}

async function community(
  request: APIRequestContext,
  as: Account,
  visibility: string,
  iconAssetId = "",
) {
  const handle = `e2e_${tag()}`;
  const name = `カード部 ${tag()}`;
  await rpc(
    request,
    `${COMMUNITY}/CreateCommunity`,
    {
      name,
      handle,
      description: "ブラウザテスト用のコミュニティ",
      category: "COMMUNITY_CATEGORY_CLUB",
      visibility: `COMMUNITY_VISIBILITY_${visibility}`,
      joinQuestions: [],
      iconAssetId,
    },
    as,
  );
  return { handle, name };
}

/** An address where nothing is, for a page of `kind`. */
const nowhere = (kind: string) => `/${kind}/00000000-0000-7000-8000-000000000000`;

/** Every tag but the address and the response's own nonce. */
const same = (tags: Record<string, string>) => ({ ...tags, "og:url": "", "csp-nonce": "" });

/** The page at `path` reads like one where nothing is, to a crawler and to `/oembed`. */
async function expectHidden(request: APIRequestContext, path: string) {
  const tags = await tagsOf(request, path);
  expectSiteCard(tags);
  const missing = await tagsOf(request, nowhere(path.split("/")[1] ?? ""));
  expect(same(tags)).toEqual(same(missing));
  const asked = encodeURIComponent(tags["og:url"] ?? "");
  expect((await request.get(`/oembed?url=${asked}`)).status()).toBe(404);
}

test("a public note, profile and community show their own card; what is not public shows the site's", async ({
  playwright,
  request,
  baseURL,
}) => {
  await needsOwnOrigin(request);
  const author = await createAccount(request, "author");
  // A crawler: no session, and the language every card is first read in.
  const crawler = await playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: { "accept-language": "ja" },
  });

  const text = `e2e カードになるノート ${tag()}`;
  const open = await post(request, author, text, "VISIBILITY_PUBLIC");
  const closed = await post(request, author, `e2e ひみつ ${tag()}`, "VISIBILITY_FRIENDS");

  const note = await tagsOf(crawler, `/notes/${open}`);
  expect(note["og:title"]).toContain(text.slice(0, 20));
  expect(note["og:title"]).toMatch(/ · Tokuly$/);
  expect(note["og:description"]).toContain(`@${author.handle}`);
  expect(note["og:url"]).toMatch(new RegExp(`/notes/${open}$`));
  expect(note["og:type"]).toBe("article");
  expect(note["og:site_name"]).toBe("Tokuly");
  expect(note["og:image"]).toMatch(/^https?:\/\//);
  expect(note["twitter:card"]).toBeTruthy();
  expect(note.robots).toBeUndefined();

  // The same card as oEmbed, for products that ask for it; not for what is not public.
  const oembed = await crawler.get(`/oembed?url=${encodeURIComponent(note["og:url"] ?? "")}`);
  expect(oembed.status()).toBe(200);
  expect(await oembed.json()).toMatchObject({
    version: "1.0",
    type: "link",
    author_name: `@${author.handle}`,
    provider_name: "Tokuly",
  });
  const closedUrl = (note["og:url"] ?? "").replace(open, closed);
  expect((await crawler.get(`/oembed?url=${encodeURIComponent(closedUrl)}`)).status()).toBe(404);

  // Friends only, and a note that never was: the same card, the site's.
  const hidden = await tagsOf(crawler, `/notes/${closed}`);
  expectSiteCard(hidden);
  expect(JSON.stringify(hidden)).not.toContain("ひみつ");
  const missing = await tagsOf(crawler, "/notes/00000000-0000-7000-8000-000000000000");
  expectSiteCard(missing);
  expect(same(missing)).toEqual(same(hidden));

  const profile = await tagsOf(crawler, `/u/${author.handle}`);
  expect(profile["og:type"]).toBe("profile");
  expect(profile["og:description"]).toContain(`@${author.handle}`);

  // A thing with a picture: the card's picture is it, filling 1200 × 630 as a JPEG.
  const icon = await uploadPicture(
    request,
    author,
    discPicture("icon.png"),
    "ASSET_PURPOSE_COMMUNITY_ICON",
  );
  const club = await community(request, author, "PUBLIC", icon);
  const front = await tagsOf(crawler, `/g/${club.handle}`);
  expect(front["og:title"]).toContain(club.name);
  expect(front["twitter:card"]).toBe("summary_large_image");
  await expectPicture(crawler, front);
  // Only this server's public media: any other address is not a picture.
  const elsewhere = Buffer.from("https://example.com/a.png").toString("base64url");
  expect((await crawler.get(`/api/media/card-image/${elsewhere}`)).status()).toBe(404);
  const secret = await community(request, author, "HIDDEN");
  expectSiteCard(await tagsOf(crawler, `/g/${secret.handle}`));

  // A plan is for the people invited; an invitation has a card of its own, the same for any code.
  expectSiteCard(await tagsOf(crawler, "/plans/00000000-0000-7000-8000-000000000000"));
  const invite = await tagsOf(crawler, "/invite/abcdef");
  expect(invite["og:title"]).toBe("Tokulyへの招待がとどいたよ！");

  // Pages that name nothing keep the site's card and stay in search.
  const login = await tagsOf(crawler, "/login");
  expect(login["og:title"]).toMatch(/^Tokuly — /);
  expect(login.robots).toBeUndefined();
  await crawler.dispose();
});

/** Cuts a clip out of a video and waits until it is made. */
async function makeClip(request: APIRequestContext, as: Account, videoId: string, title: string) {
  const { clip } = await rpc<{ clip: { id: string; shortId: string } }>(
    request,
    `${CLIPS}/CreateClip`,
    { videoId, title, startSeconds: 0.5, durationSeconds: 2 },
    as,
  );
  await expect(async () => {
    const now = await rpc<{ clip: { status: string } }>(
      request,
      `${CLIPS}/GetClip`,
      { clipId: clip.id },
      as,
    );
    expect(now.clip.status).toBe("CLIP_STATUS_READY");
  }).toPass({ timeout: 90_000 });
  return clip;
}

/** A playlist of `videoIds`, in that order. */
async function makePlaylist(
  request: APIRequestContext,
  as: Account,
  title: string,
  visibility: string,
  videoIds: string[],
) {
  const { playlist } = await rpc<{ playlist: { id: string; shortId: string } }>(
    request,
    `${PLAYLISTS}/CreatePlaylist`,
    { title, visibility },
    as,
  );
  for (const videoId of videoIds)
    await rpc(request, `${PLAYLISTS}/AddPlaylistItem`, { playlistId: playlist.id, videoId }, as);
  return playlist;
}

test("a public video, a clip of it and a playlist show their own card; closed ones the site's", async ({
  request,
}) => {
  test.setTimeout(240_000);
  await needsOwnOrigin(request);
  const owner = await createAccount(request, "filmer");
  await makeVideoChannel(request, owner, `カードのチャンネル ${tag()}`);
  const [title, secret] = [`e2e カードになる動画 ${tag()}`, `e2e ひみつ ${tag()}`];
  const [open, closed] = await Promise.all([
    makeVideo(request, owner, FILM, title),
    makeVideo(request, owner, FILM, secret),
  ]);
  const [clip, closedClip] = await Promise.all([
    makeClip(request, owner, open.id, `${title} の一部`),
    makeClip(request, owner, closed.id, `${secret} の一部`),
  ]);
  // Closed after the clip was cut: the clip reaches whom its video reaches.
  await rpc(
    request,
    `${VIDEOS}/UpdateVideo`,
    { videoId: closed.id, visibility: "VISIBILITY_PRIVATE" },
    owner,
  );

  const video = await tagsOf(request, `/watch/${open.shortId}`);
  expectOwnCard(video, {
    path: `/watch/${open.shortId}`,
    title,
    description: "動画",
    type: "video.other",
  });
  await expectPicture(request, video);
  await expectHidden(request, `/watch/${closed.shortId}`);

  const part = await tagsOf(request, `/clip/${clip.shortId}`);
  expectOwnCard(part, {
    path: `/clip/${clip.shortId}`,
    title: `${title} の一部`,
    description: "クリップ",
    type: "video.other",
  });
  await expectPicture(request, part);
  await expectHidden(request, `/clip/${closedClip.shortId}`);

  // A playlist shows the first video in it that everyone may watch, never the closed one before it.
  const name = `e2e カードになるリスト ${tag()}`;
  const list = await makePlaylist(request, owner, name, "VISIBILITY_PUBLIC", [closed.id, open.id]);
  const listed = await tagsOf(request, `/playlist/${list.shortId}`);
  expectOwnCard(listed, {
    path: `/playlist/${list.shortId}`,
    title: name,
    description: "プレイリスト",
    type: "website",
  });
  await expectPicture(request, listed);
  expect(listed["og:image"]).toBe(video["og:image"]);
  // With nothing in it for everyone it has the site's picture under its own name.
  const bare = await makePlaylist(request, owner, name, "VISIBILITY_PUBLIC", [closed.id]);
  const unpictured = await tagsOf(request, `/playlist/${bare.shortId}`);
  expect(unpictured["og:title"]).toBe(`${name} · Tokuly`);
  expect(unpictured["og:image"]).toMatch(/\/screenshots\/wide-map\.png$/);
  const own = await makePlaylist(request, owner, secret, "VISIBILITY_PRIVATE", [open.id]);
  await expectHidden(request, `/playlist/${own.shortId}`);
});

test("a public short shows its own card, one for friends the site's", async ({ request }) => {
  test.setTimeout(240_000);
  await needsOwnOrigin(request);
  const owner = await createAccount(request, "shorter");
  await makeVideoChannel(request, owner, `ショートのチャンネル ${tag()}`);
  const caption = `e2e カードになるショート ${tag()}`;
  const [open, closed] = await Promise.all([
    makeShort(request, owner, FILM, caption),
    makeShort(request, owner, FILM, `e2e ひみつ ${tag()}`, { visibility: "VISIBILITY_FRIENDS" }),
  ]);
  const tags = await tagsOf(request, `/shorts/${open.shortId}`);
  expectOwnCard(tags, {
    path: `/shorts/${open.shortId}`,
    title: caption,
    description: "ショート",
    type: "video.other",
  });
  await expectPicture(request, tags);
  await expectHidden(request, `/shorts/${closed.shortId}`);
});

test("an announced public stream shows its own card, one for friends the site's", async ({
  request,
}) => {
  await needsOwnOrigin(request);
  // On air it is looked at where one goes on air: `live.spec.ts`.
  const owner = await createAccount(request, "streamer");
  await makeVideoChannel(request, owner, `配信のチャンネル ${tag()}`);
  const announce = async (title: string, visibility: string) => {
    const thumbnailAssetId = await uploadPicture(
      request,
      owner,
      discPicture("live.png"),
      "ASSET_PURPOSE_THUMBNAIL",
    );
    const scheduledAt = new Date(Date.now() + 3_600_000).toISOString();
    const { stream } = await rpc<{ stream: { summary: { shortId: string } } }>(
      request,
      `${STREAMS}/CreateStream`,
      { title, visibility, thumbnailAssetId, scheduledAt },
      owner,
    );
    return `/live/${stream.summary.shortId}`;
  };
  const title = `e2e カードになる配信 ${tag()}`;
  const open = await announce(title, "VISIBILITY_PUBLIC");
  const tags = await tagsOf(request, open);
  expectOwnCard(tags, { path: open, title, description: "ライブ", type: "video.other" });
  await expectPicture(request, tags);
  await expectHidden(request, await announce(`e2e ひみつ ${tag()}`, "VISIBILITY_FRIENDS"));
});

test("a public place shows its own card, one for friends the site's", async ({ request }) => {
  await needsOwnOrigin(request);
  const owner = await createAccount(request, "placer");
  const make = async (name: string, visibility: string) => {
    const photoAssetId = await uploadPicture(
      request,
      owner,
      discPicture("place.png"),
      "ASSET_PURPOSE_PLACE_PHOTO",
    );
    const { place } = await rpc<{ place: { id: string } }>(
      request,
      `${PLACES}/CreatePlace`,
      {
        name,
        emoji: "🍙",
        label: "PLACE_LABEL_CUSTOM",
        center: { lat: 35.6595, lng: 139.7005 },
        radiusMeters: 80,
        visibility,
        photoAssetId,
      },
      owner,
    );
    return `/places/${place.id}`;
  };
  const name = `e2e カードになるスポット ${tag()}`;
  const open = await make(name, "VISIBILITY_PUBLIC");
  const tags = await tagsOf(request, open);
  expectOwnCard(tags, { path: open, title: name, description: "スポット", type: "website" });
  await expectPicture(request, tags);
  // Where it is stays on the page: the card has no coordinates.
  expect(JSON.stringify(tags)).not.toContain("35.6");
  await expectHidden(request, await make(`e2e ひみつ ${tag()}`, "VISIBILITY_FRIENDS"));
});

test("the cards of a public note and video follow their account's settings: not to be found hides the profile, locked hides all", async ({
  request,
}) => {
  test.setTimeout(240_000);
  await needsOwnOrigin(request);
  /** An account with a public note and a public video, made before `set` changes its settings. */
  const withThings = async (name: string, set: (account: Account) => Promise<unknown>) => {
    const account = await createAccount(request, name);
    await makeVideoChannel(request, account, `${name}のチャンネル`);
    const [words, title] = [`e2e ${name}のノート ${tag()}`, `e2e ${name}の動画 ${tag()}`];
    const noteId = await post(request, account, words, "VISIBILITY_PUBLIC");
    const video = await makeVideo(request, account, FILM, title);
    await set(account);
    return { account, words, title, note: `/notes/${noteId}`, video: `/watch/${video.shortId}` };
  };
  const [unlisted, locked] = await Promise.all([
    withThings("unfindable", (account) =>
      rpc(
        request,
        "tokuly.identity.v1.AccountService/UpdateSettings",
        { privacyChange: { discoverableTo: "AUDIENCE_NOBODY" } },
        account,
      ),
    ),
    withThings("locked", (account) =>
      rpc(
        request,
        "tokuly.social.v1.FollowService/UpdateFollowSettings",
        { settings: { locked: true } },
        account,
      ),
    ),
  ]);

  // Who finds the account is one setting, who sees a post another: what was posted for everyone has
  // its card, a note with the byline it carries, a video without its owner. The profile has none.
  expectOwnCard(await tagsOf(request, unlisted.note), {
    path: unlisted.note,
    title: unlisted.words,
    description: `ノート · @${unlisted.account.handle}`,
    type: "article",
  });
  const video = await tagsOf(request, unlisted.video);
  expectOwnCard(video, {
    path: unlisted.video,
    title: unlisted.title,
    description: "動画",
    type: "video.other",
  });
  await expectPicture(request, video);
  expect(JSON.stringify(video)).not.toContain(unlisted.account.handle);
  await expectHidden(request, `/u/${unlisted.account.handle}`);

  // What a locked account posts for everyone is for its followers and friends.
  await expectHidden(request, locked.note);
  await expectHidden(request, locked.video);
});

test("robots.txt opens the pages a visitor without an account can read, and nothing else", async ({
  request,
}) => {
  const response = await request.get("/robots.txt");
  expect(response.status()).toBe(200);
  const body = await response.text();
  expect(body).toContain("User-agent: *");
  expect(body).toContain("Allow: /watch/");
  expect(body).toContain("Disallow: /");
  expect(body).not.toContain("Allow: /chat");
});

test("a visitor without an account sees what a public link is above the sign-in form, and nothing of a closed one (#1593)", async ({
  browser,
  request,
}) => {
  await needsOwnOrigin(request);
  const author = await createAccount(request, "Author");
  const text = `e2e ひらく前に見える ${tag()}`;
  const open = await post(request, author, text, "VISIBILITY_PUBLIC");
  const closed = await post(request, author, `e2e ひみつ ${tag()}`, "VISIBILITY_FRIENDS");

  const context = await browser.newContext();
  const visitor = await context.newPage();
  // Where the server shows public pages to guests (an open server does, #1798) the visitor reads
  // the note itself and takes the way in from there; elsewhere the page leaves for the sign-in
  // form by itself. Either way the form says what they came for.
  const signIn = visitor.getByRole("button", { name: "ログイン", exact: true });
  const toSignIn = async (noteId: string) => {
    await visitor.goto(`/notes/${noteId}`);
    const wayIn = visitor.getByTestId("guest-sign-in");
    await expect(wayIn.or(signIn)).toBeVisible({ timeout: 30_000 });
    if (await wayIn.isVisible()) await wayIn.click();
    await expect(visitor).toHaveURL(/\/login\?redirect=/);
    await expect(signIn).toBeVisible();
  };

  await toSignIn(open);
  const shared = visitor.getByTestId("shared-thing");
  await expect(shared).toContainText(text.slice(0, 20));
  await expect(shared).toContainText(`@${author.handle}`);
  if (process.env.WALK_OUT)
    await visitor.screenshot({ path: `${process.env.WALK_OUT}/g_login.png` });
  // The way to an account keeps the card, and the way back to the note.
  await visitor.getByRole("link", { name: "新しくはじめる" }).click();
  await expect(visitor).toHaveURL(/\/signup\?redirect=/);
  await expect(visitor.getByTestId("shared-thing")).toContainText(text.slice(0, 20));

  // The closed one: its card was asked for and refused before the form is judged empty.
  const card = visitor.waitForResponse((response) => response.url().includes("/oembed?"));
  await toSignIn(closed);
  expect((await card).status()).toBe(404);
  await expect(visitor.getByTestId("shared-thing")).toHaveCount(0);
  await expect(visitor.getByText("e2e ひみつ")).toHaveCount(0);
  await context.close();
});
