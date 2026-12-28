import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, chat, create, social } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api, profileClient } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { NewChatScreen } from "../new-chat-screen";
import { NewGroupScreen } from "../new-group-screen";
import { secretTalks } from "../secret/talk";

jest.mock("#/lib/api", () => ({
  api: jest.fn(),
  apiWith: jest.fn(),
  authClient: jest.fn(),
  profileClient: jest.fn(),
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), navigate: jest.fn() },
}));
jest.mock("../bot", () => ({ TalkToBotCard: () => null }));

const createGroup = jest.fn();
const openDirect = jest.fn();
const startSecretGroup = jest.fn();
/** What the server says it has. */
let capabilities: chat.Capabilities;
const readCapabilities = jest.fn();
beforeEach(() => {
  jest.clearAllMocks();
  capabilities = create(chat.CapabilitiesSchema, {
    secretTalkEnabled: true,
    maxGroupMembers: 100,
    maxSecretGroupMembers: 2,
  });
  readCapabilities.mockImplementation(async () => ({ capabilities }));
  startSecretGroup.mockImplementation(async () => ({ conversation: { id: "s1" } }));
  createGroup.mockImplementation(async () => ({ conversation: { id: "g1" } }));
  openDirect.mockImplementation(async () => ({ conversation: { id: "d1" } }));
  jest.mocked(profileClient).mockReturnValue({
    searchUsers: async () => ({
      results: [
        { user: { id: "stranger", handle: "stranger" }, reach: { messages: true, calls: false } },
        { user: { id: "strange", handle: "strange" }, reach: { messages: false, calls: false } },
      ],
    }),
  } as never);
  jest.mocked(api).mockReturnValue({
    service: () => ({
      listFriends: async ({ query }: { query: string }) =>
        create(social.ListFriendsResponseSchema, {
          friends: ["aoi", "ren", "refuses"]
            .filter((handle) => handle.includes(query))
            .map((handle) => ({
              user: { id: handle, handle },
              reach: { messages: handle !== "refuses", calls: false },
            })),
        }),
      createGroup,
      openDirect,
      startSecretGroup,
      getCapabilities: () => readCapabilities(),
    }),
  } as never);
  useSessionStore.setState({
    state: { status: "signedIn", sessionId: "s1", me: { user: { id: "me" } } } as never,
  });
});

const show = (page: ReactElement) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{page}</QueryClientProvider>
    </SafeAreaProvider>,
  );

test("a tap on a friend opens the chat with them at once", async () => {
  await show(<NewChatScreen />);
  await fireEvent.press(await screen.findByTestId("pick-aoi"));
  // Who takes no message is not among them.
  expect(screen.queryByTestId("pick-refuses")).toBeNull();
  await waitFor(() =>
    expect(router.replace).toHaveBeenCalledWith({ pathname: "/chat/[id]", params: { id: "d1" } }),
  );
  expect(openDirect).toHaveBeenCalledWith({ userId: "aoi" });
  expect(createGroup).not.toHaveBeenCalled();
});

test("anyone is found by their handle; a group is a step of its own", async () => {
  await show(<NewChatScreen />);
  await fireEvent.press(await screen.findByTestId("new-group-open"));
  expect(router.push).toHaveBeenCalledWith("/new-group");
  await fireEvent.changeText(screen.getByTestId("pick-search"), "@stra");
  await fireEvent.press(await screen.findByTestId("pick-stranger"));
  expect(screen.queryByTestId("pick-strange")).toBeNull();
  await waitFor(() => expect(openDirect).toHaveBeenCalledWith({ userId: "stranger" }));
  expect(screen.queryByTestId("pick-aoi")).toBeNull();
});

test("a group without a name or members is not made: each field says so", async () => {
  await show(<NewGroupScreen />);
  await screen.findByTestId("pick-aoi");
  await fireEvent.press(screen.getByTestId("group-create"));
  expect(screen.getByText("グループ名は1〜50文字で入力してね")).toBeOnTheScreen();
  expect(screen.getByTestId("group-members-line")).not.toHaveTextContent(/0/);
  expect(createGroup).not.toHaveBeenCalled();

  await fireEvent.press(screen.getByTestId("pick-aoi"));
  await fireEvent.press(screen.getByTestId("pick-ren"));
  await fireEvent.changeText(screen.getByTestId("group-name"), " 放課後 ");
  expect(screen.queryByText("グループ名は1〜50文字で入力してね")).toBeNull();
  await fireEvent.press(screen.getByTestId("group-create"));
  await waitFor(() =>
    expect(router.push).toHaveBeenCalledWith({ pathname: "/chat/[id]", params: { id: "g1" } }),
  );
  expect(createGroup).toHaveBeenCalledWith({
    name: "放課後",
    memberIds: ["aoi", "ren"],
    iconAssetId: "",
    anonymous: false,
  });
});

