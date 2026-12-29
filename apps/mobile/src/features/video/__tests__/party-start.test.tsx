import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, video } from "@tokuly/api";
import { videoChoice } from "@tokuly/core/video";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { NewPartyFields, type PartyOf } from "../party/party-form";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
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

beforeEach(() => jest.clearAllMocks());

async function start(of: PartyOf | undefined) {
  const createParty = jest.fn(async (_: { allowGuests: boolean; videoId: string }) => ({
    session: create(video.PartySessionSchema, { party: { code: "abc" } }),
  }));
  const getHomeFeed = async () => ({ videos: [summary], nextPageToken: "" });
  jest.mocked(api).mockReturnValue({ service: () => ({ createParty, getHomeFeed }) } as never);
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
  await fireEvent.press(await screen.findByTestId("party-start"));
  await waitFor(() => expect(createParty).toHaveBeenCalled());
  const { allowGuests: allowed, videoId } = createParty.mock.calls[0]?.[0] ?? {};
  return { offered: guests !== null, allowed, videoId };
}

it("lets guests in unless the host turns it off", async () => {
  const of = { video: videoChoice(summary), position: () => 0 };
  expect(await start(of)).toEqual({ offered: true, allowed: true, videoId: "v1" });
  // The party takes the place of the video it was started beside.
  await waitFor(() => expect(router.push).toHaveBeenCalledWith("/party/abc"));
  expect(router.back).toHaveBeenCalledTimes(1);
});

it("has the video picked first when it is not opened beside one", async () => {
  expect(await start(undefined)).toEqual({ offered: true, allowed: true, videoId: "v1" });
  await waitFor(() => expect(router.push).toHaveBeenCalledWith("/party/abc"));
  expect(router.back).not.toHaveBeenCalled();
});
