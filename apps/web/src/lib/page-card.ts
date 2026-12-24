/**
 * The card a page of this server shows when its link is pasted into another
 * product (Open Graph and Twitter tags in the server-rendered `<head>`).
 *
 * What a link names is the server's answer for a visitor without an account
 * (`EngagementService.ResolveLinks`, the same answer link cards inside the
 * app draw): a thing everyone may see gives its title, picture and author;
 * anything else (hidden, friends-only, deleted, blocked, not a thing at all,
 * the API not answering) gives the site's own card, and nothing else in the
 * answer differs.
 */

import { isOwnLink } from "@tokuly/core/links/own";
import {
  answersLater,
  askEmbed,
  type EmbedThing,
  embedKindAt,
  embedPath,
  isPlayable,
} from "./playable";

/** What the API said the page's link names, for a visitor without an account. */
export interface PageThing {
  /** The subject type's name in the strings (`subjects.<kind>`). */
  kind: string;
  title: string;
  /** A media address of this server, or empty. */
  imageUrl: string;
  /** `@handle` of who it is by, where the thing has a byline. */
  handle?: string;
  /**
   * What other sites may play in place (`playable.ts`): a video, a short or a stream anybody may
   * watch. Anything else leaves this unset and the card is a picture, so no playable address leaks.
   */
  video?: PageVideo;
}

/** The playable form of a public video, short or stream. */
export interface PageVideo {
  /** The path of its embed page: the player on its own, framed by whoever embeds it. */
  embedPath: string;
  /**
   * The progressive MP4 (fast start), when the upload has one: only short
   * videos do (`MP4_MAX_SECONDS` in the media domain), and it is the one
   * form Discord plays inline by itself. Longer videos play through the
   * embed page instead, which streams the HLS the watch page uses.
   */
  mp4Url?: string;
  width: number;
  height: number;
  /** 0 for a stream. */
  durationSeconds: number;
  /** The channel it is by. */
  by?: { name: string; page: string };
}

export interface PageCard {
  title: string;
  description: string;
  /** Absolute. */
  image: string;
  /**
   * Absolute: the stored picture as it is, for the web's own sign-in page, which shows it in a
   * small square.
   */
  thumbnail: string;
  /**
   * The thing's own picture for oEmbed, at the size it is offered in (`cardImage`); unset where the
   * thing has none.
   */
  picture?: { url: string; width: number; height: number };
  /** Absolute: the page itself. */
  url: string;
  type: "website" | "article" | "profile" | "video.other";
  /** A large picture when the card has one of the thing itself (then 1200 × 630, see `cardImage`). */
  large: boolean;
  /** Not for search results: the page shows nothing to a visitor without an account. */
  noindex: boolean;
  /** The thing's own card (not the site's): the page also offers it as oEmbed. */
  own: boolean;
  /**
   * What other products may play in place: `embedUrl` is its embed page, and `mp4Url`, where the
   * upload has one, is the file Discord plays inline without a frame.
   */
  video?: Omit<PageVideo, "embedPath"> & { embedUrl: string };
}

/** The site's own picture: the card of every page that names nothing public. */
export const SITE_IMAGE = "/screenshots/wide-map.png";

const TYPES: Record<string, PageCard["type"]> = {
  user: "profile",
  channel: "profile",
  note: "article",
  news: "article",
  video: "video.other",
  short: "video.other",
  live: "video.other",
  clip: "video.other",
};

/**
 * Paths that can name a thing with a public page: only these are asked
 * about, so a page load of anything else costs the API nothing.
 */
const THING_PATH =
  /^\/(?:@[^/]+|(?:u|c|g|notes|watch|shorts|live|clip|playlist|places|plans|news|stamps)\/[^/]+)/;

/** Invitations: a card of their own, the same for every code. */
const INVITE_PATH = /^\/(?:invite|join)\/[^/]+/;

export const namesAThing = (pathname: string): boolean => THING_PATH.test(pathname);
export const isInvite = (pathname: string): boolean => INVITE_PATH.test(pathname);

const absolute = (url: string, origin: string): string => {
  try {
    return new URL(url, origin).href;
  } catch {
    return new URL(SITE_IMAGE, origin).href;
  }
};

/** The size of a thing's large picture: what the large crawlers ask for (Open Graph's 1.91:1). */
export const CARD_IMAGE = { width: 1200, height: 630 };
/** The size a person's picture is offered in. */
const FACE_IMAGE = { width: 400, height: 400 };

const base64Url = (text: string): string =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");

