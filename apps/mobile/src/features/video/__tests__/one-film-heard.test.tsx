import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { create, fromDate, live, media, moments, notes, shorts, social, video } from "@tokuly/api";
import { mapKeys } from "@tokuly/core/map";
import { momentKeys, vlogKeys } from "@tokuly/core/moments/keys";
import { storyKeys } from "@tokuly/core/stories";
import { router, useLocalSearchParams } from "expo-router";
import { act, fireEvent, screen } from "expo-router/testing-library";
import { type ReactNode, useState } from "react";
import { Text } from "react-native";
import { ClipEditorScreen } from "#/features/live/clip-editor";
import { ClipScreen } from "#/features/live/clip-screen";
import { WatchLiveScreen } from "#/features/live/watch-screen";
import { useTrimmer } from "#/features/media/trim-screen";
import { MediaViewer } from "#/features/media/viewer";
import { DayVlogs } from "#/features/moments/day";
import { VlogDetailScreen } from "#/features/moments/vlog/detail-screen";
import { useSessionStore } from "#/features/session/store";
import { SharedShortScreen } from "#/features/shorts/shared-short-screen";
import { useShortsSound } from "#/features/shorts/sound";
import { StoryViewerScreen, VlogViewerScreen } from "#/features/stories/viewer-screen";
import { api } from "#/lib/api";
import { follow, page, renderApp } from "#/testing/app-layouts";
import { testQueryClient } from "#/testing/query";
import { PartyScreen } from "../party/party-screen";
import { VideoEditorScreen } from "../studio/video-editor-screen";
import { WatchScreen } from "../watch-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => undefined,
}));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: () => () => {},
    subscribe: () => ({ release: () => {} }),
    start: () => {},
  }),
}));
jest.mock("#/platform/device", () => ({ deviceId: async () => "install-1" }));
jest.mock("#/platform/film-hold", () => ({ holdFilm: () => () => {} }));

/** The device's players: each there for as long as what it was made in, by the address it plays. */
interface MockPlayer {
  uri?: string;
  playing: boolean;
  muted: boolean;
  play(): void;
  pause(): void;
  end(): void;
}
type MockSource = string | { uri?: string } | null;
const mockPlayers = new Set<MockPlayer>();
jest.mock("expo-video", () => {
  const { useEffect, useState } = require("react");
  const uriOf = (source: MockSource) => (typeof source === "string" ? source : source?.uri);
  const make = (source: MockSource) => {
    const listeners = new Map<string, Set<(payload: unknown) => void>>();
    const turn = (playing: boolean) => {
      if (player.playing === playing || (playing && !player.uri)) return;
      player.playing = playing;
      for (const tell of [...(listeners.get("playingChange") ?? [])]) tell({ isPlaying: playing });
    };
    const player = {
      uri: uriOf(source),
      playing: false,
      muted: false,
      currentTime: 0,
      playbackRate: 1,
      status: "readyToPlay",
      availableSubtitleTracks: [],
      /** The device's word that it has loaded. */
      ready: () => {
        for (const tell of [...(listeners.get("statusChange") ?? [])])
          tell({ status: "readyToPlay" });
      },
      play: () => turn(true),
      pause: () => turn(false),
      /** It has come to its end. */
      end: () => {
        turn(false);
        for (const tell of [...(listeners.get("playToEnd") ?? [])]) tell(undefined);
      },
      replaceAsync: async (next: MockSource) => {
        turn(false);
        player.uri = uriOf(next);
      },
      addListener: (event: string, listener: (payload: unknown) => void) => {
        const those = listeners.get(event) ?? new Set();
        listeners.set(event, those.add(listener));
        return { remove: () => those.delete(listener) };
      },
    };
    return player;
  };
  return {
    VideoView: () => null,
    useVideoPlayer: (source: MockSource, setup?: (player: unknown) => void) => {
      const [player] = useState(() => {
        const made = make(source);
        setup?.(made);
        return made;
      });
      useEffect(() => {
        mockPlayers.add(player);
        // Heard by whoever listens once all of it is there.
        if (player.uri) queueMicrotask(player.ready);
        return () => void mockPlayers.delete(player);
      }, [player]);
      return player;
    },
  };
});
const filmOf = ({ uri = "" }: MockPlayer) =>
  /(party|film|other|stream|clip|short|story|vlog|photo|cut)/.exec(uri)?.[1] ?? "none";
