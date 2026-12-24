import { ja } from "@tokuly/i18n";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  askedPage,
  isInvite,
  namesAThing,
  oembedOf,
  pageCard,
  pageCardLinks,
  pageCardMeta,
  publicCard,
  thingOf,
} from "./page-card";

const site = {
  origin: "https://tokuly.test",
  title: "Tokuly — ともだちと",
  description: "ひとつになったアプリ",
  name: "Tokuly",
};

describe("pageCard", () => {
  it("is the thing's card when the API named one a guest may see", () => {
    const card = pageCard("/watch/v1", site, {
      kind: "video",
      kindLabel: "動画",
      title: "文化祭ダイジェスト",
      imageUrl: "/media/thumb/v1.jpg",
      handle: "mio",
    });
    expect(card).toMatchObject({
      title: "文化祭ダイジェスト · Tokuly",
      description: "動画 · @mio",
      // The stored thumbnail, cropped to 1200 × 630 by the API (base64url of its address).
      image:
        "https://tokuly.test/api/media/card-image/aHR0cHM6Ly90b2t1bHkudGVzdC9tZWRpYS90aHVtYi92MS5qcGc",
      url: "https://tokuly.test/watch/v1",
      type: "video.other",
      large: true,
      noindex: false,
      own: true,
    });
    expect(oembedOf(card, "Tokuly", "mio")).toMatchObject({
      type: "link",
      author_name: "@mio",
      thumbnail_url: card.image,
    });
    expect(pageCardLinks(card)[0]?.href).toBe(
      "https://tokuly.test/oembed?url=https%3A%2F%2Ftokuly.test%2Fwatch%2Fv1",
    );
    const meta = pageCardMeta(card, site.name);
    expect(meta).toContainEqual({ name: "twitter:card", content: "summary_large_image" });
    expect(meta).toContainEqual({ property: "og:site_name", content: "Tokuly" });
  });

  it("is the site's card, kept out of search, for anything else", () => {
    const card = pageCard("/notes/n1", site);
    expect(card).toMatchObject({
      title: site.title,
      description: site.description,
      image: "https://tokuly.test/screenshots/wide-map.png",
      url: "https://tokuly.test/notes/n1",
      noindex: true,
    });
    expect(pageCard("/login", site).noindex).toBe(false);
    expect(oembedOf(card, "Tokuly")).toBeUndefined();
    expect(pageCardLinks(card)).toEqual([]);
    // Nothing playable, and no player card, for a thing a guest may not see.
    const meta = pageCardMeta(pageCard("/watch/secret", site), site.name);
    expect(
      meta.some((tag) => "property" in tag && (tag.property ?? "").startsWith("og:video")),
    ).toBe(false);
    expect(meta).toContainEqual({ name: "twitter:card", content: "summary_large_image" });
  });

  it("is the site's card, kept out of search, for a profile the API does not show a guest", () => {
    // What the API answers for a minor, for an account strangers may not find, for a banned
    // one and for a handle nobody has: the same unavailable target.
    const hidden = thingOf({
      targets: [{ subject: { subject: { type: "SUBJECT_TYPE_USER" }, available: false } }],
    });
    expect(hidden).toBeUndefined();
    for (const path of ["/u/mio", "/@mio"]) {
      const card = pageCard(path, site, hidden && { ...hidden, kindLabel: "プロフィール" });
      expect(card).toMatchObject({ title: site.title, description: site.description });
      expect(card.noindex, path).toBe(true);
      expect(card.own).toBe(false);
      expect(`${card.title} ${card.description} ${card.image}`).not.toContain("mio");
    }
  });

  it("plays a public video in place: og:video MP4 for Discord, a player frame for X", () => {
    const card = pageCard("/watch/v1", site, {
      kind: "video",
      kindLabel: "動画",
      title: "文化祭ダイジェスト",
      imageUrl: "/media/thumb/v1.jpg",
      handle: "mio",
      video: {
        embedPath: "/embed/watch/v1",
        mp4Url: "https://tokuly.test/media/v1/clip.mp4",
        width: 1920,
        height: 1080,
        durationSeconds: 42.4,
      },
    });
    const meta = pageCardMeta(card, site.name);
    expect(meta).toContainEqual({ property: "og:type", content: "video.other" });
    expect(meta).toContainEqual({
      property: "og:video",
      content: "https://tokuly.test/media/v1/clip.mp4",
    });
    expect(meta).toContainEqual({
      property: "og:video:secure_url",
      content: "https://tokuly.test/media/v1/clip.mp4",
    });
    expect(meta).toContainEqual({ property: "og:video:type", content: "video/mp4" });
    expect(meta).toContainEqual({ property: "og:video:width", content: "1920" });
    expect(meta).toContainEqual({ property: "video:duration", content: "42" });
    expect(meta).toContainEqual({ name: "twitter:card", content: "player" });
    expect(meta).toContainEqual({
      name: "twitter:player",
      content: "https://tokuly.test/embed/watch/v1",
    });
    expect(oembedOf(card, "Tokuly")).toMatchObject({
      type: "video",
      width: 640,
      height: 360,
      html: expect.stringContaining('src="https://tokuly.test/embed/watch/v1"'),
    });
  });

  it("frames the embed page where a public video has no MP4 (longer than a clip)", () => {
    const card = pageCard("/watch/v2", site, {
      kind: "video",
      kindLabel: "動画",
      title: "長い動画",
      imageUrl: "/media/thumb/v2.jpg",
      video: {
        embedPath: "/embed/watch/v2",
        width: 1280,
        height: 720,
        durationSeconds: 3600,
      },
    });
    const meta = pageCardMeta(card, site.name);
    expect(meta).toContainEqual({
      property: "og:video",
      content: "https://tokuly.test/embed/watch/v2",
    });
    expect(meta).toContainEqual({ property: "og:video:type", content: "text/html" });
    expect(JSON.stringify(meta)).not.toContain(".m3u8");
  });

  it("frames a public short in its own embed page", () => {
    const card = pageCard("/shorts/s1", site, {
      kind: "short",
      kindLabel: "ショート",
      title: "ダンス",
      imageUrl: "/media/thumb/s1.jpg",
      video: {
        embedPath: "/embed/shorts/s1",
        mp4Url: "/media/s1/clip.mp4",
        width: 1080,
        height: 1920,
        durationSeconds: 15,
      },
    });
    const meta = pageCardMeta(card, site.name);
    expect(meta).toContainEqual({
      property: "og:video",
      content: "https://tokuly.test/media/s1/clip.mp4",
    });
    expect(meta).toContainEqual({
      name: "twitter:player",
      content: "https://tokuly.test/embed/shorts/s1",
    });
    expect(meta).toContainEqual({ name: "twitter:player:height", content: "1920" });
  });

  it("frames a public stream, which has no file and no length", () => {
    const card = pageCard("/live/l1", site, {
      kind: "live",
      kindLabel: "ライブ配信",
      title: "放課後ライブ",
      imageUrl: "/media/thumb/l1.jpg",
      video: { embedPath: "/embed/live/l1", width: 1280, height: 720, durationSeconds: 0 },
    });
    const meta = pageCardMeta(card, site.name);
    expect(meta).toContainEqual({
      property: "og:video",
      content: "https://tokuly.test/embed/live/l1",
    });
    expect(meta).toContainEqual({ name: "twitter:card", content: "player" });
    expect(meta.some((tag) => "property" in tag && tag.property === "video:duration")).toBe(false);
  });

  it("gives an invitation its own title", () => {
    expect(pageCard("/invite/abc", site, undefined, "招待がとどいたよ！").title).toBe(
      "招待がとどいたよ！",
    );
  });
});

