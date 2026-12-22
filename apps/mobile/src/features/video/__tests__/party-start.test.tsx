import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, video } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { StartPartySheet } from "../party/start-sheet";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), replace: jest.fn() } }));
/** Whether the person may not post publicly (under 16). */
let mockLimited = false;
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ user: { id: "me" }, publicPostingLimited: mockLimited }),
}));

const summary = create(video.VideoSummarySchema, {
  id: "v1",
  title: "夏祭り",
  durationSeconds: 60,
});

async function start() {
  const createParty = jest.fn(async (_: { allowGuests: boolean }) => ({}));
  jest.mocked(api).mockReturnValue({ service: () => ({ createParty }) } as never);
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
        <StartPartySheet visible onClose={() => {}} video={summary} position={() => 0} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  const guests = screen.queryByTestId("party-start-guests");
  await fireEvent.press(await screen.findByTestId("party-start"));
  await waitFor(() => expect(createParty).toHaveBeenCalled());
  return { offered: guests !== null, allowed: createParty.mock.calls[0]?.[0].allowGuests };
}

it("lets guests in unless the host turns it off", async () => {
  mockLimited = false;
  expect(await start()).toEqual({ offered: true, allowed: true });
});

it("offers no guests under 16", async () => {
  mockLimited = true;
  expect(await start()).toEqual({ offered: false, allowed: false });
});
