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
   * A video or short a guest may play inline elsewhere (`playableOf`): only
   * one listed for everyone, never age-restricted. Anything else leaves
   * this unset and the card is a picture, so no playable address leaks.
   */
  video?: PageVideo;
}

/** A public video's or short's playable form, as the API gave it to a guest. */
export interface PageVideo {
  /**
   * The progressive MP4 (fast start), when the upload has one: only short
   * videos do (`MP4_MAX_SECONDS` in the media domain), and it is the one
   * form Discord plays inline by itself. Longer videos play through the
   * embed page instead, which streams the HLS the watch page uses.
   */
  mp4Url?: string;
  width: number;
  height: number;
  durationSeconds: number;
}

export interface PageCard {
  title: string;
  description: string;
  /** Absolute. */
  image: string;
  /**
   * Absolute: the stored picture as it is, for oEmbed's thumbnail (the web's own sign-in
   * page shows it in a small square, where the large card picture would be wasted).
   */
  thumbnail: string;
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
   * A public video other products may play in place: `embedUrl` is this
   * server's embed page (`/embed/watch/<id>`, the player on its own, framed
   * by whoever embeds it), and `mp4Url`, where the upload has one, is the
   * file Discord plays inline without a frame.
   */
  video?: PageVideo & { embedUrl: string };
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

const base64Url = (text: string): string =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text)))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");

/**
 * A thing's picture as the card shows it: the API crops the stored one (a
 * small WebP thumbnail, a square cover) to fill 1200 × 630 and sends a JPEG,
 * which every product reads (`/media/card-image` of the media domain; it
 * serves this server's own public media only).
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
  // The embed page of a public video or short: the page's own player, framed.
  const playable = playableAt(pathname);
  return {
    title: `${thing.title || thing.kindLabel} · ${site.name}`,
    description: [thing.kindLabel, by].filter(Boolean).join(" · "),
    image: large ? cardImage(thing.imageUrl, site.origin) : thumbnail,
    thumbnail,
    url,
    type: TYPES[thing.kind] ?? "website",
    large,
    noindex: false,
    own: true,
    ...(thing.video && playable && playable.kind.kind === thing.kind
      ? {
          video: {
            ...thing.video,
            ...(thing.video.mp4Url ? { mp4Url: absolute(thing.video.mp4Url, site.origin) } : {}),
            embedUrl: absolute(`${playable.kind.embed}${playable.id}`, site.origin),
          },
        }
      : {}),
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

/**
 * The oEmbed answer (https://oembed.com) of a page that names a thing
 * everyone may see; `undefined` for anything else. A public video answers
 * type `video` with the embed page as its frame, so a product that asks
 * oEmbed (Discord among them) can play it in place; everything else is a
 * `link`.
 */
export function oembedOf(card: PageCard, siteName: string, handle?: string) {
  if (!card.own) return undefined;
  const origin = new URL(card.url).origin;
  const common = {
    version: "1.0",
    title: card.title,
    ...(handle ? { author_name: `@${handle}`, author_url: `${origin}/u/${handle}` } : {}),
    provider_name: siteName,
    provider_url: origin,
    thumbnail_url: card.thumbnail,
  };
  if (!card.video) return { ...common, type: "link" };
  const { width, height } = playerSize(card.video);
  return {
    ...common,
    type: "video",
    html: `<iframe src="${card.video.embedUrl}" width="${width}" height="${height}" frameborder="0" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`,
    width,
    height,
  };
}

/** The size a player card declares: the video's own, else 16:9. */
const playerSize = (video: PageVideo): { width: number; height: number } =>
  video.width > 0 && video.height > 0
    ? { width: video.width, height: video.height }
    : { width: 1280, height: 720 };

/**
 * The page `/oembed` is asked about: `url`, a whole address (what other products send), or
 * `path`, a path of this server (what the web's own sign-in page sends: it need not know the
 * address the server is public at). `undefined` for anything that is not an address.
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
 * way. Both point at this server's embed page, never at a stream address
 * a guest was not given.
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

/** What a guest's answer for a playable thing says about playing it elsewhere. */
interface Playback {
  visibility?: string | number;
  ageRestricted?: boolean;
  playbackBlock?: string | number;
  playback?: {
    mp4Url?: string;
    hlsUrl?: string;
    width?: number;
    height?: number;
    durationSeconds?: number;
  };
}

/**
 * The things other products may play in place, by their page: the RPC a
 * guest asks for the thing's playable form, and the embed page that plays
 * it (`routes/embed.*`). Clips have no embed page of their own yet; a
 * live stream has nothing Discord plays and its player is another.
 */
