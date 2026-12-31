import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create, groupInvites } from "@tokuly/api";
import { keepPersonas, personaPerson } from "@tokuly/core/chat";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { ConversationInfoScreen } from "../info-screen";
import { JoinRequestsScreen } from "../join-requests-screen";
import { GroupInviteScreen } from "../join-screen";
import { NewHiddenGroupScreen } from "../new-group-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  useSessionStore: Object.assign(
    (pick: (state: object) => unknown) => pick({ state: { status: "signedIn" } }),
    { getState: () => ({ generation: 1 }) },
  ),
  useMe: () => ({ user: { id: "me", handle: "me", displayName: "わたし" } }),
}));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.fn(),
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn() },
  useFocusEffect: (effect: () => void) => jest.requireActual("react").useEffect(effect, [effect]),
}));

const persona = (id: string, name: string, emoji: string) =>
  create(chat.PersonaSchema, { id, conversationId: "g1", name, emoji, color: 2, version: 1 });
const PERSONAS = [persona("p1", "のんびりギツネ", "🦊"), persona("p2", "きらきらペンギン", "🐧")];
const mine = personaPerson("p1");
const other = personaPerson("p2");

const group = (role: chat.MemberRole, extra: object = {}) =>
  create(chat.ConversationSchema, {
    id: "g1",
    kind: chat.ConversationKind.ANONYMOUS_GROUP,
    name: "そうだん室",
    memberCount: 2,
    viewer: { requestState: chat.RequestState.ACCEPTED, role, personaId: "p1" },
    ...extra,
  });

/** The server for one group: what was sent to it, by method. */
function server(answers: Record<string, unknown>) {
  const sent: [string, object][] = [];
  const all: Record<string, unknown> = {
    getCapabilities: { capabilities: create(chat.CapabilitiesSchema, { maxGroupMembers: 100 }) },
    getAssistSettings: { settings: create(chat.AssistSettingsSchema) },
    listMembers: {
      members: [
        { user: mine, role: chat.MemberRole.OWNER },
        { user: other, role: chat.MemberRole.MEMBER },
      ],
      page: { nextCursor: "" },
    },
    listGroupJoinRequests: { requests: [] },
    listFriends: { friends: [{ user: { id: "aoi", handle: "aoi" } }] },
    ...answers,
  };
  const service = new Proxy(
    {},
    {
      get: (_, method: string) => async (request: object) => {
        if (!/^(get|list|preview)/.test(method)) sent.push([method, request]);
        return all[method] ?? {};
      },
    },
  );
  const client = { service: () => service };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "me", api: client } as never);
  jest.mocked(isActive).mockReturnValue(true);
  return sent;
}

const show = (page: ReactNode) => {
  const queryClient = testQueryClient({ defaultOptions: { queries: { retry: false } } });
  // What came beside the rows of an answer (`Api.onAnswer`).
  keepPersonas(queryClient, PERSONAS);
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>{page}</QueryClientProvider>
    </SafeAreaProvider>,
  );
};

afterEach(() => jest.clearAllMocks());

const preview = (extra: object = {}) =>
  create(groupInvites.PreviewGroupInviteResponseSchema, {
    name: "そうだん室",
    memberCount: 2,
    anonymous: true,
    ...extra,
  });

it("says what is hidden and what is not before joining", async () => {
  server({ previewGroupInvite: preview() });
  await show(<GroupInviteScreen code="abc" />);
  expect(await screen.findByTestId("anonymous-notice")).toBeTruthy();
  expect(screen.getByText(/運営からは隠れないよ/)).toBeTruthy();
  expect(screen.queryByTestId("group-invite-message")).toBeNull();
});

it("asks to join with a few words where the group approves", async () => {
  const sent = server({ previewGroupInvite: preview({ joinApproval: true }) });
  await show(<GroupInviteScreen code="abc" />);
  await fireEvent.changeText(await screen.findByTestId("group-invite-message"), " 1年です ");
  await fireEvent.press(screen.getByTestId("invitation-join"));
  await waitFor(() =>
    expect(sent).toEqual([["joinGroupByInvite", { code: "abc", message: "1年です" }]]),
  );
});

it("shows a manager who asks as a persona, with what they wrote", async () => {
  server({ listGroupJoinRequests: { requests: [{ user: other, message: "1年です" }] } });
  await show(<JoinRequestsScreen conversationId="g1" />);
  expect(await screen.findByText("きらきらペンギン")).toBeTruthy();
  expect(screen.getByText("🐧")).toBeTruthy();
  expect(screen.getByText("1年です")).toBeTruthy();
});

