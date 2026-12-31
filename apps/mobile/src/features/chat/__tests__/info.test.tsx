import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, chat, create } from "@tokuly/api";
import { router } from "expo-router";
import { BackHandler } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { asksToLeave } from "#/testing/leaving";
import { answerNextConfirm, said } from "#/testing/overlays";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { ConversationInfoScreen } from "../info-screen";
import { secretTalks, useSecret } from "../secret/talk";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual<object>("#/features/session/store"),
  useMe: () => ({ user: { id: "me", handle: "me", displayName: "わたし" } }),
}));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  router: { push: jest.fn(), back: jest.fn(), navigate: jest.fn() },
  useIsFocused: () => true,
  useFocusEffect: (effect: () => void) => jest.requireActual("react").useEffect(effect, [effect]),
}));

const user = (id: string, name: string) => ({ id, handle: id, displayName: name });
const member = (id: string, name: string) => person(user(id, name));

function group(role: chat.MemberRole) {
  return create(chat.ConversationSchema, {
    id: "g1",
    kind: chat.ConversationKind.GROUP,
    name: "放課後メンバー",
    memberCount: 3,
    members: [member("me", "わたし"), member("aoi", "あおい"), member("ren", "れん")],
    viewer: { requestState: chat.RequestState.ACCEPTED, role },
  });
}

const direct = create(chat.ConversationSchema, {
  id: "d1",
  kind: chat.ConversationKind.DIRECT,
  memberCount: 2,
  members: [member("me", "わたし"), member("aoi", "あおい")],
  viewer: { requestState: chat.RequestState.ACCEPTED, role: chat.MemberRole.MEMBER },
});

const MEMBERS = [
  { user: member("me", "わたし"), role: chat.MemberRole.OWNER },
  { user: member("aoi", "あおい"), role: chat.MemberRole.ADMIN },
  { user: member("ren", "れん"), role: chat.MemberRole.MEMBER },
];

/**
 * The server for one conversation: what was sent to it, by method. With
 * `switchOnWrite`, every write is answered after the person switched accounts.
 */
function server(
  conversation: chat.Conversation | Error,
  options: { switchOnWrite?: boolean; refuse?: ConnectError; members?: unknown[] | Error } = {},
) {
  let switched = false;
  const sent: string[] = [];
  const write =
    (name: string, answer: object = {}) =>
    async (request: object) => {
      sent.push(
        `${name} ${JSON.stringify(request, (_, value) => (typeof value === "bigint" ? String(value) : value))}`,
      );
      if (options.switchOnWrite) switched = true;
      if (options.refuse) throw options.refuse;
      return answer;
    };
  const service = {
    getConversation: async () => {
      if (conversation instanceof Error) throw conversation;
      return { conversation, readCursors: [] };
    },
    getCapabilities: async () => ({ capabilities: create(chat.CapabilitiesSchema) }),
    getAssistSettings: async () => ({ settings: create(chat.AssistSettingsSchema) }),
    getUnreadCounts: async () => ({}),
    listTogether: async () => ({ places: [] }),
    listMembers: async () => {
      if (options.members instanceof Error) throw options.members;
      return { members: options.members ?? MEMBERS, page: { nextCursor: "" } };
    },
    listFriends: async () => ({ friends: [{ user: user("mio", "みお") }] }),
    updatePreferences: write("updatePreferences"),
    setMemberRole: write("setMemberRole"),
    removeMember: write("removeMember"),
    addMembers: write("addMembers", { added: [user("mio", "みお")], invitedCount: 0 }),
    leaveConversation: write("leaveConversation"),
    hideConversation: write("hideConversation"),
    updateGroup: write("updateGroup"),
    setDisappearing: write("setDisappearing"),
  };
  const client = { service: () => service };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "me", api: client } as never);
  jest.mocked(isActive).mockImplementation(() => !switched);
  return sent;
}