const running = () => [...mockPlayers].filter(({ playing }) => playing);
const heard = () =>
  running()
    .filter(({ muted }) => !muted)
    .map(filmOf);
const player = (film: string) => [...mockPlayers].find((each) => filmOf(each) === film);

const summaryOf = (id: string) => ({
  id,
  shortId: id,
  title: id,
  durationSeconds: 600,
  status: video.VideoStatus.PUBLISHED,
  channel: { id: "c1", handle: "natsu", name: "なつ" },
});
const streamOf = (archived: boolean) =>
  create(live.StreamSchema, {
    summary: {
      id: "s1",
      shortId: "stream",
      title: "雑談",
      status: archived ? live.StreamStatus.ENDED : live.StreamStatus.LIVE,
      channel: { id: "c1", name: "ミナ" },
    },
    playback: archived
      ? undefined
      : {
          hlsUrl: "https://media.example/stream/index.m3u8",
          dvrUrl: "https://media.example/cut/index.m3u8",
        },
    archiveVideoId: archived ? "stream" : "",
    chat: { enabled: true },
    reportIntervalSeconds: 15,
  });
/** What the talk or the note has to look at. */
const attached = create(media.AttachmentSchema, {
  assetId: "a1",
  kind: media.AssetKind.VIDEO,
  status: media.AssetStatus.READY,
  video: { mp4Url: "https://media.example/photo.mp4" },
});
/** A page with a film among its pictures, in the viewer once it is pressed. */
function WithPictures() {
  const [at, setAt] = useState<number>();
  return (
    <>
      <Text onPress={() => setAt(0)}>look</Text>
      <MediaViewer
        attachments={[attached]}
        index={at}
        said={() => undefined}
        onClose={() => setAt(undefined)}
      />
      {at !== undefined && <Text onPress={() => setAt(undefined)}>looked</Text>}
    </>
  );
}
/** A page that has a picked video cut to length, as every composer does. */
function WithTrimmer() {
  const { trim, element } = useTrimmer();
  const picked = {
    uri: "file:///cut.mov",
    kind: "video",
    name: "cut.mov",
    contentType: "video/quicktime",
    duration: 240,
  } as const;
  return (
    <>
      <Text onPress={() => void trim(picked, 60)}>trim</Text>
      {element}
    </>
  );
}
const clip = create(live.ClipSchema, {
  id: "k1",
  shortId: "k1",
  title: "名場面",
  status: live.ClipStatus.READY,
  playback: { hlsUrl: "https://media.example/clip.m3u8" },
});
const short = create(shorts.ShortSchema, {
  id: "sh1",
  shortId: "sh1",
  caption: "ショート",
  channel: { name: "ch" },
  playback: { mp4Url: "https://media.example/short.mp4" },
});
const vlog = create(moments.VlogSchema, {
  id: "vl1",
  author: { id: "u2", handle: "mio", displayName: "みお" },
  video: { mp4Url: "https://media.example/vlog.mp4" },
  postedAt: fromDate(new Date()),
  date: "2027-01-02",
});
/** A friend's row of today: a film, and nothing beside it. */
function seedStories({ photoFirst = false } = {}) {
  const pages = (given: object) => ({ pages: [given], pageParams: [""] });
  client.setQueryData(momentKeys.today, create(moments.GetTodayResponseSchema));
  client.setQueryData(momentKeys.friends, pages({ moments: [] }));
  client.setQueryData(vlogKeys.friends, pages({ vlogs: [] }));
  client.setQueryDefaults(vlogKeys.days, { initialData: [] });
  client.setQueryData(mapKeys.friends, [create(social.FriendSchema, { user: { id: "friend" } })]);
  client.setQueryData(storyKeys.tray, [
    create(notes.StoryReelSchema, {
      user: { id: "friend" },
      stories: [
        {
          id: "st1",
          owner: { id: "friend" },
          items: [
            ...(photoFirst
              ? [
                  {
                    content: {
                      case: "media" as const,
                      value: { image: { url: "https://media.example/still.webp" } },
                    },
                  },
                ]
              : []),
            {
              content: {
                case: "media",
                value: {
                  kind: media.AssetKind.VIDEO,
                  video: { mp4Url: "https://media.example/story.mp4" },
                },
              },
            },
          ],
        },
      ],
    }),
  ]);
}
/** What the party was told of its film by this member, who hosts it. */
const told = jest.fn();
let archived: boolean;
let client: QueryClient;
let getPathname: () => string;
beforeEach(async () => {
  mockPlayers.clear();
  told.mockClear();
  archived = false;
  client = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  useSessionStore.setState({ state: { status: "signedIn", sessionId: "s", me: {} } as never });
  useShortsSound.setState({ muted: false, read: true });
  seedStories();
  const self = { id: "m1", name: "はる", role: video.PartyRole.HOST, user: { id: "u1" } };
  const session = () =>
    create(video.PartySessionSchema, {
      party: {
        id: "p1",
        code: "abc",
        video: summaryOf("party"),
        memberCount: 1,
        playback: { sequence: 1n, playing: true, rate: 1, updatedAt: fromDate(new Date()) },
      },
      self,
      members: [self],
      realtimeTopic: "party:p1",
      serverTime: fromDate(new Date()),
    });
  jest.mocked(api).mockReturnValue({
    service: () => ({
      previewParty: async () =>
        create(video.PreviewPartyResponseSchema, { party: session().party, host: self }),
      getParty: async () => ({ session: session() }),
      heartbeatParty: async () => ({ memberCount: 1 }),
      leaveParty: async () => ({}),
      setPartyPlayback: async (request: unknown) => {
        told(request);
        return {};
      },
      listLibrary: async () => ({}),
      getVideo: async ({ videoId }: { videoId: string }) => ({
        video: create(video.VideoSchema, {
          summary: summaryOf(videoId),
          playback: {
            hlsUrl: `https://media.example/${videoId}/master.m3u8`,
            durationSeconds: 600,
          },
          viewer: { isOwner: videoId === "cut" },
        }),
      }),
      listRelatedVideos: async () => ({ videos: [] }),
      startPlayback: async () => ({ sessionId: "s1", reportIntervalSeconds: 10, viewCount: 1n }),
      reportPlayback: async () => ({ viewCount: 1n }),
      batchGetEngagement: async () => ({ engagements: [] }),
      getStream: async () => ({ stream: streamOf(archived) }),
      listChatMessages: async () => ({ messages: [] }),
      listBlockedUsers: async () => ({ users: [] }),
      listComments: async () => ({ comments: [], page: {} }),
      listTopSupporters: async () => ({ supporters: [] }),
      listClips: async () => ({ clips: [], page: {} }),
      getClip: async () => ({ clip }),
      getShort: async () => ({ short }),
      getForYouFeed: async () => ({ items: [] }),
      getVlog: async () => ({ vlog }),
      listMyChannels: async () => ({ channels: [] }),
      markStoryViewed: async () => ({}),
      getGiftTiers: async () => ({ tiers: [] }),
      reportWatching: async () => ({
        viewerCount: 1n,
        status: live.StreamStatus.LIVE,
        reportIntervalSeconds: 15,
      }),
    }),
  } as never);
  const asked = (children: ReactNode) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  ({ getPathname } = await renderApp({
    "watch/[videoId]": () => {
      const { videoId } = useLocalSearchParams<{ videoId: string }>();
      return asked(<WatchScreen key={videoId} videoId={videoId} params={{}} />);
    },
    "live/[id]": () => asked(<WatchLiveScreen streamId="stream" />),
    "party/[code]": () => asked(<PartyScreen code="abc" />),
    "chat/[id]/index": page("a talk"),
    "notes/[id]": WithPictures,
    "notes/drafts": WithTrimmer,
    "lookback/[date]": () => asked(<DayVlogs date="2027-01-02" vlogs={[vlog]} />),
    "live/clips/new": () => {
      const { stream = "", video = "" } = useLocalSearchParams<Record<string, string>>();
      return asked(<ClipEditorScreen streamId={stream} videoId={video} at={0} />);
    },
    "studio/videos/[videoId]": () => asked(<VideoEditorScreen />),
    "clip/[id]": () => asked(<ClipScreen clipId="k1" />),
    "shorts/shared/[id]": () => asked(<SharedShortScreen id="sh1" />),
    "stories/of/[userId]": () => asked(<StoryViewerScreen userId="friend" />),
    "vlog/[id]": () => asked(<VlogDetailScreen />),
    "vlog/play": () => {
      const { day = "" } = useLocalSearchParams<{ day: string }>();
      return asked(<VlogViewerScreen list={{ of: "day", date: day }} />);
    },
  }));
});

