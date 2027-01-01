import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, chat, create, groupInvites, spaces } from "@tokuly/api";
import { askToJoin } from "@tokuly/core/spaces/joining";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useCreate } from "#/features/create/store";
import { useSessionStore } from "#/features/session/store";
import { api } from "#/lib/api";
import { lateAnswer } from "#/testing/late";
import { testQueryClient } from "#/testing/query";
import { ConversationInfoScreen } from "../info-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.fn(),
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn(), navigate: jest.fn() },
  Stack: { Screen: () => null },
  useIsFocused: () => true,
  useFocusEffect: (effect: () => void) => jest.requireActual("react").useEffect(effect, [effect]),
}));
jest.mock("expo-crypto", () => ({ randomUUID: () => "nonce-1" }));
jest.mock("livekit-client", () => ({
  RoomEvent: new Proxy({}, { get: (_target, name) => String(name) }),
  DisconnectReason: {},
}));
jest.mock("#/lib/livekit", () => ({ openRoom: jest.fn(), closeRoom: jest.fn() }));

const user = (id: string) => ({ id, handle: id, displayName: id.toUpperCase() });
const { OWNER, MEMBER } = chat.MemberRole;
const person = (id: string) => ({ who: { case: "account" as const, value: user(id) } });

/** What the server says of a group of `me` and `others`, its voice room, and who is in it or asked. */
function group({
  role = OWNER,
  others = ["aoi"],
  asked = [] as string[],
  inside = [] as string[],
  started = [] as object[],
  extra = {} as object,
} = {}) {
  const sent: [string, object][] = [];
  const write =
    (name: string, answer: object = {}) =>
    async (request: object) => {
      sent.push([name, request]);
      return answer;
    };
  const conversation = create(chat.ConversationSchema, {
    id: "g1",
    kind: chat.ConversationKind.GROUP,
    name: "いつメン",
    emoji: "🛋️",
    memberCount: 1 + others.length,
    members: ["me", ...others].map(person),
    asksFirst: true,
    linksForFriends: true,
    ownerCanClose: true,
    viewer: { role, requestState: chat.RequestState.ACCEPTED },
    ...extra,
  });
  const service = {
    getSpacesConfig: async () => ({ config: { audioEnabled: true } }),
    getGroupRoom: async () => ({
      room: create(spaces.GroupRoomSchema, {
        groupId: "g1",
        name: "いつメン",
        emoji: "🛋️",
        inside: inside.map((id) => ({ user: user(id) })),
      }),
    }),
    listTogether: async () => ({
      places: started.map((place) =>
        create(spaces.TogetherPlaceSchema, {
          count: 1,
          people: [{ user: user("aoi"), friend: true }],
          ...place,
        }),
      ),
    }),
    listGroupInvitations: async () => ({ invitations: [] as chat.GroupInvitation[] }),
    getConversation: async () => ({ conversation, presentUserIds: [], readCursors: [] }),
    getCapabilities: async () => ({ capabilities: create(chat.CapabilitiesSchema) }),
    getAssistSettings: async () => ({ settings: create(chat.AssistSettingsSchema) }),
    getUnreadCounts: async () => ({}),
    listFriends: async () => ({ friends: [] }),
    listMembers: async () => ({
      members: ["me", ...others].map((id) =>
        create(chat.MemberSchema, { user: person(id), role: id === "me" ? role : MEMBER }),
      ),
    }),
    listInvitedToGroup: async () => ({
      invited: asked.map((id) =>
        create(groupInvites.InvitedToGroupSchema, { user: user(id), invitedBy: user("aoi") }),
      ),
    }),
    updateGroup: write("updateGroup", { conversation }),
    setGroupRoomMuted: write("setGroupRoomMuted"),
    withdrawGroupInvitation: write("withdraw"),
    closeGroup: write("closeGroup"),
    respondToGroupInvitation: write("respond", { conversation }),
  };
  return { service, sent };
}

async function show(service: object) {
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
        <ConversationInfoScreen conversationId="g1" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => jest.clearAllMocks());

it("offers the group's rooms: who is in its voice room, the way in, a party and a study room with everyone", async () => {
  await show(group({ inside: ["aoi"] }).service);
  expect(await screen.findByTestId("hangout-inside")).toHaveTextContent(/AOI/);
  // The foot reads the room for itself: that the page shows who is inside does not say it has it too.
  await waitFor(() => expect(screen.getByTestId("hangout-join")).toBeEnabled());
  await fireEvent.press(screen.getByTestId("group-starts-party"));
  expect(useCreate.getState().starting).toMatchObject({ kind: "party", group: { id: "g1" } });
  await fireEvent.press(screen.getByTestId("group-starts-studyRoom"));
  expect(useCreate.getState().starting).toMatchObject({ kind: "study", group: { id: "g1" } });
});

it("shows the party and the study room that run from it, and none of another group's", async () => {
  const { PARTY, STUDY } = spaces.TogetherKind;
  const started = [
    { kind: PARTY, id: "p1", title: "文化祭", path: "/party/abc", groupId: "g1" },
    { kind: STUDY, id: "s1", title: "英語", path: "/school/rooms/s1", groupId: "g1" },
    { kind: PARTY, id: "p2", title: "体育祭", path: "/party/def", groupId: "g2" },
    { kind: STUDY, id: "s2", title: "数学", path: "/school/rooms/s2" },
  ];
  await show(group({ started }).service);
  expect(await screen.findByTestId("together-party")).toHaveTextContent(/文化祭/);
  expect(screen.getByTestId("together-study")).toHaveTextContent(/英語/);
  await fireEvent.press(screen.getByTestId("together-join-party"));
  expect(router.push).toHaveBeenCalledWith("/party/abc");
});

