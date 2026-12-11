import type { APIRequestContext } from "@playwright/test";
import { discPicture, uploadPicture } from "./pictures";
import { type Account, createAccount, expect, rpc, test } from "./support";

// A link to a page of this server, pasted into another product, shows a card: the thing's own
// when everyone may see it, the site's for anything else (`src/lib/page-card.ts`).

const NOTES = "tokuly.notes.v1.NoteService";
const COMMUNITY = "tokuly.community.v1.CommunityService";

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

/** The `<meta>` tags of a page as a crawler gets it: no session, no script run. */
async function tagsOf(request: APIRequestContext, path: string): Promise<Record<string, string>> {
  const response = await request.get(path, { headers: { cookie: "" } });
  expect(response.status()).toBe(200);
  const html = await response.text();
  const tags: Record<string, string> = {};
  for (const [, , key, content] of html.matchAll(
    /<meta[^>]*?(property|name)="([^"]+)"[^>]*?content="([^"]*)"/g,
  ))
    if (key) tags[key] = (content ?? "").replaceAll("&amp;", "&");
  return tags;
}

const SITE_TITLE = /^Tokuly — /;

function expectSiteCard(tags: Record<string, string>) {
  expect(tags["og:title"]).toMatch(SITE_TITLE);
  expect(tags["og:image"]).toMatch(/\/screenshots\/wide-map\.png$/);
  expect(tags["og:type"]).toBe("website");
  expect(tags.robots).toBe("noindex");
}

test("a public note, profile and community show their own card; what is not public shows the site's", async ({
  playwright,
  request,
  baseURL,
}) => {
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
  // Only the address and the response's own nonce differ.
  const same = (tags: Record<string, string>) => ({ ...tags, "og:url": "", "csp-nonce": "" });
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
  expect(front["og:image:width"]).toBe("1200");
  expect(front["og:image:height"]).toBe("630");
  const picture = await crawler.get(front["og:image"] ?? "");
  expect(picture.status()).toBe(200);
  expect(picture.headers()["content-type"]).toBe("image/jpeg");
  // A JPEG's first frame header (SOF0) holds its height and width.
  const jpeg = await picture.body();
  const frame = jpeg.indexOf(Buffer.from([0xff, 0xc0]));
  expect([jpeg.readUInt16BE(frame + 7), jpeg.readUInt16BE(frame + 5)]).toEqual([1200, 630]);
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
  expect(login["og:title"]).toMatch(SITE_TITLE);
  expect(login.robots).toBeUndefined();
  await crawler.dispose();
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
