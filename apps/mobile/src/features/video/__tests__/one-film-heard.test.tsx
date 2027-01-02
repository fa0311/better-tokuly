import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { create, fromDate, live, video } from "@tokuly/api";
import { router, useLocalSearchParams } from "expo-router";
import { act, screen } from "expo-router/testing-library";
import type { ReactNode } from "react";
import { WatchLiveScreen } from "#/features/live/watch-screen";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { follow, page, renderApp } from "#/testing/app-layouts";
import { testQueryClient } from "#/testing/query";
import { PartyScreen } from "../party/party-screen";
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
}
const mockPlayers = new Set<MockPlayer>();
jest.mock("expo-video", () => {
  const { useEffect, useState } = require("react");
  const uriOf = (source: { uri?: string } | null) => source?.uri;
  const make = (source: { uri?: string } | null) => {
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
      play: () => turn(true),
      pause: () => turn(false),
      replaceAsync: async (next: { uri?: string } | null) => {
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
    useVideoPlayer: (source: { uri?: string } | null, setup?: (player: unknown) => void) => {
      const [player] = useState(() => {
        const made = make(source);
        setup?.(made);
        return made;
      });
      useEffect(() => {
        mockPlayers.add(player);
        return () => void mockPlayers.delete(player);
      }, [player]);
      return player;
    },
  };
});
const filmOf = ({ uri = "" }: MockPlayer) => /(party|film|other|stream)/.exec(uri)?.[1] ?? "none";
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
    playback: archived ? undefined : { hlsUrl: "https://media.example/stream/index.m3u8" },
    archiveVideoId: archived ? "stream" : "",
    chat: { enabled: true },
    reportIntervalSeconds: 15,
  });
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
          playback: { hlsUrl: `https://media.example/${videoId}/master.m3u8` },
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
  }));
});

const PAGES = {
  party: ["tokuly://party/abc", "party-room"],
  film: ["tokuly://watch/film", "watch-screen"],
  other: ["tokuly://watch/other", "watch-screen"],
  stream: ["tokuly://live/stream", "live-room"],
} as const;
type Film = keyof typeof PAGES;
/** Opens a film's page over what is there, until its film runs. */
async function open(film: Film) {
  const [link, place] = PAGES[film];
  await follow(link);
  await screen.findByTestId(place);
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