test("a refusal of the server stands where it belongs, and what was chosen stays", async () => {
  createGroup.mockRejectedValue(
    new ConnectError(
      "no",
      Code.InvalidArgument,
      new Headers({ "x-tokuly-error": "TOO_MANY_MEMBERS" }),
    ),
  );
  await show(<NewGroupScreen />);
  await fireEvent.press(await screen.findByTestId("pick-aoi"));
  await fireEvent.changeText(screen.getByTestId("group-name"), "放課後");
  await fireEvent.press(screen.getByTestId("group-create"));
  await waitFor(() =>
    expect(screen.getByTestId("group-members-line")).toHaveTextContent("メンバーがいっぱいだよ"),
  );
  expect(screen.getByTestId("group-name")).toHaveProp("value", "放課後");
  expect(router.push).not.toHaveBeenCalled();
  // Another choice answers it.
  await fireEvent.press(screen.getByTestId("pick-ren"));
  expect(screen.getByTestId("group-members-line")).toHaveTextContent(/2/);
});

test("a secret group is its members, up to a limit of its own, and needs no name", async () => {
  await show(<NewGroupScreen kind="secret" />);
  await fireEvent.press(await screen.findByTestId("pick-aoi"));
  expect(screen.queryByTestId("group-icon")).toBeNull();
  // Two may be in one here, the maker among them.
  await fireEvent.press(screen.getByTestId("pick-ren"));
  expect(screen.queryByTestId("pick-picked-ren")).toBeNull();
  await fireEvent.press(screen.getByTestId("group-create"));
  await waitFor(() =>
    expect(router.push).toHaveBeenCalledWith({ pathname: "/chat/[id]", params: { id: "s1" } }),
  );
  expect(startSecretGroup).toHaveBeenCalledWith({ memberIds: ["aoi"] });
  expect(createGroup).not.toHaveBeenCalled();
});

test("the name of a secret group is given by this phone, and never told to the server", async () => {
  const rename = jest.spyOn(secretTalks, "rename").mockResolvedValue();
  await show(<NewGroupScreen kind="secret" />);
  await fireEvent.press(await screen.findByTestId("pick-aoi"));
  await fireEvent.changeText(screen.getByTestId("group-name"), " 旅 ");
  await fireEvent.press(screen.getByTestId("group-create"));
  await waitFor(() => expect(rename).toHaveBeenCalledWith("s1", "me", "旅"));
  expect(startSecretGroup).toHaveBeenCalledWith({ memberIds: ["aoi"] });
});

test("a refusal of the people for a secret group is said at the choice of them", async () => {
  startSecretGroup.mockRejectedValue(
    new ConnectError(
      "no",
      Code.FailedPrecondition,
      new Headers({ "x-tokuly-error": "NOT_FRIENDS" }),
    ),
  );
  await show(<NewGroupScreen kind="secret" />);
  await fireEvent.press(await screen.findByTestId("pick-aoi"));
  await fireEvent.press(screen.getByTestId("group-create"));
  await waitFor(() =>
    expect(screen.getByTestId("group-members-line")).toHaveTextContent(
      "ともだち同士でないとできないよ",
    ),
  );
  expect(router.push).not.toHaveBeenCalled();
});

test("a secret group is not in sight before the server said whether it has them", async () => {
  let answer = () => {};
  readCapabilities.mockReturnValue(
    new Promise((resolve) => {
      answer = () => resolve({ capabilities });
    }),
  );
  await show(<NewChatScreen />);
  await screen.findByTestId("new-group-open");
  expect(screen.queryByTestId("new-secret-group-open")).toBeNull();
  // Its room is there, so nothing moves when it comes.
  expect(
    screen.getByTestId("new-secret-group-open", { includeHiddenElements: true }),
  ).toBeOnTheScreen();
  answer();
  expect(await screen.findByTestId("new-secret-group-open")).toBeEnabled();
});

test("a secret group is offered where the server has secret talks", async () => {
  const shown = await show(<NewChatScreen />);
  await fireEvent.press(await screen.findByTestId("new-secret-group-open"));
  await waitFor(() => expect(router.push).toHaveBeenCalledWith("/new-secret-group"));
  await shown.unmount();
  capabilities = create(chat.CapabilitiesSchema, { secretTalkEnabled: false });
  await show(<NewChatScreen />);
  await waitFor(() => expect(screen.queryByTestId("new-secret-group-open")).toBeNull());
  expect(screen.getByTestId("new-group-open")).toBeOnTheScreen();
});
