/**
 * What other sites may play of this server: a video, a short or a live stream that anybody may watch
 * without an account. One answer (`askEmbed`) for everything that offers it: the player tags of the
 * thing's page, its oEmbed answer (`page-card.ts`) and the embed page itself (`src/embed`), so none
 * offers what another refuses.
 *
 * Runs on the web server, which asks the API as a visitor without an account.
 */

export type EmbedKind = "video" | "short" | "live";

/** The thing as every embed shows it, whatever its state. */
export interface EmbedThing {
  kind: EmbedKind;
  /** Its short ID, whichever ID it was asked by. */
  id: string;
  /** Its own page on this server. */
  page: string;
  title: string;
  /** The name of the channel it is by. */
  by: string;
  /** That channel's page. */
  byPage: string;
  poster: string;
  width: number;
  height: number;
}

export interface EmbedRecording {
  hlsUrl: string;
  mp4Url: string;
  storyboardUrl: string;
  durationSeconds: number;
  chapters: { startSeconds: number; title: string }[];
  subtitles: { id: string; language: string; label: string; url: string; isDefault: boolean }[];
}

export interface EmbedStream {
  playback: {
    hlsUrl: string;
    whepUrl: string;
    dvrGetUrl: string;
    dvrWindowSeconds: number;
    token: string;
    hasLowerQualities: boolean;
  };
  startedAtMs: number;
  lowLatency: boolean;
  reportIntervalSeconds: number;
}

export type Embed =
  | { state: "recording"; thing: EmbedThing; recording: EmbedRecording }
  | { state: "live"; thing: EmbedThing; stream: EmbedStream }
  | { state: "upcoming"; thing: EmbedThing; startsAt?: string }
  /** The stream is over, and there is no recording of it to play. */
  | { state: "ended"; thing: EmbedThing }
  /** Not for everybody, gone, or never there: which of them is not told. */
  | { state: "closed" }
  /** The API did not answer: nothing is known about the thing. */
  | { state: "unreachable" };

/** An embed that plays, now or once the stream starts: what other sites are offered a player for. */
export type PlayableEmbed = Extract<Embed, { state: "recording" | "live" | "upcoming" }>;

export const isPlayable = (embed: Embed): embed is PlayableEmbed =>
  embed.state === "recording" || embed.state === "live" || embed.state === "upcoming";

/** The parts of the API's JSON read here; a field at its default is left out of the JSON. */
interface Picture {
  url?: string;
}
interface Listed {
  shortId?: string;
  channel?: { name?: string; handle?: string };
  visibility?: string | number;
  ageRestricted?: boolean;
}
interface Upload {
  hlsUrl?: string;
  mp4Url?: string;
  storyboardUrl?: string;
  width?: number;
  height?: number;
  durationSeconds?: number;
  poster?: Picture;
}
interface VideoAnswer {
  video?: {
    summary?: Listed & { title?: string; thumbnail?: Picture };
    playback?: Upload;
    playbackBlock?: string | number;
    chapters?: { startSeconds?: number; title?: string }[];
    subtitles?: {
      id?: string;
      language?: string;
      label?: string;
      url?: string;
      isDefault?: boolean;
    }[];
  };
}
interface ShortAnswer {
  short?: Listed & { caption?: string; cover?: Picture; playback?: Upload };
}
interface StreamAnswer {
  stream?: {
    summary?: Listed & {
      title?: string;
      thumbnail?: Picture;
      status?: string | number;
      scheduledAt?: string;
      startedAt?: string;
      lowLatency?: boolean;
    };
    playback?: Partial<EmbedStream["playback"]>;
    archiveVideoId?: string;
    reportIntervalSeconds?: number;
  };
}

const CLOSED: Embed = { state: "closed" };

/**
 * Whether everybody may see a thing on any site: it is listed for everyone (`PUBLIC` or `NO_FEED`, the
 * two a channel page shows a visitor) and is not for adults only, since an embed cannot know who
 * watches. Unlisted, followers, friends and private ones are not, although a visitor with the link may
 * be given some of them: the visibility is read here rather than trusted from having got an answer.
 *
 * This is the one place where an embed asks whether something is for adults only: the single rule of
 * #2347 replaces `ageRestricted` here once the API answers it.
 */
