import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create, groupInvites, spaces } from "@tokuly/api";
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

const { OWNER, MEMBER } = chat.MemberRole;
const person = (id: string) => ({ who: { case: "account" as const, value: user(id) } });

/** What the server says of a group the person owns, its voice room, and who is in it or asked. */
const hangout = (others: string[] = [], asked: string[] = []) => ({
  getSpacesConfig: async () => ({ config: { audioEnabled: true } }),
  getGroupRoom: async () => ({
    room: create(spaces.GroupRoomSchema, { groupId: "h1", name: "いつメン", emoji: "🛋️" }),
  }),
  listGroupInvitations: async () => ({ invitations: [] as chat.GroupInvitation[] }),
  getConversation: async () => ({
    conversation: create(chat.ConversationSchema, {
      id: "h1",
      kind: chat.ConversationKind.GROUP,
      name: "いつメン",
      emoji: "🛋️",
      memberCount: 1 + others.length,
      asksFirst: true,
      linksForFriends: true,
      ownerCanClose: true,
      viewer: { role: OWNER, requestState: chat.RequestState.ACCEPTED },
    }),
    presentUserIds: [],
    readCursors: [],
  }),
  listMembers: async () => ({
    members: ["me", ...others].map((id) =>
      create(chat.MemberSchema, { user: person(id), role: id === "me" ? OWNER : MEMBER }),
    ),
  }),
  listInvitedToGroup: async () => ({
    invited: asked.map((id) =>
      create(groupInvites.InvitedToGroupSchema, { user: user(id), invitedBy: user("aoi") }),
    ),
  }),
});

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
        <HangoutScreen hangoutId="h1" />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

it("invites friends from the hangout's menu", async () => {
  const sent: unknown[] = [];
  await show({
    ...hangout(),
    listGroupInvites: async () => ({ invites: [] }),
    listFriends: async () => ({ friends: [{ user: user("aoi") }, { user: user("me") }] }),
    addMembers: async (request: object) => {
      sent.push(request);
      return { added: [], invitedCount: 1 };
    },
  });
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

  await waitFor(() => expect(sent).toEqual([{ conversationId: "h1", userIds: ["aoi"] }]));
});

it("the owner hands a hangout over, takes a member out and an invitation back", async () => {
  const asked: string[] = [];
  const said = (what: string) => async (request: { userId: string }) => {
    asked.push(`${what}:${request.userId}`);
    return {};
  };
  await show({
    ...hangout(["aoi"], ["ren"]),
    setMemberRole: said("owner"),
    removeMember: said("remove"),
    withdrawGroupInvitation: said("withdraw"),
  });

  // Nothing to do about oneself.
  await screen.findByTestId("person-aoi-menu");
  expect(screen.queryByTestId("person-me-menu")).toBeNull();
  answerNextConfirm(true);
  await fireEvent.press(screen.getByTestId("person-aoi-menu"));
  await fireEvent.press(await screen.findByTestId("sheet-give-owner"));
  await waitFor(() => expect(asked).toEqual(["owner:aoi"]));
  answerNextConfirm(true);
  await fireEvent.press(screen.getByTestId("person-aoi-menu"));
  await fireEvent.press(await screen.findByTestId("sheet-remove"));
  await waitFor(() => expect(asked).toEqual(["owner:aoi", "remove:aoi"]));
  await fireEvent.press(screen.getByTestId("person-ren-menu"));
  await fireEvent.press(await screen.findByTestId("sheet-withdraw"));
  await waitFor(() => expect(asked[2]).toBe("withdraw:ren"));
});

it("whoever is asked in answers there, and reads the group only once they are in", async () => {
  const answered: unknown[] = [];
  const group = hangout(["aoi"]);
  const getConversation = jest.fn(group.getConversation);
  await show({
    ...group,
    getConversation,
    listGroupInvitations: async () => ({
      invitations: [
        create(chat.GroupInvitationSchema, { conversationId: "h1", invitedBy: user("aoi") }),
      ],
    }),
    respondToGroupInvitation: async (request: object) => {
      answered.push(request);
      return await group.getConversation();
    },
  });
  expect(await screen.findByText("AOIがたまり場にさそってくれたよ")).toBeTruthy();
  expect(getConversation).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByTestId("hangout-accept"));
  expect(await screen.findByTestId("hangout-join")).toBeTruthy();
  expect(answered).toEqual([{ conversationId: "h1", accept: true }]);
});