it("lists personas, none of which opens a profile, and offers nothing that needs an account", async () => {
  server({ getConversation: { conversation: group(chat.MemberRole.OWNER), readCursors: [] } });
  await show(<ConversationInfoScreen conversationId="g1" />);
  await fireEvent.press(await screen.findByTestId("member-きらきらペンギン"));
  expect(router.push).not.toHaveBeenCalled();
  expect(screen.getByText("ここでは「のんびりギツネ」だよ")).toBeTruthy();
  expect(screen.queryByTestId("members-add")).toBeNull();
  expect(screen.queryByTestId("action-call")).toBeNull();
});

it("says how many members there are where the list is hidden", async () => {
  server({
    getConversation: {
      conversation: group(chat.MemberRole.MEMBER, { membersHidden: true }),
      readCursors: [],
    },
  });
  await show(<ConversationInfoScreen conversationId="g1" />);
  expect(await screen.findByTestId("members-hidden")).toBeTruthy();
  expect(screen.getByText("メンバー（2）")).toBeTruthy();
  expect(screen.queryByTestId("member-list")).toBeNull();
});

it("makes an anonymous group by its name alone", async () => {
  const sent = server({ createGroup: { conversation: group(chat.MemberRole.OWNER) } });
  await show(<NewHiddenGroupScreen kind="anonymous" />);
  expect(screen.getByTestId("anonymous-notice")).toBeTruthy();
  expect(screen.queryByTestId("pick-search")).toBeNull();
  await fireEvent.changeText(screen.getByTestId("group-name"), "そうだん室");
  await fireEvent.press(screen.getByTestId("group-create"));
  await waitFor(() =>
    expect(sent).toEqual([
      ["createGroup", { name: "そうだん室", iconAssetId: "", anonymous: true }],
    ]),
  );
});

const info = async (role: chat.MemberRole, answers: object = {}, extra: object = {}) => {
  const conversation = group(role, extra);
  const sent = server({
    getConversation: { conversation, readCursors: [] },
    updateGroup: { conversation },
    updatePersona: { conversation },
    ...answers,
  });
  await show(<ConversationInfoScreen conversationId="g1" />);
  await screen.findByTestId("shown-as");
  return sent;
};

it("gives a manager the group's settings, and a member none of them", async () => {
  const sent = await info(chat.MemberRole.OWNER);
  await fireEvent(screen.getByTestId("group-only-managers"), "valueChange", true);
  await waitFor(() =>
    expect(sent).toEqual([["updateGroup", { conversationId: "g1", onlyManagersPost: true }]]),
  );
});

it("offers a member no settings and no silencing", async () => {
  await info(chat.MemberRole.MEMBER);
  await screen.findByTestId("member-きらきらペンギン");
  expect(screen.queryByTestId("group-only-managers")).toBeNull();
  expect(screen.queryByTestId("member-きらきらペンギン-menu")).toBeNull();
});

it("silences a member for a time", async () => {
  const sent = await info(chat.MemberRole.OWNER);
  await fireEvent.press(await screen.findByTestId("member-きらきらペンギン-menu"));
  await fireEvent.press(screen.getByTestId("sheet-silence"));
  await fireEvent.press(await screen.findByTestId("sheet-silence-hour"));
  await waitFor(() =>
    expect(sent).toEqual([
      [
        "silenceMember",
        {
          conversationId: "g1",
          userId: "p2",
          silenced: true,
          silencedUntil: expect.anything(),
        },
      ],
    ]),
  );
});

it("shows who is silenced, and lifts it", async () => {
  const sent = await info(chat.MemberRole.OWNER, {
    listMembers: {
      members: [{ user: other, role: chat.MemberRole.MEMBER, silenced: true }],
      page: { nextCursor: "" },
    },
  });
  expect(await screen.findByText("停止中")).toBeTruthy();
  await fireEvent.press(screen.getByTestId("member-きらきらペンギン-menu"));
  await fireEvent.press(screen.getByTestId("sheet-unsilence"));
  await waitFor(() =>
    expect(sent[0]).toEqual([
      "silenceMember",
      { conversationId: "g1", userId: "p2", silenced: false, silencedUntil: undefined },
    ]),
  );
});

it("changes the viewer's own persona", async () => {
  const sent = await info(chat.MemberRole.MEMBER);
  await fireEvent.press(screen.getByTestId("shown-as"));
  await fireEvent.changeText(await screen.findByTestId("persona-name"), "ねむいクマ");
  await fireEvent.press(screen.getByTestId("persona-color-cfd6e2"));
  await fireEvent.press(screen.getByTestId("persona-save"));
  await waitFor(() =>
    expect(sent).toEqual([
      ["updatePersona", { conversationId: "g1", name: "ねむいクマ", emoji: "🦊", color: 11 }],
    ]),
  );
});