it("shows what one started or was asked into with nobody else inside", async () => {
  const { PARTY, STUDY } = spaces.TogetherKind;
  const none = { people: [], groupId: "g1" };
  const started = [
    { ...none, kind: PARTY, id: "p1", title: "文化祭", path: "/party/abc", joined: true },
    { ...none, kind: STUDY, id: "s1", title: "英語", path: "/school/rooms/s1", count: 0 },
  ];
  await show(group({ started }).service);
  expect(await screen.findByTestId("together-party")).toHaveTextContent(/今はひとりだよ/);
  expect(screen.getByTestId("together-study")).toHaveTextContent(/今はだれもいないよ/);
});

it.each([
  chat.ConversationKind.ANONYMOUS_GROUP,
  chat.ConversationKind.SECRET_GROUP,
  chat.ConversationKind.DIRECT,
])("has no rooms in a conversation of kind %s", async (kind) => {
  await show(group({ extra: { kind } }).service);
  await screen.findByTestId("info-title");
  expect(screen.queryByTestId("group-rooms")).toBeNull();
  expect(screen.queryByTestId("hangout-join")).toBeNull();
  expect(screen.queryByTestId("group-switch-asksFirst")).toBeNull();
});

it("gives the three settings to the owner alone, each a switch that is changed on its own", async () => {
  const { service, sent } = group();
  await show(service);
  await fireEvent(await screen.findByTestId("group-switch-asksFirst"), "valueChange", false);
  await waitFor(() =>
    expect(sent).toEqual([["updateGroup", { conversationId: "g1", asksFirst: false }]]),
  );
  await screen.unmount();
  await show(group({ role: MEMBER }).service);
  await screen.findByTestId("group-rooms");
  expect(screen.queryByTestId("group-switch-asksFirst")).toBeNull();
});

it("closes the group for everyone once asked, saying that the messages go, where its owner may", async () => {
  const { service, sent } = group();
  await show(service);
  await fireEvent.press(await screen.findByTestId("info-close"));
  expect(screen.getByTestId("close-group")).toHaveTextContent(/メッセージ/);
  expect(sent).toEqual([]);
  await fireEvent.press(screen.getByTestId("close-group-ok"));
  await waitFor(() => expect(sent.map(([name]) => name)).toEqual(["closeGroup"]));
  await waitFor(() => expect(router.navigate).toHaveBeenCalledWith("/chats"));
});

it("offers no closing where the setting is off, nor to a member", async () => {
  await show(group({ extra: { ownerCanClose: false } }).service);
  await screen.findByTestId("info-leave");
  expect(screen.queryByTestId("info-close")).toBeNull();
  await screen.unmount();
  await show(group({ role: MEMBER }).service);
  await screen.findByTestId("info-leave");
  expect(screen.queryByTestId("info-close")).toBeNull();
});

it("mutes the voice room by itself, and reports it to nobody who owns it", async () => {
  const { service, sent } = group();
  await show(service);
  await fireEvent.press(await screen.findByTestId("hangout-menu"));
  expect(screen.queryByTestId("sheet-report")).toBeNull();
  await fireEvent.press(screen.getByTestId("sheet-notices"));
  await waitFor(() =>
    expect(sent).toEqual([["setGroupRoomMuted", { groupId: "g1", muted: true }]]),
  );
});

it("lists who was asked and has not answered, and takes it back", async () => {
  const { service, sent } = group({ asked: ["ren"] });
  await show(service);
  await fireEvent.press(await screen.findByTestId("asked-ren-menu"));
  await fireEvent.press(await screen.findByTestId("sheet-withdraw"));
  await waitFor(() =>
    expect(sent).toEqual([["withdraw", { conversationId: "g1", userId: "ren" }]]),
  );
});

it("whoever is asked in sees who asks, answers there, and is then on the group's page", async () => {
  const { service, sent } = group();
  await show({
    ...service,
    // The group is there for whoever is in it.
    getConversation: async () => {
      if (!sent.length) throw new ConnectError("no", Code.NotFound);
      return service.getConversation();
    },
    listGroupInvitations: async () => ({
      invitations: sent.length
        ? []
        : [
            create(chat.GroupInvitationSchema, {
              conversationId: "g1",
              name: "いつメン",
              invitedBy: user("aoi"),
            }),
          ],
    }),
  });
  expect(await screen.findByTestId("group-invitation")).toHaveTextContent(/AOI/);
  await fireEvent.press(screen.getByTestId("hangout-accept"));
  await waitFor(() => expect(sent).toEqual([["respond", { conversationId: "g1", accept: true }]]));
  expect(await screen.findByTestId("hangout-join")).toBeTruthy();
});

it("goes into the voice room that was pressed on however late it is read", async () => {
  const { service } = group();
  const late = lateAnswer(service.getGroupRoom);
  const joinGroupRoom = jest.fn(async () => Promise.reject(new Error("no room here")));
  askToJoin("g1", "/chat/g1/info");
  await show({
    ...service,
    getGroupRoom: late.read,
    joinGroupRoom,
    leaveGroupRoom: async () => ({}),
  });
  await screen.findByTestId("hangout-join");
  expect(joinGroupRoom).not.toHaveBeenCalled();
  await late.comes();
  await waitFor(() => expect(joinGroupRoom).toHaveBeenCalledTimes(1));
});