describe("which pages are asked about", () => {
  it("asks only about paths that can name a thing", () => {
    expect(namesAThing("/watch/abc")).toBe(true);
    expect(namesAThing("/u/mio")).toBe(true);
    expect(namesAThing("/g/neko/t/x")).toBe(true);
    expect(namesAThing("/@mio")).toBe(true);
    expect(namesAThing("/settings")).toBe(false);
    expect(namesAThing("/notes")).toBe(false);
    for (const path of ["/join/abc", "/join/group/abc", "/invite/abc"]) {
      expect(isInvite(path)).toBe(true);
      const card = pageCard(path, site, undefined, "招待");
      // Nothing of the group in the tags, no oEmbed, and no way in through a search.
      expect(card).toMatchObject({ title: "招待", own: false, noindex: true });
      expect(oembedOf(card, "Tokuly")).toBeUndefined();
    }
  });
});

describe("thingOf", () => {
  it("reads a thing the caller may see", () => {
    expect(
      thingOf({
        targets: [
          {
            subject: {
              subject: { type: "SUBJECT_TYPE_NOTE", id: "n1" },
              available: true,
              title: "あした",
            },
            owner: { handle: "mio" },
          },
        ],
      }),
    ).toEqual({ kind: "note", title: "あした", imageUrl: "", handle: "mio" });
  });

  it("is nothing for what is hidden, plain or malformed", () => {
    expect(thingOf({ targets: [{ subject: { subject: { type: "SUBJECT_TYPE_NOTE" } } }] })).toBe(
      undefined,
    );
    expect(thingOf({ targets: [{}] })).toBe(undefined);
    expect(thingOf(null)).toBe(undefined);
  });
});