function forEverybody({ visibility, ageRestricted }: Listed): boolean {
  const listed =
    visibility === "VISIBILITY_PUBLIC" ||
    visibility === "VISIBILITY_NO_FEED" ||
    visibility === 1 ||
    visibility === 2;
  return listed && !ageRestricted;
}

const byOf = ({ channel }: Listed) => ({
  by: channel?.name ?? "",
  byPage: channel?.handle ? `/c/${channel.handle}` : "",
});

function recordingOf(
  thing: Omit<EmbedThing, "width" | "height" | "poster"> & { picture?: Picture },
  upload: Upload | undefined,
  extras: Pick<EmbedRecording, "chapters" | "subtitles">,
): Embed {
  if (!upload || !(upload.hlsUrl || upload.mp4Url)) return CLOSED;
  const { picture, ...shown } = thing;
  return {
    state: "recording",
    thing: {
      ...shown,
      poster: picture?.url || upload.poster?.url || "",
      width: upload.width ?? 0,
      height: upload.height ?? 0,
    },
    recording: {
      hlsUrl: upload.hlsUrl ?? "",
      mp4Url: upload.mp4Url ?? "",
      storyboardUrl: upload.storyboardUrl ?? "",
      durationSeconds: upload.durationSeconds ?? 0,
      ...extras,
    },
  };
}

function videoOf(answer: VideoAnswer): Embed {
  const { video } = answer;
  const { summary } = video ?? {};
  const block = video?.playbackBlock;
  const blocked = block !== undefined && block !== "PLAYBACK_BLOCK_UNSPECIFIED" && block !== 0;
  if (!video || !summary?.shortId || !forEverybody(summary) || blocked) return CLOSED;
  return recordingOf(
    {
      kind: "video",
      id: summary.shortId,
      page: `/watch/${summary.shortId}`,
      title: summary.title ?? "",
      ...byOf(summary),
      picture: summary.thumbnail,
    },
    video.playback,
    {
      chapters: (video.chapters ?? []).map(({ startSeconds = 0, title = "" }) => ({
        startSeconds,
        title,
      })),
      subtitles: (video.subtitles ?? []).map(
        ({ id = "", language = "", label = "", url = "", isDefault = false }) => ({
          id,
          language,
          label,
          url,
          isDefault,
        }),
      ),
    },
  );
}

function shortOf({ short }: ShortAnswer): Embed {
  if (!short?.shortId || !forEverybody(short)) return CLOSED;
  return recordingOf(
    {
      kind: "short",
      id: short.shortId,
      page: `/shorts/${short.shortId}`,
      title: short.caption ?? "",
      ...byOf(short),
      picture: short.cover,
    },
    short.playback,
    { chapters: [], subtitles: [] },
  );
}

/** A stream; one that is over with a recording answers the recording's ID, to be asked about itself. */
function streamOf({ stream }: StreamAnswer): Embed | { archive: string; ended: Embed } {
  const { summary } = stream ?? {};
  if (!stream || !summary?.shortId || !forEverybody(summary)) return CLOSED;
  const thing: EmbedThing = {
    kind: "live",
    id: summary.shortId,
    page: `/live/${summary.shortId}`,
    title: summary.title ?? "",
    ...byOf(summary),
    poster: summary.thumbnail?.url ?? "",
    // The size of the picture is known only once it plays; streams are 16:9.
    width: 1280,
    height: 720,
  };
  switch (summary.status) {
    case "STREAM_STATUS_UPCOMING":
    case 1:
      return {
        state: "upcoming",
        thing,
        ...(summary.scheduledAt ? { startsAt: summary.scheduledAt } : {}),
      };
    case "STREAM_STATUS_LIVE":
    case 2: {
      const { playback } = stream;
      if (!playback?.hlsUrl && !playback?.whepUrl) return CLOSED;
      return {
        state: "live",
        thing,
        stream: {
          playback: {
            hlsUrl: playback.hlsUrl ?? "",
            whepUrl: playback.whepUrl ?? "",
            dvrGetUrl: playback.dvrGetUrl ?? "",
            dvrWindowSeconds: playback.dvrWindowSeconds ?? 0,
            token: playback.token ?? "",
            hasLowerQualities: playback.hasLowerQualities ?? false,
          },
          startedAtMs: Date.parse(summary.startedAt ?? "") || Date.now(),
          lowLatency: summary.lowLatency ?? false,
          reportIntervalSeconds: stream.reportIntervalSeconds || 15,
        },
      };
    }
    case "STREAM_STATUS_ENDED":
    case 3: {
      const ended: Embed = { state: "ended", thing };
      return stream.archiveVideoId ? { archive: stream.archiveVideoId, ended } : ended;
    }
    default:
      return CLOSED;
  }
}