/**
 * A thing's picture as the card shows it: the API crops the stored one (a
 * small WebP thumbnail, a square cover) to fill 1200 × 630 and sends a JPEG,
 * which every product reads (`/media/card-image` of the media domain; it
 * serves this server's own public media only, and other sizes with `?width=&height=`).
 */
export const cardImage = (imageUrl: string, origin: string): string =>
  `${origin}/api/media/card-image/${base64Url(absolute(imageUrl, origin))}`;

export interface Site {
  /** The public origin of this server (`https://tokuly.example`). */
  origin: string;
  /** The site's title and description, in the visitor's language. */
  title: string;
  description: string;
  /** "Tokuly": `og:site_name`. */
  name: string;
}

/** The card of a page: the thing's when the API named one everyone may see, else the site's. */
export function pageCard(
  pathname: string,
  site: Site,
  thing?: PageThing & { kindLabel: string },
  inviteTitle?: string,
): PageCard {
  const url = absolute(pathname, site.origin);
  if (!thing) {
    return {
      title: inviteTitle ?? site.title,
      description: site.description,
      image: absolute(SITE_IMAGE, site.origin),
      thumbnail: absolute(SITE_IMAGE, site.origin),
      url,
      type: "website",
      large: true,
      // A page that names nothing public shows a visitor the sign-in form, and an invitation is
      // for whoever was given it: found by a search, it would let anyone in.
      noindex: namesAThing(pathname) || isInvite(pathname),
      own: false,
    };
  }
  const by = thing.handle ? `@${thing.handle}` : "";
  // A person's picture stays the small square it is; everything else fills a large card.
  const large = Boolean(thing.imageUrl) && thing.kind !== "user";
  const thumbnail = absolute(thing.imageUrl || SITE_IMAGE, site.origin);
  return {
    title: `${thing.title || thing.kindLabel} · ${site.name}`,
    description: [thing.kindLabel, by].filter(Boolean).join(" · "),
    image: large ? cardImage(thing.imageUrl, site.origin) : thumbnail,
    thumbnail,
    picture: thing.imageUrl
      ? { url: cardImage(thing.imageUrl, site.origin), ...(large ? CARD_IMAGE : FACE_IMAGE) }
      : undefined,
    url,
    type: TYPES[thing.kind] ?? "website",
    large,
    noindex: false,
    own: true,
    video: thing.video && {
      ...(thing.video.mp4Url ? { mp4Url: absolute(thing.video.mp4Url, site.origin) } : {}),
      width: thing.video.width,
      height: thing.video.height,
      durationSeconds: thing.video.durationSeconds,
      by: thing.video.by,
      embedUrl: absolute(thing.video.embedPath, site.origin),
    },
  };
}

/** The `<link>` that tells a product where the page's oEmbed answer is. */
export function pageCardLinks(card: PageCard) {
  if (!card.own) return [];
  const origin = new URL(card.url).origin;
  return [
    {
      rel: "alternate",
      type: "application/json+oembed",
      href: `${origin}/oembed?url=${encodeURIComponent(card.url)}`,
      title: card.title,
    },
  ];
}

/** What the asker has room for (`maxwidth`, `maxheight`), and whether it is this web itself. */
export interface OembedRoom {
  maxWidth?: number;
  maxHeight?: number;
  /** The stored picture as it is for the thumbnail: the web's own sign-in page shows it small. */
  smallPicture?: boolean;
}

const attribute = (text: string): string =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

/**
 * The oEmbed answer (https://oembed.com) of a page that names a thing
 * everyone may see; `undefined` for anything else. What other sites may play
 * answers type `video` with the embed page as its frame, so a product that
 * asks oEmbed plays it in place, and the share sheet hands out the same
 * frame as the code to paste; everything else is a `link`.
 *
 * The frame is as wide as the page around it lets it be, up to its size, and
 * keeps its shape before anything in it has loaded.
 */
export function oembedOf(card: PageCard, siteName: string, handle?: string, room: OembedRoom = {}) {
  if (!card.own) return undefined;
  const origin = new URL(card.url).origin;
  const picture = room.smallPicture
    ? { thumbnail_url: card.thumbnail }
    : card.picture && thumbnailOf(card.picture, room);
  // What a channel posted is by the channel; the rest is by the account.
  const author = card.video?.by?.name
    ? { author_name: card.video.by.name, author_url: `${origin}${card.video.by.page}` }
    : handle && { author_name: `@${handle}`, author_url: `${origin}/u/${handle}` };
  const common = {
    version: "1.0",
    title: card.title,
    ...author,
    provider_name: siteName,
    provider_url: origin,
    ...picture,
  };
  if (!card.video) return { ...common, type: "link" };
  const { width, height } = frameSize(card.video, room);
  const frame = {
    src: card.video.embedUrl,
    width: String(width),
    height: String(height),
    title: card.title,
    style: `border:0;max-width:100%;height:auto;aspect-ratio:${width}/${height}`,
    allow: "autoplay; fullscreen; picture-in-picture",
    loading: "lazy",
  };
  const attributes = Object.entries(frame).map(([name, value]) => `${name}="${attribute(value)}"`);
  return {
    ...common,
    type: "video",
    html: `<iframe ${attributes.join(" ")} allowfullscreen></iframe>`,
    width,
    height,
  };
}

