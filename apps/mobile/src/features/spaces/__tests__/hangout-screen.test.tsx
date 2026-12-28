import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, spaces } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { HangoutScreen } from "../hangout-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn() },
  Stack: { Screen: () => null },
}));
jest.mock("expo-crypto", () => ({ randomUUID: () => "nonce-1" }));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({
    onFrame: () => () => {},
    subscribe: () => ({ release: () => {} }),
    start: () => {},
  }),
}));
jest.mock("livekit-client", () => ({
  RoomEvent: new Proxy({}, { get: (_target, name) => String(name) }),
  DisconnectReason: {},
}));
jest.mock("#/lib/livekit", () => ({ openRoom: jest.fn(), closeRoom: jest.fn() }));

const user = (id: string) => ({ id, handle: id, displayName: id.toUpperCase() });

const HANGOUT = create(spaces.HangoutSchema, {
  id: "h1",
  name: "いつメン",
  emoji: "🛋️",
  owner: user("me"),
  members: [{ user: user("me"), state: spaces.HangoutMemberState.MEMBER, owner: true }],
  viewer: { state: spaces.HangoutMemberState.MEMBER, owner: true, canInvite: true },
});

it("invites friends from the hangout's menu", async () => {
  const sent: unknown[] = [];
  const service = {
    getSpacesConfig: async () => ({ config: { audioEnabled: true } }),
    getHangout: async () => ({ hangout: HANGOUT }),
    listFriends: async () => ({ friends: [{ user: user("aoi") }, { user: user("me") }] }),
    inviteToHangout: async (request: object) => {
      sent.push(request);
      return { hangout: HANGOUT };
    },
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 720 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <HangoutScreen hangoutId="h1" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

  await fireEvent.press(await screen.findByTestId("hangout-menu"));
  expect(screen.getByText("たまり場の設定")).toBeTruthy();
  expect(screen.getByText("たまり場をなくす")).toBeTruthy();
  await fireEvent.press(screen.getByText("ともだちをさそう"));
  await fireEvent.press(await screen.findByTestId("hangout-invite-aoi"));
  // A member already in is not to be picked again.
  expect(screen.getByTestId("hangout-invite-me")).toBeDisabled();
  await fireEvent.press(screen.getByTestId("hangout-invite-confirm"));

  await waitFor(() => expect(sent).toEqual([{ hangoutId: "h1", userIds: ["aoi"] }]));
});
