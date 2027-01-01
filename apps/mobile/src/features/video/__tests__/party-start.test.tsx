import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, geo, video } from "@tokuly/api";
import { videoChoice } from "@tokuly/core/video";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { NewPartyFields, type PartyOf } from "../party/party-form";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/map/fresh-fix", () => ({ reportFreshFix: async () => null }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ user: { id: "me" } }),
}));

const summary = create(video.VideoSummarySchema, {
  id: "v1",
  title: "夏祭り",
  durationSeconds: 60,
});

let sharePostsOnMap = false;
beforeEach(() => {
  jest.clearAllMocks();
  sharePostsOnMap = false;
});

async function start(of: PartyOf | undefined, choose = async () => {}) {
  const createParty = jest.fn(
    async (_: { allowGuests: boolean; videoId: string; onMap: boolean }) => ({
      session: create(video.PartySessionSchema, { party: { code: "abc" } }),
    }),
  );
  const getHomeFeed = async () => ({ videos: [summary], nextPageToken: "" });
  const getSettings = async () => ({ settings: { privacy: { sharePostsOnMap } } });
  const getMyLocation = async () => ({ postedPlace: geo.PostedPlace.READY });
  const service = () => ({ createParty, getHomeFeed, getSettings, getMyLocation });
  jest.mocked(api).mockReturnValue({ service } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: {} } as never,
  });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, right: 0, bottom: 0, left: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <NewPartyFields of={of} onDone={() => {}} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  const guests = screen.queryByTestId("party-start-guests");
  if (!of) await fireEvent.press(await screen.findByTestId("pick-video"));
  await choose();
  await fireEvent.press(await screen.findByTestId("party-start"));
  await waitFor(() => expect(createParty).toHaveBeenCalled());
  const { allowGuests: allowed, videoId, onMap } = createParty.mock.calls[0]?.[0] ?? {};
  return { offered: guests !== null, allowed, videoId, onMap };
}

it("lets guests in unless the host turns it off", async () => {
  const of = { video: videoChoice(summary), position: () => 0 };
  expect(await start(of)).toMatchObject({ offered: true, allowed: true, videoId: "v1" });
  // The party takes the place of the video it was started beside.
  await waitFor(() => expect(router.push).toHaveBeenCalledWith("/party/abc"));
  expect(router.back).toHaveBeenCalledTimes(1);
});

it("has the video picked first when it is not opened beside one", async () => {
  expect(await start(undefined)).toMatchObject({ offered: true, allowed: true, videoId: "v1" });
  await waitFor(() => expect(router.push).toHaveBeenCalledWith("/party/abc"));
  expect(router.back).not.toHaveBeenCalled();
});

it("is where its host is unless they switch that off, and nowhere while the setting is off", async () => {
  const of = { video: videoChoice(summary), position: () => 0 };
  expect((await start(of)).onMap).toBe(false);
  expect(screen.queryByTestId("on-the-map")).toBeNull();
  await screen.unmount();

  sharePostsOnMap = true;
  const ready = () =>
    waitFor(() => expect(screen.getByTestId("on-the-map").props.value).toBe(true));
  expect((await start(of, async () => void (await ready()))).onMap).toBe(true);
  await screen.unmount();

  const off = async () => {
    await ready();
    await fireEvent(screen.getByTestId("on-the-map"), "valueChange", false);
  };
  expect((await start(of, off)).onMap).toBe(false);
});