async function show(id: string) {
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
        <ConversationInfoScreen conversationId={id} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

afterEach(() => jest.clearAllMocks());

describe("a group's info", () => {
  it("shows the group, its members with their roles, and the owner's ways to manage them", async () => {
    server(group(chat.MemberRole.OWNER));
    await show("g1");
    expect(await screen.findByText("放課後メンバー")).toBeTruthy();
    expect(await screen.findByText("メンバー（3）")).toBeTruthy();
    expect(await screen.findByTestId("member-aoi")).toBeTruthy();
    expect(screen.getByText("オーナー")).toBeTruthy();
    expect(screen.getByText("管理者")).toBeTruthy();
    // No menu on the viewer's own row; one on each of the others'.
    expect(screen.queryByTestId("member-me-menu")).toBeNull();
    expect(screen.getByTestId("member-ren-menu")).toBeTruthy();
    expect(screen.getByTestId("group-rename-open")).toBeTruthy();
    expect(screen.getByTestId("info-leave")).toBeTruthy();
  });

  it("lets a plain member manage nobody and rename nothing", async () => {
    server(group(chat.MemberRole.MEMBER));
    await show("g1");
    expect(await screen.findByTestId("member-ren")).toBeTruthy();
    expect(screen.queryByTestId("member-ren-menu")).toBeNull();
    expect(screen.queryByTestId("group-rename-open")).toBeNull();
  });

  it("removes a member once asked, and says so", async () => {
    const sent = server(group(chat.MemberRole.OWNER));
    await show("g1");
    await fireEvent.press(await screen.findByTestId("member-ren-menu"));
    await fireEvent.press(screen.getByTestId("sheet-remove-member"));
    await answerNextConfirm(true);
    await waitFor(() =>
      expect(sent).toEqual(['removeMember {"conversationId":"g1","userId":"ren"}']),
    );
    await waitFor(() => expect(said).toHaveBeenCalledWith("れんを退出させたよ"));
  });

  it("makes a member an admin without asking", async () => {
    const sent = server(group(chat.MemberRole.OWNER));
    await show("g1");
    await fireEvent.press(await screen.findByTestId("member-ren-menu"));
    await fireEvent.press(screen.getByTestId("sheet-make-admin"));
    await waitFor(() =>
      expect(sent).toEqual([
        `setMemberRole {"conversationId":"g1","userId":"ren","role":${chat.MemberRole.ADMIN}}`,
      ]),
    );
    await waitFor(() => expect(said).toHaveBeenCalledWith("役割を変更したよ"));
  });

  it("adds friends who are not members yet", async () => {
    const sent = server(group(chat.MemberRole.OWNER));
    await show("g1");
    await fireEvent.press(await screen.findByTestId("members-add"));
    await fireEvent.press(await screen.findByTestId("invite-friend-mio"));
    await fireEvent.press(screen.getByTestId("invite-send"));
    await waitFor(() =>
      expect(sent).toEqual(['addMembers {"conversationId":"g1","userIds":["mio"]}']),
    );
    await waitFor(() => expect(said).toHaveBeenCalledWith("1人を追加したよ！"));
  });

  it("renames the group, refusing an empty name before sending", async () => {
    const sent = server(group(chat.MemberRole.OWNER));
    await show("g1");
    await fireEvent.press(await screen.findByTestId("group-rename-open"));
    await fireEvent.changeText(screen.getByTestId("group-rename"), "   ");
    await fireEvent.press(screen.getByTestId("group-rename-save"));
    expect(await screen.findByText("グループ名は1〜50文字で入力してね")).toBeTruthy();
    expect(sent).toEqual([]);
    await fireEvent.changeText(screen.getByTestId("group-rename"), " 部活 ");
    expect(asksToLeave()).toBe(true);
    await fireEvent.press(screen.getByTestId("group-rename-save"));
    await waitFor(() =>
      expect(sent).toEqual(['updateGroup {"conversationId":"g1","name":"部活"}']),
    );
  });

  it("gives a renaming up by its cancel or by back, and asks over a changed name", async () => {
    const listeners: (() => boolean | null | undefined)[] = [];
    jest.spyOn(BackHandler, "addEventListener").mockImplementation((_, listener) => {
      listeners.push(listener as () => boolean);
      return { remove: () => void listeners.splice(listeners.indexOf(listener as never), 1) };
    });
    const sent = server(group(chat.MemberRole.OWNER));
    await show("g1");
    const open = async () => fireEvent.press(await screen.findByTestId("group-rename-open"));
    await open();
    await fireEvent.press(screen.getByTestId("group-rename-cancel"));
    expect(screen.queryByTestId("group-rename")).toBeNull();
    expect(listeners).toHaveLength(0);

    await open();
    await act(async () => expect(listeners.at(-1)?.()).toBe(true));
    expect(screen.queryByTestId("group-rename")).toBeNull();

    await open();
    await fireEvent.changeText(screen.getByTestId("group-rename"), "部活");
    await act(async () => expect(listeners.at(-1)?.()).toBe(true));
    await answerNextConfirm(false);
    expect(screen.getByTestId("group-rename")).toHaveProp("value", "部活");
    await fireEvent.press(screen.getByTestId("group-rename-cancel"));
    await answerNextConfirm(true);
    expect(screen.queryByTestId("group-rename")).toBeNull();
    expect(asksToLeave()).toBe(false);
    expect(sent).toEqual([]);
  });

  it("calls a secret group by the name this phone knows, and gives it another one without the server", async () => {
    const readNames = jest.spyOn(secretTalks, "readNames").mockImplementation(() => {});
    const rename = jest.spyOn(secretTalks, "rename").mockResolvedValue();
    const kind = chat.ConversationKind.SECRET_GROUP;
    const sent = server({ ...group(chat.MemberRole.OWNER), kind, name: "" });
    await show("g1");
    expect(await screen.findByTestId("info-title")).toHaveTextContent("あおい、れん");
    await waitFor(() => expect(readNames).toHaveBeenCalledWith("me"));
    await act(async () => useSecret.setState({ names: { g1: "旅" }, namesRead: true }));
    expect(screen.getByTestId("info-title")).toHaveTextContent("旅");
    expect(screen.queryByTestId("group-icon")).toBeNull();
    await fireEvent.press(screen.getByTestId("group-rename-open"));
    expect(screen.getByTestId("group-rename")).toHaveProp("value", "旅");
    await fireEvent.changeText(screen.getByTestId("group-rename"), "ひみつの旅");
    await fireEvent.press(screen.getByTestId("group-rename-save"));
    await waitFor(() => expect(rename).toHaveBeenCalledWith("g1", "me", "ひみつの旅"));
    expect(sent).toEqual([]);
  });

  it("says a name the server refuses under the field, which keeps it", async () => {
    server(group(chat.MemberRole.OWNER), {
      refuse: new ConnectError(
        "no",
        Code.InvalidArgument,
        new Headers({ "x-tokuly-error": "GROUP_NAME_INVALID" }),
      ),
    });
    await show("g1");
    await fireEvent.press(await screen.findByTestId("group-rename-open"));
    await fireEvent.changeText(screen.getByTestId("group-rename"), "部活");
    await fireEvent.press(screen.getByTestId("group-rename-save"));
    expect(await screen.findByText("グループ名は1〜50文字で入力してね")).toBeOnTheScreen();
    expect(screen.getByTestId("group-rename")).toHaveProp("value", "部活");
    await fireEvent.changeText(screen.getByTestId("group-rename"), "部活2");
    expect(screen.queryByText("グループ名は1〜50文字で入力してね")).toBeNull();
  });

  it("mutes for as long as chosen", async () => {
    const sent = server(group(chat.MemberRole.MEMBER));
    await show("g1");
    await fireEvent(await screen.findByTestId("info-muted"), "valueChange", true);
    await fireEvent.press(screen.getByTestId("sheet-mute-forever"));
    await waitFor(() =>
      expect(sent).toEqual(['updatePreferences {"conversationId":"g1","muted":true}']),
    );
    await waitFor(() => expect(said).toHaveBeenCalledWith("通知をオフにしたよ"));
  });

  it("leaves the group once asked, and goes back to the list", async () => {
    const sent = server(group(chat.MemberRole.MEMBER));
    await show("g1");
    await fireEvent.press(await screen.findByTestId("info-leave"));
    expect(screen.getByText("放課後メンバーから退出する？")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("leave-conversation-ok"));
    await waitFor(() => expect(sent).toEqual(['leaveConversation {"conversationId":"g1"}']));
    await waitFor(() => expect(router.navigate).toHaveBeenCalledWith("/chats"));
    expect(said).toHaveBeenCalledWith("退出したよ");
  });

  it("says why the members could not be read", async () => {
    server(group(chat.MemberRole.MEMBER), { members: new Error("offline") });
    await show("g1");
    expect(await screen.findByText("放課後メンバー")).toBeTruthy();
    await waitFor(() => expect(screen.queryByTestId("member-list")).toBeNull());
    expect(screen.queryByTestId("member-ren")).toBeNull();
  });
});

describe("a direct conversation's info", () => {
  it("shows the person and the way to their profile, and no members or leaving", async () => {
    server(direct);
    await show("d1");
    await fireEvent.press(await screen.findByTestId("info-profile"));
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/u/[handle]",
      params: { handle: "aoi" },
    });
    expect(screen.queryByTestId("member-list")).toBeNull();
    expect(screen.queryByTestId("info-leave")).toBeNull();
    expect(screen.getByTestId("info-hide")).toBeTruthy();
  });
});