const PAGES = {
  party: ["tokuly://party/abc", "party-room"],
  film: ["tokuly://watch/film", "watch-screen"],
  other: ["tokuly://watch/other", "watch-screen"],
  stream: ["tokuly://live/stream", "live-room"],
  clip: ["tokuly://clip/k1", "clip-player"],
  short: ["tokuly://shorts/shared/sh1", "shorts-feed"],
  story: ["tokuly://stories/of/friend", "story-viewer"],
  vlog: ["tokuly://vlog/vl1", "vlog-clip"],
} as const;
type Film = keyof typeof PAGES;
/** Opens a film's page over what is there, until its film runs. */
async function open(film: Film) {
  const [link, place] = PAGES[film];
  await follow(link);
  const shown = await screen.findByTestId(place);
  if (film === "short")
    await fireEvent(shown, "layout", { nativeEvent: { layout: { width: 320, height: 640 } } });
  await act(async () => jest.advanceTimersByTimeAsync(1500));
  expect(running().map(filmOf)).toContain(film);
}
const back = () =>
  act(async () => {
    router.back();
    await jest.advanceTimersByTimeAsync(1500);
  });

it.each<[Film, Film]>([
  ["party", "film"],
  ["stream", "party"],
  ["party", "stream"],
  ["film", "other"],
  ["film", "stream"],
  ["clip", "film"],
  ["party", "clip"],
  ["party", "short"],
  ["party", "story"],
  ["film", "story"],
  ["party", "vlog"],
])("the film in front alone is heard: %s, then %s over it, and back", async (under, over) => {
  await open(under);
  expect(heard()).toEqual([under]);
  await open(over);
  expect(heard()).toEqual([over]);
  await back();
  expect(heard()).toEqual([under]);
});

