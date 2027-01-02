import { type QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { create, fromDate, video } from "@tokuly/api";
import { router, useLocalSearchParams } from "expo-router";
import { act, fireEvent, screen } from "expo-router/testing-library";
import { useEffect } from "react";
import { Text } from "react-native";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { follow, page, renderApp } from "#/testing/app-layouts";
import { testQueryClient } from "#/testing/query";
import { PartyScreen } from "../party/party-screen";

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
jest.mock("expo-video", () => {
  const player = { addListener: () => ({ remove: () => {} }), play: () => {}, pause: () => {} };
  return { VideoView: () => null, useVideoPlayer: () => player };
});
jest.mock("#/platform/film-hold", () => ({ holdFilm: () => () => {} }));

/** The videos whose page is there, and with it its player, which plays on under any other page. */
const playing = new Set<string>();
function VideoPage() {
  const { videoId } = useLocalSearchParams<{ videoId: string }>();
  useEffect(() => {
    playing.add(videoId);
    return () => void playing.delete(videoId);
  }, [videoId]);
  return <Text>the video</Text>;
}

const party = () =>
  create(video.PartySchema, {
    id: "p1",
    code: "abc",
    video: { id: "v1", shortId: "film", title: "夏祭り", durationSeconds: 60 },
    memberCount: 1,
    playback: { sequence: 1n, updatedAt: fromDate(new Date()) },
  });
/** Who has a seat walks straight in; who has none stands at the door. */
let seated: boolean;
let client: QueryClient;
let getPathname: () => string;
beforeEach(async () => {
  playing.clear();
  client = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  useSessionStore.setState({ state: { status: "signedIn", sessionId: "s", me: {} } as never });
  const self = { id: "m1", name: "はる", role: video.PartyRole.MEMBER, user: { id: "u1" } };
  const session = () =>
    create(video.PartySessionSchema, {
      party: party(),
      self,
      members: [self],
      realtimeTopic: "party:p1",
      serverTime: fromDate(new Date()),
    });
  jest.mocked(api).mockReturnValue({
    service: () => ({
      previewParty: async () =>
        create(video.PreviewPartyResponseSchema, { party: party(), host: self }),
      getParty: async () => ({ session: seated ? session() : undefined }),
      joinParty: async () => ({ session: session() }),
      heartbeatParty: async () => ({ memberCount: 1 }),
      leaveParty: async () => ({}),
      listLibrary: async () => ({}),
      getVideo: async () => ({ video: create(video.VideoSchema, { summary: party().video }) }),
    }),
  } as never);
  ({ getPathname } = await renderApp({
    "watch/[videoId]": VideoPage,
    "chat/[id]/index": page("a talk"),
    "party/[code]": () => (
      <QueryClientProvider client={client}>
        <PartyScreen code="abc" />
      </QueryClientProvider>
    ),
  }));
});

it.each([
  ["a video's page", ["watch/film"], "/map"],
  ["a talk that was opened over one", ["watch/film", "chat/c1"], "/chat/c1"],
  ["a video's page that was opened from a talk", ["chat/c1", "watch/film"], "/chat/c1"],
  ["two of them", ["watch/other", "watch/film"], "/map"],
])("whose link is opened over %s plays alone", async (_, under, before) => {
  seated = true;
  for (const path of under) await follow(`tokuly://${path}`);
  expect(playing.has("film")).toBe(true);
  await follow("tokuly://party/abc");
  expect(await screen.findByTestId("party-room")).toBeOnTheScreen();
  expect([...playing]).toEqual([]);
  expect(getPathname()).toBe("/party/abc");
  await act(async () => router.back());
  expect(getPathname()).toBe(before);
});

it("leaves the video to whoever only looks at the invitation, until they join", async () => {
  seated = false;
  await follow("tokuly://watch/film");
  await follow("tokuly://party/abc");
  await screen.findByTestId("invitation-join");
  expect([...playing]).toEqual(["film"]);
  await act(async () => router.back());
  expect(getPathname()).toBe("/watch/film");

  await follow("tokuly://party/abc");
  await fireEvent.press(await screen.findByTestId("invitation-join"));
  expect(await screen.findByTestId("party-room")).toBeOnTheScreen();
  expect([...playing]).toEqual([]);
});
