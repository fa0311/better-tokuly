import { onlineManager, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { Code, ConnectError, community, create, media } from "@tokuly/api";
import * as dev from "@tokuly/api/gen/tokuly/dev/v1/dev_pb.js";
import type { Ownership } from "@tokuly/core/query";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { pendingConfirms } from "#/components/confirm";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { WEB_URL } from "#/lib/config";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { ManageScreen, ManageSectionScreen } from "../manage/manage-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({ subscribe: () => ({ release: () => {} }), start: () => {} }),
}));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ roles: [] }),
}));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  Stack: jest.requireActual("#/testing/header").Stack,
  router: { push: jest.fn(), dismissTo: jest.fn() },
  usePreventRemove: jest.fn(),
}));

const P = community.Permission;
const EVERYTHING = [
  P.CREATE_INVITE,
  P.MODERATE_CONTENT,
  P.MANAGE_MEMBERS,
  P.VIEW_MODERATION_LOG,
  P.MANAGE_SAFETY,
  P.MANAGE_CHANNELS,
  P.MANAGE_COMMUNITY,
  P.REVEAL_AUTHOR,
  P.DELETE_COMMUNITY,
];
const person = (id: string) => ({ id, handle: `h_${id}`, displayName: `P ${id}` });
const refused = (reason: string) =>
  new ConnectError("", Code.FailedPrecondition, { "x-tokuly-error": reason });

function server(methods: Record<string, unknown> = {}, permissions = EVERYTHING) {
  const neko = create(community.CommunitySchema, {
    id: "c1",
    handle: "neko",
    name: "ねこ部",
    category: community.CommunityCategory.GAME,
    visibility: community.CommunityVisibility.PUBLIC,
    settings: { membersCanInvite: true },
    viewer: { status: community.MembershipStatus.MEMBER, permissions, pendingRequestCount: 2 },
  });
  const service = {
    getCommunity: async () => ({ community: neko }),
    checkHandle: async () => ({ available: true, reason: "" }),
    updateCommunity: jest.fn(async (request: Partial<community.UpdateCommunityRequest>) => ({
      community: { ...neko, handle: request.handle ?? "neko", name: request.name ?? neko.name },
    })),
    deleteCommunity: jest.fn(async () => ({})),
    ...methods,
  };
  const client = { service: () => service };
  jest.mocked(api).mockReturnValue(client as never);
  jest.mocked(currentAccount).mockReturnValue({ api: client } as never);
  jest.mocked(isActive).mockReturnValue(true);
  return service;
}

const show = (section?: string, owner?: () => Ownership) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } }, owner)}
      >
        {section ? (
          <ManageSectionScreen handle="neko" section={section} />
        ) : (
          <ManageScreen handle="neko" />
        )}
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

beforeEach(() => jest.clearAllMocks());
afterEach(() => onlineManager.setOnline(true));