/** `size`, made smaller in its shape where it does not fit the room the asker has. */
function fitted(size: { width: number; height: number }, room: OembedRoom) {
  const scale = Math.min(
    1,
    (room.maxWidth ?? size.width) / size.width,
    (room.maxHeight ?? size.height) / size.height,
  );
  return {
    width: Math.max(1, Math.round(size.width * scale)),
    height: Math.max(1, Math.round(size.height * scale)),
  };
}

/** A picture as oEmbed's thumbnail: never larger than asked for, and always with its size. */
function thumbnailOf(picture: NonNullable<PageCard["picture"]>, room: OembedRoom) {
  const { width, height } = fitted(picture, room);
  const whole = width === CARD_IMAGE.width && height === CARD_IMAGE.height;
  return {
    thumbnail_url: whole ? picture.url : `${picture.url}?width=${width}&height=${height}`,
    thumbnail_width: width,
    thumbnail_height: height,
  };
}

/** The size a player card declares: the video's own, else 16:9. */
const playerSize = (video: Pick<PageVideo, "width" | "height">) =>
  video.width > 0 && video.height > 0
    ? { width: video.width, height: video.height }
    : { width: 1280, height: 720 };

/** The frame on another page: as large as fits a column of text, in the video's shape. */
const FRAME = { width: 640, height: 560 };

