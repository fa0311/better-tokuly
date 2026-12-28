import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, create, roomInvites } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { inviteIn } from "#/features/session/routing";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { screenFor } from "#/seams/links";
import { testQueryClient } from "#/testing/query";
import { RoomInviteScreen } from "../room-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn() },
  Link: ({ children }: { children: ReactNode }) => children,
}));

const { RoomKind } = roomInvites;
const inviter = { id: "aoi", handle: "aoi", displayName: "あおい" };
const joinRoomByInvite = jest.fn();

async function show(
  answer: Parameters<typeof create<typeof roomInvites.PreviewRoomInviteResponseSchema>>[1] | Error,
  status = "signedIn",
) {
  useSessionStore.setState({ state: { status } as never });
  const previewRoomInvite = async () => {
    if (answer instanceof Error) throw answer;
    return create(roomInvites.PreviewRoomInviteResponseSchema, answer);
  };
  jest
    .mocked(api)
    .mockReturnValue({ service: () => ({ previewRoomInvite, joinRoomByInvite }) } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <RoomInviteScreen code="Ab12Cd34Ef56Gh78" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

afterEach(() => jest.clearAllMocks());

it("opens for a room's link, also signed out", () => {
  const path = screenFor("/join/room/Ab12Cd34Ef56Gh78");
  expect(path).toBe("/room-invite/Ab12Cd34Ef56Gh78");
  expect(inviteIn(path ?? "")).toEqual({ to: "room", code: "Ab12Cd34Ef56Gh78" });
});

it("says what the room is and who invites, and joining opens it", async () => {
  joinRoomByInvite.mockResolvedValue({ room: { kind: RoomKind.HANGOUT, id: "h1" } });
  await show({ kind: RoomKind.HANGOUT, inviter, title: "いつメン", emoji: "🛹", peopleCount: 3 });
  expect(await screen.findByText("いつメン")).toBeTruthy();
  expect(screen.getByText("あおいさんからの招待")).toBeTruthy();
  expect(screen.getByText("たまり場 · 3人のメンバー")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("invitation-join"));
  await waitFor(() =>
    expect(router.replace).toHaveBeenCalledWith({
      pathname: "/spaces/hangouts/[id]",
      params: { id: "h1" },
    }),
  );
});

it("opens the room for who is in it already", async () => {
  await show({
    kind: RoomKind.STUDY_ROOM,
    inviter,
    title: "テスト前",
    room: { kind: RoomKind.STUDY_ROOM, id: "r1" },
  });
  await fireEvent.press(await screen.findByTestId("invitation-open"));
  expect(joinRoomByInvite).not.toHaveBeenCalled();
  expect(router.replace).toHaveBeenCalledWith({
    pathname: "/school/room",
    params: { roomId: "r1" },
  });
});

it("tells a visitor the kind of room and who invites, and leads to an account", async () => {
  await show({ kind: RoomKind.SPACE, inviter }, "signedOut");
  expect(await screen.findByText("音声ルーム")).toBeTruthy();
  expect(screen.getByText("ログインすると、入れるかどうかわかるよ")).toBeTruthy();
  expect(screen.getByTestId("invitation-sign-up")).toBeTruthy();
  expect(screen.queryByTestId("invitation-join")).toBeNull();
});

it("says a room is not found where it does not let the reader in", async () => {
  await show(new ConnectError("x", Code.NotFound, { "x-tokuly-error": "HANGOUT_NOT_FOUND" }));
  expect(await screen.findByTestId("invitation-invalid")).toBeTruthy();
});
