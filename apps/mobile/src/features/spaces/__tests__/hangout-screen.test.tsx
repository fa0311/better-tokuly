import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, spaces } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { answerNextConfirm } from "#/testing/overlays";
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
    listRoomInvites: async () => ({ invites: [] }),
    inviteToHangout: async (request: object) => {
      sent.push(request);
      return { hangout: HANGOUT, invitedCount: 1 };
    },
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: { user: user("me") } },
  } as never);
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
  await fireEvent.press(await screen.findByTestId("invite-friend-aoi"));
  // A member already in is not to be picked again.
  expect(screen.getByTestId("invite-friend-me")).toBeDisabled();
  // The list of links, with their limits, and back to the friends.
  await fireEvent.press(screen.getByTestId("invite-all"));
  expect(await screen.findByTestId("invite-links")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("invite-back"));
  await fireEvent.press(screen.getByTestId("invite-send"));

  await waitFor(() => expect(sent).toEqual([{ hangoutId: "h1", userIds: ["aoi"] }]));
});

it("the owner hands a hangout over, takes a member out and an invitation back", async () => {
  const asked: string[] = [];
  const { MEMBER, INVITED } = spaces.HangoutMemberState;
  const hangout = create(spaces.HangoutSchema, {
    id: "h1",
    name: "いつメン",
    owner: user("me"),
    memberCount: 2,
    members: [
      { user: user("me"), state: MEMBER, owner: true },
      { user: user("aoi"), state: MEMBER },
      { user: user("ren"), state: INVITED, invitedById: "aoi" },
    ],
    viewer: { state: MEMBER, owner: true, canInvite: true },
  });
  const service = {
    getSpacesConfig: async () => ({ config: { audioEnabled: true } }),
    getHangout: async () => ({ hangout }),
    transferHangout: async ({ userId }: { userId: string }) => {
      asked.push(`transfer:${userId}`);
      return { hangout };
    },
    removeHangoutMember: async ({ userId }: { userId: string }) => {
      asked.push(`remove:${userId}`);
      return { hangout };
    },
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: { user: user("me") } },
  } as never);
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

  // Nothing to do about oneself.
  await screen.findByTestId("person-aoi-menu");
  expect(screen.queryByTestId("person-me-menu")).toBeNull();
  answerNextConfirm(true);
  await fireEvent.press(screen.getByTestId("person-aoi-menu"));
  await fireEvent.press(await screen.findByTestId("sheet-give-owner"));
  await waitFor(() => expect(asked).toEqual(["transfer:aoi"]));
  answerNextConfirm(true);
  await fireEvent.press(screen.getByTestId("person-aoi-menu"));
  await fireEvent.press(await screen.findByTestId("sheet-remove"));
  await waitFor(() => expect(asked).toEqual(["transfer:aoi", "remove:aoi"]));
  await fireEvent.press(screen.getByTestId("person-ren-menu"));
  await fireEvent.press(await screen.findByTestId("sheet-withdraw"));
  await waitFor(() => expect(asked[2]).toBe("remove:ren"));
});