function frameSize(video: Pick<PageVideo, "width" | "height">, room: OembedRoom) {
  const { width, height } = playerSize(video);
  const scale = Math.min(
    Math.min(FRAME.width, room.maxWidth ?? FRAME.width) / width,
    Math.min(FRAME.height, room.maxHeight ?? FRAME.height) / height,
  );
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/** `maxwidth` and `maxheight` of an oEmbed request; anything that is not a size is no limit. */
function askedRoom(asked: URLSearchParams): OembedRoom {
  const size = (name: string) => {
    const pixels = Number(asked.get(name));
    return Number.isInteger(pixels) && pixels > 0 ? pixels : undefined;
  };
  return {
    maxWidth: size("maxwidth"),
    maxHeight: size("maxheight"),
    smallPicture: asked.has("path"),
  };
}

/**
 * The page `/oembed` is asked about: `url`, a whole address (what other products send), or
 * `path`, a path of this server (what the web's own sign-in page and the share sheets send: they need
 * not know the address the server is public at). `undefined` for anything that is not an address.
 */
export function askedPage(asked: URLSearchParams, origin: string): URL | undefined {
  const path = asked.get("path");
  try {
    if (path !== null)
      return path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/\\")
        ? new URL(path, origin)
        : undefined;
    return new URL(asked.get("url") ?? "");
  } catch {
    return undefined;
  }
}

/**
 * The `<meta>` tags of a card, for a route's `head`. A public video also
 * carries the tags that let another product play it in place: Discord
 * plays an `og:video` MP4 inline by itself, and frames an `og:video` page
 * (`text/html`) where there is no MP4; X frames `twitter:player` either
 * way. Both point at this server's embed page, never at a stream address.
 */
export function pageCardMeta(card: PageCard, siteName: string) {
  const video = card.video;
  const size = video ? playerSize(video) : undefined;
  return [
    { property: "og:title", content: card.title },
    { property: "og:description", content: card.description },
    { property: "og:image", content: card.image },
    ...(card.own && card.large
      ? [
          { property: "og:image:width", content: String(CARD_IMAGE.width) },
          { property: "og:image:height", content: String(CARD_IMAGE.height) },
        ]
      : []),
    { property: "og:url", content: card.url },
    { property: "og:type", content: card.type },
    { property: "og:site_name", content: siteName },
    ...(video && size
      ? [
          ...(video.mp4Url
            ? [
                { property: "og:video", content: video.mp4Url },
                { property: "og:video:url", content: video.mp4Url },
                ...(video.mp4Url.startsWith("https://")
                  ? [{ property: "og:video:secure_url", content: video.mp4Url }]
                  : []),
                { property: "og:video:type", content: "video/mp4" },
              ]
            : [
                { property: "og:video", content: video.embedUrl },
                { property: "og:video:url", content: video.embedUrl },
                ...(video.embedUrl.startsWith("https://")
                  ? [{ property: "og:video:secure_url", content: video.embedUrl }]
                  : []),
                { property: "og:video:type", content: "text/html" },
              ]),
          { property: "og:video:width", content: String(size.width) },
          { property: "og:video:height", content: String(size.height) },
          ...(video.durationSeconds > 0
            ? [{ property: "video:duration", content: String(Math.round(video.durationSeconds)) }]
            : []),
        ]
      : []),
    {
      name: "twitter:card",
      content: video ? "player" : card.large ? "summary_large_image" : "summary",
    },
    { name: "twitter:title", content: card.title },
    { name: "twitter:description", content: card.description },
    { name: "twitter:image", content: card.image },
    ...(video && size
      ? [
          { name: "twitter:player", content: video.embedUrl },
          { name: "twitter:player:width", content: String(size.width) },
          { name: "twitter:player:height", content: String(size.height) },
        ]
      : []),
    ...(card.noindex ? [{ name: "robots", content: "noindex" }] : []),
  ];
}

const KINDS: Record<string, string> = {
  SUBJECT_TYPE_USER: "user",
  SUBJECT_TYPE_CHANNEL: "channel",
  SUBJECT_TYPE_NOTE: "note",
  SUBJECT_TYPE_VIDEO: "video",
  SUBJECT_TYPE_SHORT: "short",
  SUBJECT_TYPE_LIVE_STREAM: "live",
  SUBJECT_TYPE_CLIP: "clip",
  SUBJECT_TYPE_PLAYLIST: "playlist",
  SUBJECT_TYPE_STAMP_PACK: "stampPack",
  SUBJECT_TYPE_PLACE: "place",
  SUBJECT_TYPE_NEWS_ARTICLE: "news",
  SUBJECT_TYPE_COMMUNITY: "community",
  SUBJECT_TYPE_COMMUNITY_THREAD: "thread",
  SUBJECT_TYPE_COMMUNITY_EVENT: "event",
};

/** Reads `ResolveLinks`' JSON answer for one link; `undefined` unless it names a thing the caller may see. */
export function thingOf(answer: unknown): PageThing | undefined {
  const target = (answer as { targets?: unknown[] } | null)?.targets?.[0] as
    | {
        subject?: {
          subject?: { type?: string };
          available?: boolean;
          title?: string;
          imageUrl?: string;
        };
        owner?: { handle?: string };
      }
    | undefined;
  const preview = target?.subject;
  const kind = KINDS[preview?.subject?.type ?? ""];
  if (!preview?.available || !kind) return undefined;
  return {
    kind,
    title: preview.title ?? "",
    imageUrl: preview.imageUrl ?? "",
    handle: target?.owner?.handle || undefined,
  };
}

/** The player card of what other sites may play; `unanswered` when the API said neither yes nor no. */
async function videoAt(
  api: string,
  pathname: string,
  kind: string,
  visitorAddress?: string,
): Promise<PageVideo | "unanswered" | undefined> {
  const named = embedKindAt(pathname);
  if (named?.kind !== kind) return undefined;
  const embed = await askEmbed(api, named.kind, named.id, visitorAddress);
  if (embed.state === "unreachable") return "unanswered";
  if (!isPlayable(embed)) return undefined;
  const recording = embed.state === "recording" ? embed.recording : undefined;
  return {
    // The stream's own page stays the stream's embed when a recording took over.
    embedPath: embedPath({ kind: named.kind, id: shortIdOf(embed.thing, named) }),
    ...(recording?.mp4Url ? { mp4Url: recording.mp4Url } : {}),
    width: embed.thing.width,
    height: embed.thing.height,
    durationSeconds: recording?.durationSeconds ?? 0,
    by: { name: embed.thing.by, page: embed.thing.byPage },
  };
}

/** The short ID in place of the one asked with, unless the answer is about another thing (a stream's recording). */
const shortIdOf = (thing: EmbedThing, named: { kind: string; id: string }): string =>
  thing.kind === named.kind ? thing.id : named.id;

/** How long the server waits for the API before it sends the site's card. */
const TIMEOUT_MS = 1500;
/** Answers are kept this long: a link pasted into a group chat is fetched by many at once. */
const KEPT_MS = 60_000;
const KEPT_MAX = 2000;
const kept = new Map<string, { at: number; thing: PageThing | undefined }>();

/** What the API said of a page: the thing, if it names one everyone may see. */
interface Asked {
  thing?: PageThing;
  /** It did not answer, or not whether other sites may play the thing: nothing to keep, or to call "not public". */
  unanswered?: boolean;
}

/**
 * Asks the API, as a visitor without an account, what `url` (a page of this
 * server) names. Never throws: no answer is the site's card.
 */
export const loadPageThing = async (
  ...asked: Parameters<typeof askPageThing>
): Promise<PageThing | undefined> => (await askPageThing(...asked)).thing;

async function askPageThing(api: string, url: string, visitorAddress?: string): Promise<Asked> {
  const held = kept.get(url);
  if (held && Date.now() - held.at < KEPT_MS) return { thing: held.thing };
  let thing: PageThing | undefined;
  try {
    const response = await fetch(`${api}/tokuly.engagement.v1.EngagementService/ResolveLinks`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        // The API counts guests by address where it trusts this server as a proxy.
        ...(visitorAddress ? { "x-forwarded-for": visitorAddress } : {}),
      },
      body: JSON.stringify({ urls: [url] }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return { unanswered: answersLater(response.status) };
    thing = thingOf(await response.json());
    // Whether other products may play it is its domain's own answer: a visitor with the link may be
    // shown the card of more than that.
    const video = thing && (await videoAt(api, new URL(url).pathname, thing.kind, visitorAddress));
    if (video === "unanswered") return { thing, unanswered: true };
    if (thing && video) thing = { ...thing, video };
  } catch {
    return { unanswered: true };
  }
  if (kept.size >= KEPT_MAX) kept.clear();
  kept.set(url, { at: Date.now(), thing });
  return { thing };
}

type Env = Record<string, string | undefined>;

/**
 * `/oembed`'s answer for the page it is asked about (`askedPage`): the card of a thing everyone
 * may see, none for anything else; `unanswered` when the API could not be asked just now.
 */
export async function publicCard(
  asked: URLSearchParams,
  requestUrl: string,
  env: Env,
  siteName: string,
  visitorAddress?: string,
) {
  const origin = publicOrigin(env, requestUrl);
  const page = askedPage(asked, origin);
  if (!page || !isOwnLink(page.href, origin) || !namesAThing(page.pathname)) return {};
  const { thing, unanswered } = await askPageThing(
    serverApiUrl(env),
    new URL(page.pathname, origin).href,
    visitorAddress,
  );
  if (!thing) return { unanswered };
  const card = pageCard(
    page.pathname,
    { origin, title: siteName, description: "", name: siteName },
    { ...thing, kindLabel: siteName },
  );
  return { card: oembedOf(card, siteName, thing.handle, askedRoom(asked)), unanswered };
}

/** Where this server reaches the API from inside (not through the public address). */
export const serverApiUrl = (env: Env): string =>
  (env.TOKULY_API_INTERNAL_URL || env.TOKULY_DEV_API_URL || "http://127.0.0.1:8081").replace(
    /\/$/,
    "",
  );

/** The public origin of this server: what the operator set, else what the request came to. */
export function publicOrigin(env: Env, requestUrl: string): string {
  try {
    if (env.TOKULY_PUBLIC_URL) return new URL(env.TOKULY_PUBLIC_URL).origin;
  } catch {
    // A malformed setting: fall back to the request.
  }
  return new URL(requestUrl).origin;
}

/**
 * `/robots.txt`: crawlers may read the pages that can show something without
 * an account (what they show is the API's answer for a guest), and nothing
 * else. `TOKULY_CRAWLERS=off` closes the whole site to them.
 */
export function robotsTxt(env: Env): string {
  if ((env.TOKULY_CRAWLERS ?? "").trim().toLowerCase() === "off")
    return "User-agent: *\nDisallow: /\n";
  const open = [
    "/u/",
    "/c/",
    "/g/",
    "/notes/",
    "/watch/",
    "/shorts/",
    "/live/",
    "/clip/",
    "/playlist/",
    "/places/",
    "/news/",
    "/stamps/",
    "/invite/",
    "/join/",
    "/docs/",
    // The players of public things on other sites, and what tells those sites about them.
    "/embed/",
    "/oembed",
    // The operator's documents, and what their pages read (`#/lib/legal`).
    "/terms",
    "/privacy",
    "/rules",
    "/legal.json",
  ];
  return [
    "User-agent: *",
    ...open.map((path) => `Allow: ${path}`),
    "Allow: /$",
    "Disallow: /",
    "",
  ].join("\n");
}