/**
 * One link per kind of thing with a public page, as `ResolveLinks` answers a visitor without an
 * account, and the card it becomes. `image`: the answer carries a picture of the thing.
 */
const KINDS_OF_THING = [
  { path: "/u/mio", type: "SUBJECT_TYPE_USER", kind: "user", og: "profile", image: true },
  { path: "/c/mio", type: "SUBJECT_TYPE_CHANNEL", kind: "channel", og: "profile", image: true },
  { path: "/notes/n1", type: "SUBJECT_TYPE_NOTE", kind: "note", og: "article", image: false },
  { path: "/watch/v1", type: "SUBJECT_TYPE_VIDEO", kind: "video", og: "video.other", image: true },
  { path: "/shorts/s1", type: "SUBJECT_TYPE_SHORT", kind: "short", og: "video.other", image: true },
  {
    path: "/live/l1",
    type: "SUBJECT_TYPE_LIVE_STREAM",
    kind: "live",
    og: "video.other",
    image: true,
  },
  { path: "/clip/c1", type: "SUBJECT_TYPE_CLIP", kind: "clip", og: "video.other", image: true },
  {
    path: "/playlist/p1",
    type: "SUBJECT_TYPE_PLAYLIST",
    kind: "playlist",
    og: "website",
    image: true,
  },
  { path: "/places/p1", type: "SUBJECT_TYPE_PLACE", kind: "place", og: "website", image: false },
  {
    path: "/news/a1",
    type: "SUBJECT_TYPE_NEWS_ARTICLE",
    kind: "news",
    og: "article",
    image: true,
  },
  {
    path: "/stamps/k1",
    type: "SUBJECT_TYPE_STAMP_PACK",
    kind: "stampPack",
    og: "website",
    image: true,
  },
  {
    path: "/g/bukatsu",
    type: "SUBJECT_TYPE_COMMUNITY",
    kind: "community",
    og: "website",
    image: true,
  },
] as const;

