import { describe, expect, it } from "vitest";
import {
  askedPage,
  isInvite,
  namesAThing,
  oembedOf,
  pageCard,
  pageCardLinks,
  pageCardMeta,
  thingOf,
  videoPlaybackOf,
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
      thumbnail_url: "https://tokuly.test/media/thumb/v1.jpg",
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
      width: 1920,
      height: 1080,
      html: expect.stringContaining('src="https://tokuly.test/embed/watch/v1"'),
    });
  });

  it("frames the embed page where a public video has no MP4 (longer than a clip)", () => {
    const card = pageCard("/watch/v2", site, {
      kind: "video",
      kindLabel: "動画",
      title: "長い動画",
      imageUrl: "/media/thumb/v2.jpg",
      video: { width: 1280, height: 720, durationSeconds: 3600 },
    });
    const meta = pageCardMeta(card, site.name);
    expect(meta).toContainEqual({
      property: "og:video",
      content: "https://tokuly.test/embed/watch/v2",
    });
    expect(meta).toContainEqual({ property: "og:video:type", content: "text/html" });
    expect(JSON.stringify(meta)).not.toContain(".m3u8");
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
    expect(isInvite("/join/abc")).toBe(true);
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

describe("videoPlaybackOf", () => {
  const answer = (summary: object, playback: object | undefined, extra: object = {}) => ({
    video: { summary, ...(playback ? { playback } : {}), ...extra },
  });
  const playback = {
    mp4Url: "https://tokuly.test/media/v1/clip.mp4",
    hlsUrl: "https://tokuly.test/media/v1/hls/master.m3u8",
    width: 1920,
    height: 1080,
    durationSeconds: 42,
  };

  it("is the playable form of a video listed for everyone", () => {
    for (const visibility of ["VISIBILITY_PUBLIC", "VISIBILITY_NO_FEED", 1, 2])
      expect(videoPlaybackOf(answer({ visibility }, playback)), String(visibility)).toEqual({
        mp4Url: playback.mp4Url,
        width: 1920,
        height: 1080,
        durationSeconds: 42,
      });
  });

  it("is nothing for anything not listed for everyone, age-restricted, or unplayable", () => {
    for (const visibility of [
      "VISIBILITY_UNLISTED",
      "VISIBILITY_FRIENDS",
      "VISIBILITY_FOLLOWERS",
      "VISIBILITY_CLOSE_FRIENDS",
      "VISIBILITY_CIRCLE",
      "VISIBILITY_PRIVATE",
      "VISIBILITY_UNSPECIFIED",
      undefined,
    ])
      expect(videoPlaybackOf(answer({ visibility }, playback)), String(visibility)).toBeUndefined();
    expect(
      videoPlaybackOf(answer({ visibility: "VISIBILITY_PUBLIC", ageRestricted: true }, playback)),
    ).toBeUndefined();
    expect(
      videoPlaybackOf(
        answer({ visibility: "VISIBILITY_PUBLIC" }, playback, {
          playbackBlock: "PLAYBACK_BLOCK_SIGN_IN_REQUIRED",
        }),
      ),
    ).toBeUndefined();
    expect(videoPlaybackOf(answer({ visibility: "VISIBILITY_PUBLIC" }, undefined))).toBeUndefined();
    expect(videoPlaybackOf(null)).toBeUndefined();
    expect(videoPlaybackOf({})).toBeUndefined();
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