const PLAYABLE = [
  {
    kind: "video",
    page: /^\/watch\/([^/]+)/,
    embed: "/embed/watch/",
    rpc: "tokuly.video.v1.VideoService/GetVideo",
    ask: (id: string) => ({ videoId: id }),
    read: (answer: unknown): Playback | undefined => {
      const video = (answer as { video?: Playback & { summary?: Playback } } | null)?.video;
      return (
        video && {
          visibility: video.summary?.visibility,
          ageRestricted: video.summary?.ageRestricted,
          playbackBlock: video.playbackBlock,
          playback: video.playback,
        }
      );
    },
  },
  {
    kind: "short",
    page: /^\/shorts\/([^/]+)/,
    embed: "/embed/shorts/",
    rpc: "tokuly.shorts.v1.ShortService/GetShort",
    ask: (id: string) => ({ shortId: id }),
    // A guest does not get a short of an age-restricted clip at all; one that is not published has no playback.
    read: (answer: unknown): Playback | undefined => (answer as { short?: Playback } | null)?.short,
  },
] as const;

type PlayableKind = (typeof PLAYABLE)[number];

/** The playable kind a page path names, and the ID in it. */
function playableAt(pathname: string): { kind: PlayableKind; id: string } | undefined {
  for (const kind of PLAYABLE) {
    const id = kind.page.exec(pathname)?.[1];
    if (id) return { kind, id };
  }
  return undefined;
}

/**
 * Reads a guest's answer for a video (`VideoService.GetVideo`) or a short
 * (`ShortService.GetShort`) for the playable form other products may embed;
 * `undefined` unless it is listed for everyone (`PUBLIC` or `NO_FEED`, the
 * two a channel page shows a guest), is not age-restricted, and the API gave
 * a guest its playback. Unlisted, followers/friends/circle and private ones,
 * a locked or suspended owner's, and anything malformed all read as
 * `undefined`: the card stays a picture and no stream address is in it. The
 * visibility is read again here rather than trusted from the link card,
 * which a link holder may see for more than the public.
 */
export function playableOf(kind: "video" | "short", answer: unknown): PageVideo | undefined {
  const read = PLAYABLE.find((entry) => entry.kind === kind)?.read(answer);
  const visibility = read?.visibility;
  const listed =
    visibility === "VISIBILITY_PUBLIC" ||
    visibility === "VISIBILITY_NO_FEED" ||
    visibility === 1 ||
    visibility === 2;
  const block = read?.playbackBlock;
  const blocked = block !== undefined && block !== "PLAYBACK_BLOCK_UNSPECIFIED" && block !== 0;
  const playback = read?.playback;
  if (!listed || read?.ageRestricted || blocked || !playback) return undefined;
  if (!playback.mp4Url && !playback.hlsUrl) return undefined;
  return {
    ...(playback.mp4Url ? { mp4Url: playback.mp4Url } : {}),
    width: playback.width ?? 0,
    height: playback.height ?? 0,
    durationSeconds: playback.durationSeconds ?? 0,
  };
}

/** How long the server waits for the API before it sends the site's card. */
const TIMEOUT_MS = 1500;
/** Answers are kept this long: a link pasted into a group chat is fetched by many at once. */
const KEPT_MS = 60_000;
const KEPT_MAX = 2000;
const kept = new Map<string, { at: number; thing: PageThing | undefined }>();

/**
 * Asks the API, as a visitor without an account, what `url` (a page of this
 * server) names. Never throws: no answer is the site's card.
 */
export async function loadPageThing(
  api: string,
  url: string,
  visitorAddress?: string,
): Promise<PageThing | undefined> {
  const held = kept.get(url);
  if (held && Date.now() - held.at < KEPT_MS) return held.thing;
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
    if (!response.ok) return undefined;
    thing = thingOf(await response.json());
    // A video or short the link card shows a guest may still be one only
    // link holders may watch; whether other products may play it is its
    // domain's own answer, asked the same way (`playableOf`).
    const playable = playableAt(new URL(url).pathname);
    if (thing && playable && playable.kind.kind === thing.kind) {
      const answer = await fetch(`${api}/${playable.kind.rpc}`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(visitorAddress ? { "x-forwarded-for": visitorAddress } : {}),
        },
        body: JSON.stringify(playable.kind.ask(playable.id)),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      }).catch(() => undefined);
      const video = answer?.ok
        ? playableOf(playable.kind.kind, await answer.json().catch(() => null))
        : undefined;
      if (video) thing = { ...thing, video };
    }
  } catch {
    return undefined;
  }
  if (kept.size >= KEPT_MAX) kept.clear();
  kept.set(url, { at: Date.now(), thing });
  return thing;
}

type Env = Record<string, string | undefined>;

/**
 * `/oembed`'s answer for the page it is asked about (`askedPage`): the card of a thing everyone
 * may see, `undefined` for anything else.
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
  if (!page || page.origin !== origin || !namesAThing(page.pathname)) return undefined;
  const thing = await loadPageThing(
    serverApiUrl(env),
    new URL(page.pathname, origin).href,
    visitorAddress,
  );
  if (!thing) return undefined;
  const card = pageCard(
    page.pathname,
    { origin, title: siteName, description: "", name: siteName },
    { ...thing, kindLabel: siteName },
  );
  return oembedOf(card, siteName, thing.handle);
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
