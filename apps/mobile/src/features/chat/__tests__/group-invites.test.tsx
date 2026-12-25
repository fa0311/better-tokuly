import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, chat, create, groupInvites } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { screenFor } from "#/seams/links";
import { answerNextConfirm, said } from "#/testing/overlays";
import { person } from "#/testing/person";
import { testQueryClient } from "#/testing/query";
import { GroupInviteDetailScreen, GroupInvitesScreen } from "../invites-screen";
import { JoinRequestsScreen } from "../join-requests-screen";
import { GroupInviteScreen } from "../join-screen";
import { RemovedMembersScreen } from "../removed-members-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/session/store", () => ({ useMe: () => ({ user: { id: "me" } }) }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), setParams: jest.fn() },
}));

const account = { id: "aoi", handle: "aoi", displayName: "あおい" };
const aoi = person(account);
const invite = (id: string, over: object = {}) =>
  create(groupInvites.GroupInviteSchema, {
    id,
    code: `${id}Code0123456789`,
    url: `https://tokuly.example/join/group/${id}Code0123456789`,
    creator: account,
    active: true,
    ...over,
  });
const group = (role: chat.MemberRole, membersCanInvite = false) =>
  create(chat.ConversationSchema, {
    id: "g1",
    kind: chat.ConversationKind.GROUP,
    name: "放課後メンバー",
    membersCanInvite,
    viewer: { requestState: chat.RequestState.ACCEPTED, role },
  });