it("is the party's again in step, and the party was told nothing: it never stopped", async () => {
  await open("party");
  const ours = player("party");
  const paused = jest.spyOn(ours as MockPlayer, "pause");
  await open("film");
  expect(ours).toMatchObject({ playing: true, muted: true });
  await back();
  expect(getPathname()).toBe("/party/abc");
  expect(heard()).toEqual(["party"]);
  expect(paused).not.toHaveBeenCalled();
  expect(told).not.toHaveBeenCalled();
});

it("has a video of one's own wait meanwhile, and leaves one that was stopped as it was", async () => {
  await open("film");
  await open("stream");
  expect(running().map(filmOf)).toEqual(["stream"]);
  await back();
  expect(heard()).toEqual(["film"]);
  await act(async () => player("film")?.pause());
  await open("stream");
  await back();
  expect(running()).toEqual([]);
});

it("does not let a video start under another film when it has loaded only then", async () => {
  await open("film");
  await act(async () => player("film")?.pause());
  await open("stream");
  // The device's word that it has what it needs to play.
  await act(async () => player("film")?.play());
  expect(running().map(filmOf)).toEqual(["stream"]);
  await back();
  expect(heard()).toEqual(["film"]);
});

it("is the same one still under a page without a film", async () => {
  await open("party");
  await follow("tokuly://chat/c1");
  expect(heard()).toEqual(["party"]);
});

it("has an archive of a stream wait as a video does", async () => {
  archived = true;
  await open("stream");
  await open("film");
  expect(running().map(filmOf)).toEqual(["film"]);
  await back();
  expect(heard()).toEqual(["stream"]);
});