describe("every kind of thing with a public page", () => {
  it.each(KINDS_OF_THING)("$path is the card of a $kind", ({ path, type, kind, og, image }) => {
    expect(namesAThing(path)).toBe(true);
    const thing = thingOf({
      targets: [
        {
          subject: {
            subject: { type, id: "x1" },
            available: true,
            title: "なまえ",
            ...(image ? { imageUrl: "/media/x1.webp" } : {}),
          },
          owner: { handle: "mio" },
        },
      ],
    });
    expect(thing).toEqual({
      kind,
      title: "なまえ",
      imageUrl: image ? "/media/x1.webp" : "",
      handle: "mio",
    });
    // The words the card says the kind with: the shared strings have them for each.
    const kindLabel = ja.engagement.subjects[kind];
    expect(kindLabel).toBeTruthy();
    const card = pageCard(path, site, { ...(thing as NonNullable<typeof thing>), kindLabel });
    // A person's picture stays a small square; any other picture fills a large card.
    const large = image && kind !== "user";
    expect(card).toMatchObject({
      title: "なまえ · Tokuly",
      description: `${kindLabel} · @mio`,
      url: `https://tokuly.test${path}`,
      type: og,
      large,
      noindex: false,
      own: true,
    });
    // Only a video or short a guest may play (`playable.ts`) plays in place: none was given here.
    expect(card.video).toBeUndefined();
    const meta = pageCardMeta(card, site.name);
    expect(meta).toContainEqual({
      name: "twitter:card",
      content: large ? "summary_large_image" : "summary",
    });
    expect(meta.some((tag) => "name" in tag && tag.name === "robots")).toBe(false);
    expect(oembedOf(card, site.name, thing?.handle)).toMatchObject({ type: "link" });
  });

  it("is the site's card for the same links when the API shows a guest nothing", () => {
    for (const { path, type } of KINDS_OF_THING) {
      const hidden = thingOf({
        targets: [{ subject: { subject: { type, id: "x1" }, available: false } }],
      });
      expect(hidden).toBe(undefined);
      expect(pageCard(path, site, undefined)).toMatchObject({ own: false, noindex: true });
    }
  });
});

describe("what /oembed answers", () => {
  const env = { TOKULY_PUBLIC_URL: "https://tokuly.test", TOKULY_API_INTERNAL_URL: "http://api" };
  const named = {
    targets: [
      {
        subject: {
          subject: { type: "SUBJECT_TYPE_VIDEO", id: "x" },
          available: true,
          title: "文化祭",
        },
      },
    ],
  };
  const playable = {
    video: {
      summary: { shortId: "x", visibility: "VISIBILITY_PUBLIC" },
      playback: { hlsUrl: "/media/x.m3u8" },
    },
  };
  const api = (answers: Record<string, object | number>) => {
    const from: (string | undefined)[] = [];
    vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
      from.push((init.headers as Record<string, string>)["x-forwarded-for"]);
      const answer = answers[url.split("/").pop() ?? ""] ?? 404;
      return typeof answer === "number"
        ? new Response("{}", { status: answer })
        : Response.json(answer);
    });
    return from;
  };
  const ask = (path: string) =>
    publicCard(new URLSearchParams({ path }), "http://web/oembed", env, "Tokuly", "203.0.113.7");
  afterEach(() => vi.unstubAllGlobals());

  it("asks as the address that asks, not as this server", async () => {
    const from = api({ ResolveLinks: named, GetVideo: playable });
    expect((await ask("/watch/asker")).card).toMatchObject({ type: "video" });
    expect(from).toEqual(["203.0.113.7", "203.0.113.7"]);
  });

  it("does not call a public video closed because the API had no time, and asks again", async () => {
    api({ ResolveLinks: 429 });
    expect(await ask("/watch/busy")).toEqual({ unanswered: true });
    api({ ResolveLinks: named, GetVideo: 503 });
    expect(await ask("/watch/busy")).toMatchObject({ card: { type: "link" }, unanswered: true });
    api({ ResolveLinks: named, GetVideo: playable });
    const answer = await ask("/watch/busy");
    expect(answer.card).toMatchObject({ type: "video" });
    expect(answer.unanswered).toBeFalsy();
  });

  it("has no card and no doubt for what is not public, or not of this server", async () => {
    api({ ResolveLinks: { targets: [] } });
    const answer = await ask("/watch/closed");
    expect(answer.card).toBeUndefined();
    expect(answer.unanswered).toBeFalsy();
    expect(await ask("//evil.example/watch/x")).toEqual({});
  });
});