/** The server for one group: what was sent to it, by method. */
function server(answers: Record<string, unknown> = {}, role = chat.MemberRole.OWNER) {
  const sent: string[] = [];
  const conversation = group(role, true);
  const all: Record<string, unknown> = {
    getConversation: { conversation, readCursors: [] },
    listGroupInvites: { invites: [invite("a")] },
    listGroupInviteUses: { uses: [], page: { nextCursor: "" } },
    listGroupJoinRequests: { requests: [{ user: aoi }] },
    listRemovedMembers: { members: [{ user: aoi }], page: { nextCursor: "" } },
    updateGroup: { conversation },
    ...answers,
  };
  const service = new Proxy(
    {},
    {
      get: (_, method: string) => async (request: object) => {
        if (!/^(get|list|preview)/.test(method)) sent.push(`${method} ${JSON.stringify(request)}`);
        const answer = all[method] ?? {};
        if (answer instanceof Error) throw answer;
        return answer;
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

const show = (screenOf: ReactNode) =>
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
        {screenOf}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

afterEach(() => jest.clearAllMocks());

it("opens the group's page for an invite's link", () => {
  expect(screenFor("/join/group/Ab12Cd34Ef56Gh78")).toBe("/chat/join/Ab12Cd34Ef56Gh78");
});

it("makes a link for a week and opens it", async () => {
  const sent = server({ createGroupInvite: { invite: invite("new") } });
  await show(<GroupInvitesScreen conversationId="g1" />);
  await fireEvent.press(await screen.findByTestId("invite-create"));
  await waitFor(() =>
    expect(router.push).toHaveBeenCalledWith({
      pathname: "/chat/[id]/invites/[invite]",
      params: { id: "g1", invite: "new" },
    }),
  );
  expect(sent).toEqual([
    'createGroupInvite {"conversationId":"g1","expiresInSeconds":604800,"maxUses":0}',
  ]);
});

it("leaves the group's rules to its managers", async () => {
  server({}, chat.MemberRole.MEMBER);
  await show(<GroupInvitesScreen conversationId="g1" />);
  expect(await screen.findByTestId("invite-create")).toBeTruthy();
  expect(screen.queryByTestId("invites-approval")).toBeNull();
});

it("ends a link once asked, and goes back", async () => {
  const sent = server();
  await show(<GroupInviteDetailScreen conversationId="g1" inviteId="a" />);
  await fireEvent.press(await screen.findByTestId("invite-revoke"));
  await answerNextConfirm(true);
  await waitFor(() => expect(router.back).toHaveBeenCalled());
  expect(sent).toEqual(['revokeGroupInvite {"conversationId":"g1","inviteId":"a"}']);
});

it("shows the new link in place of one that was reset", async () => {
  server({ resetGroupInvite: { invite: invite("b") } });
  await show(<GroupInviteDetailScreen conversationId="g1" inviteId="a" />);
  await fireEvent.press(await screen.findByTestId("invite-reset"));
  await answerNextConfirm(true);
  await waitFor(() => expect(router.setParams).toHaveBeenCalledWith({ invite: "b" }));
});

it("offers no code to pass on once a link ended", async () => {
  server({ listGroupInvites: { invites: [invite("a", { active: false, useCount: 2 })] } });
  await show(<GroupInviteDetailScreen conversationId="g1" inviteId="a" />);
  expect(await screen.findByText("2人が使用 · もう使えないよ")).toBeTruthy();
  expect(screen.queryByTestId("invite-qr")).toBeNull();
  expect(screen.queryByTestId("invite-revoke")).toBeNull();
});

it("neither limits nor counts who comes by a link of an anonymous group", async () => {
  const conversation = create(chat.ConversationSchema, {
    ...group(chat.MemberRole.OWNER),
    kind: chat.ConversationKind.ANONYMOUS_GROUP,
  });
  server({
    getConversation: { conversation, readCursors: [] },
    listGroupInvites: { invites: [invite("a", { creator: undefined })] },
  });
  await show(<GroupInvitesScreen conversationId="g1" />);
  expect(await screen.findByTestId("invite-expiry")).toBeTruthy();
  expect(screen.queryByTestId("invite-uses")).toBeNull();
  expect(screen.queryByText(/人が使用/)).toBeNull();
});

it("lets a waiting person in", async () => {
  const sent = server();
  await show(<JoinRequestsScreen conversationId="g1" />);
  await fireEvent.press(await screen.findByTestId("approve-aoi"));
  await waitFor(() => expect(said).toHaveBeenCalledWith("あおいが参加したよ！"));
  expect(sent).toEqual([
    'respondToGroupJoinRequest {"conversationId":"g1","userId":"aoi","approve":true}',
  ]);
});

it("takes a removal back", async () => {
  const sent = server();
  await show(<RemovedMembersScreen conversationId="g1" />);
  await fireEvent.press(await screen.findByTestId("allow-aoi"));
  await waitFor(() =>
    expect(sent).toEqual(['allowRemovedMember {"conversationId":"g1","userId":"aoi"}']),
  );
});

describe("the page an invite opens", () => {
  const preview = { name: "放課後メンバー", memberCount: 3, conversationId: "" };

  it("joins and opens the conversation", async () => {
    server({
      previewGroupInvite: { ...preview, standing: groupInvites.GroupInviteStanding.NONE },
      joinGroupByInvite: {
        standing: groupInvites.GroupInviteStanding.MEMBER,
        conversation: group(chat.MemberRole.MEMBER),
      },
    });
    await show(<GroupInviteScreen code="abc" />);
    await fireEvent.press(await screen.findByTestId("group-invite-join"));
    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith({
        pathname: "/chat/[id]",
        params: { id: "g1" },
      }),
    );
  });

  it("waits where the managers approve", async () => {
    server({
      previewGroupInvite: { ...preview, standing: groupInvites.GroupInviteStanding.REQUESTED },
    });
    await show(<GroupInviteScreen code="abc" />);
    expect(await screen.findByTestId("group-invite-requested")).toBeTruthy();
    expect(screen.queryByTestId("group-invite-join")).toBeNull();
  });

  it.each([
    ["INVITE_INVALID", Code.NotFound, "この招待は使えないみたい"],
    ["TOO_MANY_MEMBERS", Code.FailedPrecondition, "メンバーがいっぱいだよ"],
    ["REMOVED_FROM_GROUP", Code.PermissionDenied, "このグループから外されているよ"],
  ])("says why a link lets them in no more: %s", async (reason, code, text) => {
    server({
      previewGroupInvite: new ConnectError("no", code, new Headers({ "x-tokuly-error": reason })),
    });
    await show(<GroupInviteScreen code="abc" />);
    expect(await screen.findByTestId("group-invite-invalid")).toBeTruthy();
    expect(screen.getByText(text)).toBeTruthy();
  });
});