it("is the one in the viewer of a page's pictures while that is open, and the party's again after", async () => {
  await open("party");
  await follow("tokuly://notes/n1");
  await fireEvent.press(screen.getByText("look"));
  await act(async () => jest.advanceTimersByTimeAsync(1500));
  expect(running().map(filmOf)).toContain("photo");
  expect(heard()).toEqual(["photo"]);
  await fireEvent.press(screen.getByText("looked"));
  expect(getPathname()).toBe("/notes/n1");
  expect(heard()).toEqual(["party"]);
});

it("is the one under a short or a story that the person has made silent", async () => {
  await open("party");
  useShortsSound.setState({ muted: true });
  await open("short");
  expect(heard()).toEqual(["party"]);
  await back();
  await open("story");
  await fireEvent.press(screen.getByLabelText("音を消す"));
  expect(heard()).toEqual(["party"]);
});

it("has the sound through all of a friend's stories, a photo between films too", async () => {
  await open("party");
  seedStories({ photoFirst: true });
  await follow("tokuly://stories/of/friend");
  expect(await screen.findByTestId("story-picture")).toBeOnTheScreen();
  expect(heard()).toEqual([]);
  expect(player("party")?.playing).toBe(true);
  await back();
  expect(heard()).toEqual(["party"]);
});

/** The player's own controls are the platform's: the press on them that starts the film. */
const pressPlay = () =>
  act(async () => {
    for (const each of [...mockPlayers].filter((one) => filmOf(one) === "cut").slice(-1))
      each.play();
  });
const EDITORS: Record<string, [link: string, start: () => Promise<void>]> = {
  "a clip cut out of a video": [
    "tokuly://live/clips/new?video=cut",
    async () => void (await fireEvent.press(await screen.findByTestId("clip-play"))),
  ],
  "a clip cut out of a stream": [
    "tokuly://live/clips/new?stream=stream",
    async () => void (await screen.findByTestId("clip-editor")),
  ],
  "a video in the studio": [
    "tokuly://studio/videos/cut",
    async () => {
      await screen.findByTestId("editor-tab-details");
      await pressPlay();
    },
  ],
  "a frame for a thumbnail": [
    "tokuly://studio/videos/cut",
    async () => {
      await fireEvent.press(await screen.findByTestId("thumbnail-pick"));
      await screen.findByTestId("thumbnail-frame-sheet");
      await pressPlay();
    },
  ],
};

it.each(Object.keys(EDITORS))("is the person's own in an editor: %s", async (editor) => {
  const [link, start] = EDITORS[editor] as (typeof EDITORS)[string];
  await open("party");
  await follow(link);
  await start();
  await act(async () => jest.advanceTimersByTimeAsync(1500));
  expect(heard()).toEqual(["cut"]);
  expect(player("party")?.playing).toBe(true);
  // It waits in its turn.
  await open("film");
  expect(running().map(filmOf).sort()).toEqual(["film", "party"]);
  expect(heard()).toEqual(["film"]);
  await back();
  expect(heard()).toEqual(["cut"]);
  await back();
  expect(heard()).toEqual(["party"]);
});

it("is the one being cut to length, until it is", async () => {
  await open("film");
  await follow("tokuly://notes/drafts");
  expect(heard()).toEqual(["film"]);
  await fireEvent.press(screen.getByText("trim"));
  await screen.findByTestId("trim-screen");
  expect(running().map(filmOf)).toEqual(["cut"]);
  expect(heard()).toEqual(["cut"]);
  await fireEvent.press(screen.getByText("やめる"));
  expect(heard()).toEqual(["film"]);
});

it("is the one of a whole day's vlogs, until they are through", async () => {
  client.setQueryData(vlogKeys.day("2027-01-02"), [vlog]);
  await open("party");
  await follow("tokuly://lookback/2027-01-02");
  expect(heard()).toEqual(["party"]);
  await fireEvent.press(screen.getByTestId("vlog-play-day"));
  await act(async () => jest.advanceTimersByTimeAsync(1500));
  expect(heard()).toEqual(["vlog"]);
  await act(async () => {
    player("vlog")?.end();
    await jest.advanceTimersByTimeAsync(1500);
  });
  expect(heard()).toEqual(["party"]);
});