/** The kinds other sites may play: their pages here, their embed pages, and who answers for them. */
const KINDS = {
  video: {
    pages: "/watch/",
    embed: "/embed/watch/",
    rpc: "tokuly.video.v1.VideoService/GetVideo",
    ask: (videoId: string) => ({ videoId }),
    read: videoOf as (answer: never) => Embed,
  },
  short: {
    pages: "/shorts/",
    embed: "/embed/shorts/",
    rpc: "tokuly.shorts.v1.ShortService/GetShort",
    ask: (shortId: string) => ({ shortId }),
    // A visitor does not get a short of an adults-only video at all.
    read: shortOf as (answer: never) => Embed,
  },
  live: {
    pages: "/live/",
    embed: "/embed/live/",
    rpc: "tokuly.live.v1.LiveStreamService/GetStream",
    ask: (streamId: string) => ({ streamId }),
    read: streamOf as (answer: never) => ReturnType<typeof streamOf>,
  },
} as const;

/** What a visitor's answer about a thing of `kind` says of playing it on other sites. */
export const readEmbed = (kind: EmbedKind, answer: unknown) => KINDS[kind].read(answer as never);

/** The embed page of a thing. */
export const embedPath = ({ kind, id }: Pick<EmbedThing, "kind" | "id">): string =>
  `${KINDS[kind].embed}${encodeURIComponent(id)}`;

/** Its own page. */
export const pagePath = ({ kind, id }: Pick<EmbedThing, "kind" | "id">): string =>
  `${KINDS[kind].pages}${encodeURIComponent(id)}`;

/** What a page's path names, if it is of a kind other sites may play. */
export function embedKindAt(pathname: string): { kind: EmbedKind; id: string } | undefined {
  for (const kind of ["video", "short", "live"] as const) {
    const { pages } = KINDS[kind];
    const id = pathname.startsWith(pages) && pathname.slice(pages.length).split("/")[0];
    if (id && /^[\w-]+$/.test(id)) return { kind, id };
  }
  return undefined;
}

/** Whether a refusal is about the asking (too many, or the API is down) and says nothing of the thing. */
export const answersLater = (status: number): boolean => status === 429 || status >= 500;

/** How long the server waits for the API. */
const TIMEOUT_MS = 1500;

/**
 * Asks the API, as a visitor without an account, whether other sites may play a thing, and reads what
 * they need for it. Never throws.
 */
export async function askEmbed(
  api: string,
  kind: EmbedKind,
  id: string,
  visitorAddress?: string,
): Promise<Embed> {
  const { rpc, ask } = KINDS[kind];
  let answer: Embed | { archive: string; ended: Embed };
  try {
    const response = await fetch(`${api}/${rpc}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        // The API counts visitors by address where it trusts this server as a proxy.
        ...(visitorAddress ? { "x-forwarded-for": visitorAddress } : {}),
      },
      body: JSON.stringify(ask(id)),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) return answersLater(response.status) ? { state: "unreachable" } : CLOSED;
    answer = readEmbed(kind, await response.json());
  } catch {
    return { state: "unreachable" };
  }
  if ("state" in answer) return answer;
  const recording = await askEmbed(api, "video", answer.archive, visitorAddress);
  return recording.state === "recording" ? recording : answer.ended;
}