describe("the staff's pages of a community", () => {
  it("are offered and opened by what the server lets the viewer do", async () => {
    server({}, [P.CREATE_INVITE, P.MANAGE_MEMBERS]);
    await show();
    await fireEvent.press(await screen.findByTestId("manage-requests"));
    expect(router.push).toHaveBeenCalledWith("/g/neko/manage/requests");
    expect(screen.getByTestId("manage-bans")).toBeOnTheScreen();
    expect(screen.queryByTestId("manage-safety")).toBeNull();
    await screen.unmount();
    const listed = jest.fn();
    server({ getSafetySettings: listed }, [P.CREATE_INVITE]);
    await show("safety");
    await screen.findByTestId("manage-denied");
    expect(listed).not.toHaveBeenCalled();
  });

  it("keeps a lifted ban in its place, so that the next one does not come under the finger", async () => {
    let bans = ["a", "b"].map((id) => ({
      user: person(id),
      reason: "宣伝",
      createdAt: { seconds: 1n },
    }));
    const unbanMember = jest.fn(async ({ userId }: { userId: string }) => {
      bans = bans.filter(({ user }) => user.id !== userId);
      return {};
    });
    server({ listBans: async () => ({ bans }), unbanMember });
    await show("bans");
    await screen.findByTestId("ban-h_a");
    await fireEvent.press(screen.getAllByTestId("ban-lift")[0]!);
    expect(await screen.findByTestId("decided")).toHaveTextContent(/BANを解除したよ/);
    expect(screen.getByTestId("ban-h_a")).toBeOnTheScreen();
    expect(screen.getByTestId("ban-h_b")).toBeOnTheScreen();
    expect(unbanMember).toHaveBeenCalledTimes(1);
  });

  it("answers a join request once, and not later when the network was away", async () => {
    let waiting = [{ id: "r1", user: person("a"), answers: [{ question: "Q", answer: "2-B" }] }];
    const respondJoinRequest = jest.fn(async () => {
      waiting = [];
      return {};
    });
    server({ listJoinRequests: async () => ({ requests: waiting }), respondJoinRequest });
    await show("requests");
    await screen.findByText("2-B");
    respondJoinRequest.mockRejectedValueOnce(new ConnectError("", Code.Unavailable));
    await act(async () => onlineManager.setOnline(false));
    await fireEvent.press(screen.getByTestId("request-approve"));
    await waitFor(() => expect(said).toHaveBeenCalledTimes(1));
    await act(async () => onlineManager.setOnline(true));
    expect(respondJoinRequest).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByTestId("request-approve"));
    expect(await screen.findByTestId("decided")).toHaveTextContent(/承認したよ！/);
    expect(screen.getByTestId("request-h_a")).toBeOnTheScreen();
    expect(respondJoinRequest).toHaveBeenLastCalledWith({ requestId: "r1", approve: true });
    expect(respondJoinRequest).toHaveBeenCalledTimes(2);
  });

  it("removes a held post with a reason, and says in the dialog when it may not", async () => {
    const reviewPost = jest.fn(async (_: unknown) => ({}));
    server({
      listReviewQueue: async () => ({
        items: [
          create(community.ReviewItemSchema, {
            post: { case: "reply", value: { id: "p1", threadId: "t1", body: "held" } },
            threadTitle: "A thread",
          }),
        ],
      }),
      reviewPost,
    });
    await show("queue");
    await fireEvent.press(await screen.findByTestId("queue-remove"));
    await fireEvent.changeText(screen.getByTestId("queue-removal-reason"), " rude ");
    reviewPost.mockRejectedValueOnce(refused("CONFLICT_OF_INTEREST"));
    await fireEvent.press(screen.getByTestId("queue-removal-ok"));
    await screen.findByTestId("queue-removal-error");
    expect(said).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("queue-removal-ok"));
    await waitFor(() => expect(screen.queryByTestId("queue-removal-reason")).toBeNull());
    expect(reviewPost).toHaveBeenLastCalledWith({
      post: { post: { case: "replyId", value: "p1" } },
      decision: community.ReviewDecision.REMOVE,
      reason: "rude",
    });
  });

  it("draws the card of a held post's link, as its thread does: a mini app's, or another site's", async () => {
    const appId = "0193b7a2-1c2d-7e3f-8a9b-0c1d2e3f4a5b";
    server({
      listReviewQueue: async () => ({
        items: [
          create(community.ReviewItemSchema, {
            post: {
              case: "thread",
              value: { id: "t1", body: `これで割ろう ${WEB_URL}/miniapps/${appId}` },
            },
          }),
          create(community.ReviewItemSchema, {
            post: {
              case: "reply",
              value: {
                id: "p1",
                threadId: "t1",
                body: "https://news.example/a",
                linkPreview: {
                  url: "https://news.example/a",
                  title: "ねこの日",
                  state: media.LinkPreviewState.CARD,
                },
              },
            },
          }),
        ],
      }),
      getMiniApp: async () => ({
        miniApp: create(dev.MiniAppSchema, {
          appId,
          name: "割り勘",
          origin: "https://apps.example",
        }),
        grantedScopes: [],
      }),
    });
    await show("queue");
    const held = within(await screen.findByTestId("queue-t1"));
    await fireEvent.press(await held.findByTestId("mini-app-card"));
    expect(router.push).toHaveBeenCalledWith({ pathname: "/miniapps/[id]", params: { id: appId } });
    expect(within(screen.getByTestId("queue-p1")).getByText("ねこの日")).toBeOnTheScreen();
  });

  it("looks up an anonymous author only with a reason, and forgets the answer", async () => {
    const revealAuthor = jest.fn(async () => ({
      author: person("secret"),
      role: community.MemberRole.UNSPECIFIED,
    }));
    server({
      listReviewQueue: async () => ({
        items: [
          create(community.ReviewItemSchema, {
            post: { case: "thread", value: { id: "t1", pseudonym: { emoji: "🐧", tag: "k3f9" } } },
          }),
        ],
      }),
      revealAuthor,
    });
    await show("queue");
    const lookUp = async () => {
      await fireEvent.press(await screen.findByTestId("queue-t1-menu"));
      await fireEvent.press(await screen.findByTestId("sheet-reveal"));
    };
    await lookUp();
    await fireEvent.press(screen.getByTestId("reveal-confirm"));
    expect(await screen.findByText("理由を書いてね")).toBeOnTheScreen();
    expect(revealAuthor).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByTestId("reveal-reason"), "a report");
    await fireEvent.press(screen.getByTestId("reveal-confirm"));
    await screen.findByText("P secret");
    await fireEvent.press(screen.getByTestId("reveal-close"));
    expect(screen.queryByText("P secret")).toBeNull();
    await lookUp();
    expect(screen.queryByText("P secret")).toBeNull();
    expect(screen.getByTestId("reveal-reason").props.value).toBe("");
    expect(revealAuthor).toHaveBeenCalledTimes(1);
  });

  it("makes an invite and shows it to be scanned", async () => {
    const createInvite = jest.fn(async (_: unknown) => ({
      invite: create(community.InviteSchema, {
        id: "i1",
        code: "Ab12Cd34Ef",
        url: "https://tokuly.example/join/Ab12Cd34Ef",
      }),
    }));
    server({ listInvites: async () => ({ invites: [] }), createInvite });
    await show("invites");
    await fireEvent.press(await screen.findByTestId("invite-uses-5"));
    await fireEvent.press(screen.getByTestId("invite-create"));
    await screen.findByTestId("invite-qr");
    expect(screen.getByText("Ab12Cd34Ef")).toBeOnTheScreen();
    expect(createInvite).toHaveBeenCalledWith({
      communityId: "c1",
      expiresInSeconds: 604_800,
      maxUses: 5,
      note: "",
    });
  });

  it("asks once before revoking an invite, and revokes it as the account that was asked", async () => {
    const revokeInvite = jest.fn(async (_: unknown) => ({}));
    server({
      listInvites: async () => ({
        invites: [
          create(community.InviteSchema, {
            id: "i1",
            code: "Ab12Cd34Ef",
            url: "https://tokuly.example/join/Ab12Cd34Ef",
          }),
        ],
      }),
      revokeInvite,
    });
    // The page's client is this account's alone, as in the app: whose the page is stays so.
    let here = true;
    await show("invites", () => ({ maySend: () => here, mayHear: () => here }));
    await fireEvent.press(await screen.findByTestId("invite-Ab12Cd34Ef"));
    const revoke = await screen.findByTestId("invite-revoke");
    await fireEvent.press(revoke);
    await fireEvent.press(revoke);
    expect(pendingConfirms()).toHaveLength(1);
    // Another account took over while the question stood there.
    here = false;
    await answerNextConfirm(true);
    await act(async () => {});
    expect(revokeInvite).not.toHaveBeenCalled();
    here = true;
    await fireEvent.press(revoke);
    await answerNextConfirm(true);
    await waitFor(() => expect(revokeInvite).toHaveBeenCalledWith({ inviteId: "i1" }));
    expect(revokeInvite).toHaveBeenCalledTimes(1);
  });

  it("adds and removes one muted word at a time, and shows what the server has then", async () => {
    let stored = ["spam"];
    const answer = () => ({ settings: { mutedWords: stored } });
    const addMutedWord = jest.fn(async ({ word }: { word: string }) => {
      stored = [...stored, word];
      return answer();
    });
    const removeMutedWord = jest.fn(async ({ word }: { word: string }) => {
      stored = stored.filter((each) => each !== word);
      return answer();
    });
    server({
      getSafetySettings: async () => answer(),
      listChannels: async () => ({ channels: [] }),
      addMutedWord,
      removeMutedWord,
    });
    await show("safety");
    const field = await screen.findByTestId("muted-word");
    // Another moderator changed the list since: a word it still shows can be added again.
    stored = ["other"];
    await fireEvent.changeText(field, "spam");
    await fireEvent.press(screen.getByTestId("muted-word-add"));
    await screen.findByTestId("muted-word-remove-other");
    expect(addMutedWord).toHaveBeenCalledWith({ communityId: "c1", word: "spam" });
    await waitFor(() => expect(screen.getByTestId("muted-word").props.value).toBe(""));
    await fireEvent.press(screen.getByTestId("muted-word-remove-other"));
    await waitFor(() => expect(screen.queryByTestId("muted-word-remove-other")).toBeNull());
    expect(removeMutedWord).toHaveBeenCalledWith({ communityId: "c1", word: "other" });
    expect(stored).toEqual(["spam"]);
  });

  it("does not change the anonymity of a channel that has threads, and asks before deleting", async () => {
    const channel = { posting: community.PostingPolicy.EVERYONE, emoji: "💬" };
    const updateChannel = jest.fn(async (_: unknown) => ({}));
    const deleteChannel = jest.fn(async (_: unknown) => ({}));
    server({
      listChannels: async () => ({
        channels: [
          create(community.ChannelSchema, { ...channel, id: "a", name: "A", threadCount: 3 }),
          create(community.ChannelSchema, { ...channel, id: "b", name: "B" }),
        ],
      }),
      updateChannel,
      deleteChannel,
    });
    await show("channels");
    await fireEvent.press(await screen.findByTestId("channel-edit-a"));
    await fireEvent.changeText(screen.getByTestId("channel-form-name"), "AA");
    await fireEvent.press(screen.getByTestId("channel-form-save"));
    await waitFor(() => expect(updateChannel).toHaveBeenCalledTimes(1));
    expect(updateChannel).toHaveBeenLastCalledWith({ channelId: "a", name: "AA" });
    await fireEvent.press(await screen.findByTestId("channel-delete-b"));
    await answerNextConfirm(false);
    expect(deleteChannel).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("channel-delete-b"));
    await answerNextConfirm(true);
    await waitFor(() => expect(deleteChannel).toHaveBeenCalledWith({ channelId: "b" }));
  });

  it("saves only what was changed, points at a rule left empty, and follows a new handle", async () => {
    const service = server();
    await show("settings");
    const name = await screen.findByTestId("community-name");
    expect(screen.getByTestId("community-save")).toBeDisabled();
    await fireEvent.changeText(name, "いぬ部");
    await fireEvent.press(screen.getByTestId("community-rule-add"));
    await fireEvent.press(screen.getByTestId("community-save"));
    expect(service.updateCommunity).not.toHaveBeenCalled();
    await fireEvent.press(screen.getByTestId("community-rule-remove-0"));
    await fireEvent.press(screen.getByTestId("community-save"));
    await waitFor(() => expect(service.updateCommunity).toHaveBeenCalledTimes(1));
    const sent = service.updateCommunity.mock.lastCall?.[0] ?? {};
    expect(Object.entries(sent).filter(([, value]) => value !== undefined)).toEqual([
      ["communityId", "c1"],
      ["name", "いぬ部"],
    ]);
    expect(router.dismissTo).not.toHaveBeenCalled();

    await fireEvent.changeText(screen.getByTestId("community-handle"), "Inu");
    await waitFor(() => expect(screen.getByTestId("community-save")).toBeEnabled());
    await fireEvent.press(screen.getByTestId("community-save"));
    await waitFor(() => expect(router.dismissTo).toHaveBeenLastCalledWith("/g/inu"));
    expect(router.dismissTo).toHaveBeenCalledWith("/g/neko");
  });

  it("keeps what is typed while a save is on its way", async () => {
    const service = server();
    let answer = () => {};
    const saved = await service.updateCommunity({ name: "いぬ部" });
    service.updateCommunity.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          answer = () => resolve(saved);
        }),
    );
    await show("settings");
    await fireEvent.changeText(await screen.findByTestId("community-name"), "いぬ部");
    await fireEvent.press(screen.getByTestId("community-save"));
    await fireEvent.changeText(screen.getByTestId("community-description"), "わんわん");
    await act(async () => answer());
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(screen.getByTestId("community-name").props.value).toBe("いぬ部");
    expect(screen.getByTestId("community-description").props.value).toBe("わんわん");
    expect(screen.getByTestId("community-save")).toBeEnabled();
  });

  it("closes the community only once its handle was typed", async () => {
    const service = server();
    await show("settings");
    await fireEvent.press(await screen.findByTestId("community-close"));
    await fireEvent.changeText(screen.getByTestId("community-closing-handle"), "nek");
    expect(screen.getByTestId("community-closing-ok")).toBeDisabled();
    await fireEvent.changeText(screen.getByTestId("community-closing-handle"), "neko");
    await fireEvent.press(screen.getByTestId("community-closing-ok"));
    await waitFor(() => expect(service.deleteCommunity).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(router.dismissTo).toHaveBeenLastCalledWith("/communities"));
  });
});