describe("the ways to find something in it", () => {
  it("open search, pins and media over the conversation", async () => {
    server(direct);
    await show("d1");
    for (const panel of ["search", "pins", "media"]) {
      await fireEvent.press(await screen.findByTestId(`info-${panel}`));
      expect(router.push).toHaveBeenLastCalledWith({
        pathname: `/chat/[id]/${panel}`,
        params: { id: "d1" },
      });
    }
  });
});

describe("a conversation that is gone", () => {
  it("says so instead of the info", async () => {
    server(new ConnectError("not found", Code.NotFound));
    await show("g1");
    expect(await screen.findByText("もう見られないみたい")).toBeTruthy();
  });

  it("is not said of one that only could not be read", async () => {
    server(new TypeError("Network request failed"));
    await show("g1");
    expect(await screen.findByText("もう一度")).toBeTruthy();
    expect(screen.queryByText("もう見られないみたい")).toBeNull();
  });
});

describe("a change answered after an account switch", () => {
  it.each([
    ["leaving", "info-leave", "leave-conversation-ok"],
    ["a member's new role", "member-ren-menu", "sheet-make-admin"],
  ])("is not said to the next account, nor does it leave its screen: %s", async (_, open, ok) => {
    const sent = server(group(chat.MemberRole.OWNER), { switchOnWrite: true });
    await show("g1");
    await fireEvent.press(await screen.findByTestId(open));
    await fireEvent.press(screen.getByTestId(ok));
    await waitFor(() => expect(sent).toHaveLength(1));
    await act(async () => {});
    expect(said).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
  });
});

