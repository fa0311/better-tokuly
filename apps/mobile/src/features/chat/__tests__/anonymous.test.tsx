import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { chat, create, groupInvites } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { ConversationInfoScreen } from "../info-screen";
import { JoinRequestsScreen } from "../join-requests-screen";
import { GroupInviteScreen } from "../join-screen";
import { NewGroupScreen } from "../new-group-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  useMe: () => ({ user: { id: "me", handle: "me", displayName: "わたし" } }),
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), navigate: jest.fn() },
}));

const persona = (id: string, displayName: string, emoji: string) => ({
  id,
  displayName,
  persona: { emoji, color: 2 },
});
const mine = persona("p1", "のんびりギツネ", "🦊");
const other = persona("p2", "きらきらペンギン", "🐧");

const group = (role: chat.MemberRole, extra: object = {}) =>
  create(chat.ConversationSchema, {
    id: "g1",
    kind: chat.ConversationKind.ANONYMOUS_GROUP,
    name: "そうだん室",
    memberCount: 2,
    viewer: { requestState: chat.RequestState.ACCEPTED, role, shownAs: mine },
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

const show = (page: ReactNode) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        {page}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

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
  await fireEvent.press(screen.getByTestId("group-invite-join"));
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
  await show(<NewGroupScreen anonymous />);
  expect(screen.getByTestId("anonymous-notice")).toBeTruthy();
  expect(screen.queryByTestId("group-search")).toBeNull();
  await fireEvent.changeText(screen.getByTestId("group-name"), "そうだん室");
  await fireEvent.press(screen.getByTestId("group-create"));
  await waitFor(() =>
    expect(sent).toEqual([
      ["createGroup", { name: "そうだん室", memberIds: [], iconAssetId: "", anonymous: true }],
    ]),
  );
});
