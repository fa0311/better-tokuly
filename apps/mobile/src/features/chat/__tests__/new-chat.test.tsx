import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, chat, create, social } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactElement } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useSessionStore } from "#/features/session/store";
import { api, profileClient } from "#/lib/api";
import { asksToLeave, firstChange } from "#/testing/leaving";
import { testQueryClient } from "#/testing/query";
import { NewTogetherGroup } from "../group-form";
import { NewChatScreen } from "../new-chat-screen";
import { NewGroupScreen, NewHiddenGroupScreen } from "../new-group-screen";
import { secretTalks } from "../secret/talk";

jest.mock("#/lib/api", () => ({
  api: jest.fn(),
  apiWith: jest.fn(),
  authClient: jest.fn(),
  profileClient: jest.fn(),
}));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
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

/** Chooses people in the form's sheet. */
async function choosePeople(...handles: string[]) {
  await fireEvent.press(screen.getByTestId("group-people-open"));
  for (const handle of handles)
    await fireEvent.press(await screen.findByTestId(`group-people-${handle}`));
  await fireEvent.press(screen.getByTestId("group-people-confirm"));
}

test("a group without a name or members is not made: each field says so", async () => {
  await show(<NewGroupScreen />);
  await fireEvent.press(screen.getByTestId("group-create"));
  expect(screen.getByText("グループ名は1〜50文字で入力してね")).toBeOnTheScreen();
  expect(screen.getByText("メンバーを1人以上えらんでね")).toBeOnTheScreen();
  expect(createGroup).not.toHaveBeenCalled();

  expect(asksToLeave()).toBe(false);
  await choosePeople("aoi", "ren");
  expect(asksToLeave()).toBe(true);
  expect(screen.queryByText("メンバーを1人以上えらんでね")).toBeNull();
  await fireEvent.changeText(screen.getByTestId("group-name"), " 放課後 ");
  expect(screen.queryByText("グループ名は1〜50文字で入力してね")).toBeNull();
  await fireEvent.press(screen.getByTestId("group-create"));
  await waitFor(() =>
    expect(router.push).toHaveBeenCalledWith({ pathname: "/chat/[id]", params: { id: "g1" } }),
  );
  // A group as it always was: none of the owner's three settings is on.
  expect(createGroup).toHaveBeenCalledWith({
    name: "放課後",
    emoji: "",
    iconAssetId: "",
    memberIds: ["aoi", "ren"],
    membersCanInvite: false,
    asksFirst: false,
    linksForFriends: false,
    ownerCanClose: false,
  });
});

test("a たまり場 is a group of the same form, its three switches on, and may begin with nobody", async () => {
  const onDone = jest.fn();
  await show(<NewTogetherGroup onDone={onDone} />);
  for (const key of ["asksFirst", "linksForFriends", "ownerCanClose"])
    expect(screen.getByTestId(`group-switch-${key}`)).toHaveProp("value", true);
  await fireEvent.changeText(screen.getByTestId("group-name"), "いつメン");
  await fireEvent(screen.getByTestId("group-switch-linksForFriends"), "valueChange", false);
  await fireEvent.press(screen.getByTestId("group-create"));
  await waitFor(() =>
    expect(router.push).toHaveBeenCalledWith({ pathname: "/chat/[id]/info", params: { id: "g1" } }),
  );
  expect(onDone).toHaveBeenCalled();
  expect(createGroup).toHaveBeenCalledWith({
    name: "いつメン",
    emoji: "🛋️",
    iconAssetId: "",
    memberIds: [],
    membersCanInvite: true,
    asksFirst: true,
    linksForFriends: false,
    ownerCanClose: true,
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
  await choosePeople("aoi");
  await fireEvent.changeText(screen.getByTestId("group-name"), "放課後");
  await fireEvent.press(screen.getByTestId("group-create"));
  expect(await screen.findByText("メンバーがいっぱいだよ")).toBeOnTheScreen();
  expect(screen.getByTestId("group-name")).toHaveProp("value", "放課後");
  expect(router.push).not.toHaveBeenCalled();
  // Another choice answers it.
  await choosePeople("ren");
  expect(screen.queryByText("メンバーがいっぱいだよ")).toBeNull();
});

test("a secret group is its members, up to a limit of its own, and needs no name", async () => {
  await show(<NewHiddenGroupScreen kind="secret" />);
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
  await show(<NewHiddenGroupScreen kind="secret" />);
  const aoi = await screen.findByTestId("pick-aoi");
  await firstChange(() => fireEvent.press(aoi));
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
  await show(<NewHiddenGroupScreen kind="secret" />);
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