describe("disappearing messages", () => {
  const lasting = (conversation: chat.Conversation, seconds: number) => ({
    ...conversation,
    disappearAfterSeconds: seconds,
  });

  it("are turned on for two people, an hour included, with what they do not do said beside it", async () => {
    const sent = server(direct);
    await show("d1");
    expect(await screen.findByText(/スクリーンショット/)).toBeTruthy();
    await fireEvent.press(screen.getByTestId("info-disappearing"));
    expect(await screen.findByTestId("info-disappearing-0")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("info-disappearing-3600"));
    await waitFor(() =>
      expect(sent).toEqual(['setDisappearing {"conversationId":"d1","afterSeconds":3600}']),
    );
  });

  it("have no hour in a group, and the time that is set shown", async () => {
    server(lasting(group(chat.MemberRole.ADMIN), 86_400));
    await show("g1");
    expect(await screen.findByText("24時間")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("info-disappearing"));
    expect(await screen.findByTestId("info-disappearing-604800")).toBeTruthy();
    expect(screen.queryByTestId("info-disappearing-3600")).toBeNull();
  });

  it("are only said to a plain member", async () => {
    server(lasting(group(chat.MemberRole.MEMBER), 604_800));
    await show("g1");
    expect(await screen.findByText("7日")).toBeTruthy();
    expect(screen.getByText("変えられるのはオーナーと管理者だよ")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("info-disappearing"));
    expect(screen.queryByTestId("info-disappearing-0")).toBeNull();
  });
});
