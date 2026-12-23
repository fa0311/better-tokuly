import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, social } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { NewChatScreen } from "../new-chat-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { replace: jest.fn() } }));
jest.mock("../bot", () => ({ TalkToBotCard: () => null }));

test("a group without a name is not made: the field says so, and a name makes it", async () => {
  const createGroup = jest.fn(async (_: unknown) => ({ conversation: { id: "c1" } }));
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listFriends: async () =>
        create(social.ListFriendsResponseSchema, {
          friends: ["aoi", "ren"].map((handle) => ({ user: { id: handle, handle } })),
        }),
      createGroup,
    }),
  } as never);
  useSessionStore.setState({ state: { status: "signedIn", sessionId: "s1", me: {} } as never });
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <NewChatScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await fireEvent.press(await screen.findByTestId("pick-aoi"));
  await fireEvent.press(screen.getByTestId("pick-ren"));
  await fireEvent.press(screen.getByTestId("new-chat-start"));
  expect(screen.getByText("グループ名は1〜50文字で入力してね")).toBeOnTheScreen();
  expect(createGroup).not.toHaveBeenCalled();

  await fireEvent.changeText(screen.getByTestId("group-name"), " 放課後 ");
  expect(screen.queryByText("グループ名は1〜50文字で入力してね")).toBeNull();
  await fireEvent.press(screen.getByTestId("new-chat-start"));
  await waitFor(() => expect(router.replace).toHaveBeenCalled());
  expect(createGroup).toHaveBeenCalledWith({ name: "放課後", memberIds: ["aoi", "ren"] });
});