describe("the frame of an oEmbed answer", () => {
  const cardOf = (width: number, height: number, title = "ダンス") =>
    pageCard("/shorts/s1", site, {
      kind: "short",
      kindLabel: "ショート",
      title,
      imageUrl: "/media/thumb/s1.webp",
      video: { embedPath: "/embed/shorts/s1", width, height, durationSeconds: 15 },
    });

  it("has the video's shape, and fits the room the asker has", () => {
    const sizeOf = (...asked: Parameters<typeof oembedOf>) => {
      const answer = oembedOf(...asked);
      return answer && "width" in answer ? [answer.width, answer.height] : undefined;
    };
    expect(sizeOf(cardOf(1080, 1920), "Tokuly")).toEqual([315, 560]);
    expect(sizeOf(cardOf(1920, 1080), "Tokuly")).toEqual([640, 360]);
    expect(sizeOf(cardOf(0, 0), "Tokuly")).toEqual([640, 360]);
    expect(sizeOf(cardOf(1920, 1080), "Tokuly", undefined, { maxWidth: 320 })).toEqual([320, 180]);
    expect(sizeOf(cardOf(1080, 1920), "Tokuly", undefined, { maxHeight: 280 })).toEqual([158, 280]);
  });

  it("keeps its shape before it has loaded, and a title cannot leave its attribute", () => {
    const answer = oembedOf(cardOf(1920, 1080, `"><script>alert(1)</script>`), "Tokuly");
    const html = answer && "html" in answer ? answer.html : "";
    expect(html).toContain('style="border:0;max-width:100%;height:auto;aspect-ratio:640/360"');
    expect(html).toContain('title="&quot;&gt;&lt;script&gt;');
    expect(html.match(/</g)).toHaveLength(2);
  });

  it("is by the channel, where a channel posted it", () => {
    const card = cardOf(1920, 1080);
    const by = { name: "放送部", page: "/c/housou" };
    expect(
      oembedOf({ ...card, video: card.video && { ...card.video, by } }, "Tokuly"),
    ).toMatchObject({ author_name: "放送部", author_url: "https://tokuly.test/c/housou" });
  });

  it("offers a picture no larger than asked for, with its size", () => {
    const whole = cardOf(1920, 1080).image;
    expect(
      oembedOf(cardOf(1920, 1080), "Tokuly", undefined, { maxWidth: 300, maxHeight: 400 }),
    ).toMatchObject({
      thumbnail_url: `${whole}?width=300&height=158`,
      thumbnail_width: 300,
      thumbnail_height: 158,
    });
    const person = (imageUrl: string) =>
      pageCard("/u/mio", site, { kind: "user", kindLabel: "ユーザー", title: "みお", imageUrl });
    expect(oembedOf(person("/media/face/m1.webp"), "Tokuly", "mio")).toMatchObject({
      thumbnail_url: expect.stringMatching(/\/card-image\/[\w-]+\?width=400&height=400$/),
      thumbnail_width: 400,
      thumbnail_height: 400,
    });
    // Without a picture of its own there is none to name a size of.
    expect(oembedOf(person(""), "Tokuly", "mio")).not.toHaveProperty("thumbnail_url");
  });

  it("names the size of its picture, and gives the web's own page the small one", () => {
    expect(oembedOf(cardOf(1920, 1080), "Tokuly")).toMatchObject({
      thumbnail_url: expect.stringContaining("/api/media/card-image/"),
      thumbnail_width: 1200,
      thumbnail_height: 630,
    });
    expect(oembedOf(cardOf(1920, 1080), "Tokuly", undefined, { smallPicture: true })).toMatchObject(
      { thumbnail_url: "https://tokuly.test/media/thumb/s1.webp" },
    );
  });
});

describe("the page /oembed is asked about", () => {
  const origin = "https://tokuly.example";
  const asked = (query: string) => askedPage(new URLSearchParams(query), origin)?.href;

  it("is a whole address, or a path of this server", () => {
    expect(asked("url=https%3A%2F%2Ftokuly.example%2Fnotes%2Fn1")).toBe(
      "https://tokuly.example/notes/n1",
    );
    expect(asked("path=%2Fnotes%2Fn1")).toBe("https://tokuly.example/notes/n1");
  });

  it("is nothing for a path that would leave this server, or for no address at all", () => {
    expect(asked("path=%2F%2Fevil.example%2Fnotes%2Fn1")).toBeUndefined();
    expect(asked("path=%2F%5Cevil.example")).toBeUndefined();
    expect(asked("path=notes%2Fn1")).toBeUndefined();
    expect(asked("url=notes")).toBeUndefined();
    expect(asked("")).toBeUndefined();
  });
});
