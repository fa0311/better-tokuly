import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { Code, ConnectError, community, create, toMillis } from "@tokuly/api";
import type { Ownership } from "@tokuly/core/query";
import { router } from "expo-router";
import { NavigationContext } from "expo-router/react-navigation";
import type { ComponentProps } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { useDrafts } from "#/features/session/drafts";
import { api } from "#/lib/api";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { MembersScreen } from "../members-screen";
import { ThreadScreen } from "../thread-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({ subscribe: () => ({ release: () => {} }), start: () => {} }),
}));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ user: { id: "me" }, roles: [] }),
}));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("#/features/friends/message", () => ({ messageFriend: jest.fn() }));
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  useFocusEffect: () => undefined,
  router: { push: jest.fn(), dismissTo: jest.fn() },
  Stack: { Screen: () => null },
}));

const P = community.Permission;
const R = community.MemberRole;
const MODERATOR = [P.POST, P.MODERATE_CONTENT, P.MANAGE_MEMBERS, P.ANNOUNCE, P.REVEAL_AUTHOR];

const person = (id: string, role: community.MemberRole) =>
  create(community.MemberSchema, {
    user: { id, handle: `h_${id}`, displayName: `P ${id}` },
    role,
    reach: { messages: id === "a", calls: false },
  });

function server(
  methods: Record<string, unknown> = {},
  viewer = { role: R.MODERATOR, permissions: MODERATOR },
) {
  const service = {
    getCommunity: async () => ({
      community: create(community.CommunitySchema, {
        id: "c1",
        handle: "neko",
        name: "ねこ部",
        visibility: community.CommunityVisibility.PUBLIC,
        viewer: { status: community.MembershipStatus.MEMBER, ...viewer },
      }),
    }),
    listMembers: async () => ({
      members: [person("a", R.MEMBER), person("boss", R.ADMIN), person("me", viewer.role)],
    }),
    getThread: async () => ({ thread }),
    listReplies: async () => ({ replies: [reply] }),
    markRead: async () => ({}),
    batchGetEngagement: async () => ({ engagements: [] }),
    ...methods,
  };
  const client = { service: () => service };
  jest.mocked(api).mockReturnValue(client as never);
  jest.mocked(currentAccount).mockReturnValue({ api: client } as never);
  jest.mocked(isActive).mockReturnValue(true);
}

const thread = create(community.ThreadSchema, {
  id: "t1",
  shortId: "abc",
  communityId: "c1",
  title: "ねこの日",
  body: "あつまれ",
  replyCount: 1,
  viewer: { canModerate: true, canDelete: true, canReply: true },
});
const reply = create(community.ReplySchema, {
  id: "r1",
  threadId: "t1",
  number: 1,
  body: "いやなこと",
  viewer: { canDelete: true },
});

/** Whether the screen shown is the one in front. */
let inFront = true;
const navigation = {
  isFocused: () => inFront,
  addListener: () => () => {},
} as unknown as ComponentProps<typeof NavigationContext.Provider>["value"];

const show = (page: "members" | "thread", owner?: () => Ownership) =>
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
        <NavigationContext.Provider value={navigation}>
          {page === "members" ? (
            <MembersScreen handle="neko" />
          ) : (
            <ThreadScreen handle="neko" threadId="abc" />
          )}
        </NavigationContext.Provider>
      </QueryClientProvider>
    </SafeAreaProvider>,
  );

const choose = async (menu: string, entry: string) => {
  await fireEvent.press(await screen.findByTestId(menu));
  await fireEvent.press(await screen.findByTestId(`sheet-${entry}`));
};
const refused = new ConnectError("", Code.PermissionDenied);

beforeEach(() => {
  jest.clearAllMocks();
  inFront = true;
});

describe("a member's menu", () => {
  it("marks the viewer's own row", async () => {
    server();
    await show("members");
    const mine = await screen.findByTestId("member-h_me");
    expect(within(mine).getByText("（あなた）")).toBeOnTheScreen();
    expect(screen.getAllByText("（あなた）")).toHaveLength(1);
  });

  it("offers the staff's actions only on those below them", async () => {
    server();
    await show("members");
    await fireEvent.press(await screen.findByTestId("member-h_a-menu"));
    expect(screen.getByTestId("sheet-ban")).toBeOnTheScreen();
    expect(screen.queryByTestId("sheet-role-moderator")).toBeNull();
    expect(screen.getByTestId("sheet-message")).toBeOnTheScreen();
    for (const who of ["boss", "me"]) {
      await fireEvent.press(screen.getByTestId(`member-h_${who}-menu`));
      expect(screen.getByTestId("sheet-profile")).toBeOnTheScreen();
      expect(screen.queryByTestId("sheet-ban")).toBeNull();
      expect(screen.queryByTestId("sheet-timeout")).toBeNull();
    }
    // The last one opened is the person's own entry; neither they nor who takes none is written to.
    expect(screen.queryByTestId("sheet-message")).toBeNull();
  });

  it("offers a plain member nothing of the staff's", async () => {
    server({}, { role: R.MEMBER, permissions: [P.POST] });
    await show("members");
    await fireEvent.press(await screen.findByTestId("member-h_a-menu"));
    expect(screen.getByTestId("sheet-message")).toBeOnTheScreen();
    expect(screen.queryByTestId("sheet-remove")).toBeNull();
  });

  it("bans with a reason and a length, says a refusal in the dialog, and drops them at once", async () => {
    const banMember = jest.fn(async (_: community.BanMemberRequest) => ({}));
    server({ banMember });
    await show("members");
    await choose("member-h_a-menu", "ban");
    await fireEvent.press(screen.getByTestId("member-ban-ok"));
    expect(banMember).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByTestId("member-ban-reason"), " spam ");
    await fireEvent.press(screen.getByTestId("member-length-86400"));
    banMember.mockRejectedValueOnce(refused);
    await fireEvent.press(screen.getByTestId("member-ban-ok"));
    await screen.findByTestId("member-ban-error");
    expect(screen.getByTestId("member-ban-reason").props.value).toBe(" spam ");
    expect(said).not.toHaveBeenCalled();
    server({ banMember, listMembers: () => new Promise(() => {}) });
    await fireEvent.press(screen.getByTestId("member-ban-ok"));
    await waitFor(() => expect(screen.queryByTestId("member-h_a")).toBeNull());
    const sent = banMember.mock.lastCall?.[0];
    expect(sent).toMatchObject({ communityId: "c1", userId: "a", reason: "spam" });
    const left = toMillis(sent!.expiresAt!) - Date.now();
    expect(left).toBeGreaterThan(86_000_000);
    expect(left).toBeLessThanOrEqual(86_400_000);
  });

  it("asks before giving the community away, for the account that was asked", async () => {
    const transferOwnership = jest.fn(async () => ({}));
    server(
      { transferOwnership },
      { role: R.OWNER, permissions: [...MODERATOR, P.MANAGE_ROLES, P.TRANSFER_OWNERSHIP] },
    );
    let here = true;
    await show("members", () => ({ maySend: () => here, mayHear: () => here }));
    await choose("member-h_boss-menu", "transfer");
    here = false;
    await answerNextConfirm(true);
    await act(async () => {});
    expect(transferOwnership).not.toHaveBeenCalled();
    here = true;
    await choose("member-h_boss-menu", "transfer");
    await answerNextConfirm(true);
    await waitFor(() =>
      expect(transferOwnership).toHaveBeenCalledWith({ communityId: "c1", userId: "boss" }),
    );
  });
});

describe("the menu of a thread and its replies", () => {
  it("locks a thread and shows that it is", async () => {
    const lockThread = jest.fn(async () => ({
      thread: { ...thread, locked: true, viewer: { ...thread.viewer!, canReply: false } },
    }));
    server({ lockThread });
    await show("thread");
    await choose("thread-more", "lock");
    await screen.findByTestId("thread-flags");
    expect(screen.getByTestId("reply-blocked")).toBeOnTheScreen();
    expect(lockThread).toHaveBeenCalledWith({ threadId: "t1", locked: true });
  });

  it("takes one mark at a time, and shows that the others wait", async () => {
    server({ pinThread: () => new Promise(() => {}) });
    await show("thread");
    await choose("thread-more", "pin");
    // A menu shows what held when it was opened, and that a write is on its way is told a tick
    // after the press: opened again until then.
    await waitFor(async () => {
      await fireEvent.press(screen.getByTestId("thread-more"));
      expect(screen.getByTestId("sheet-lock")).toBeDisabled();
    });
  });

  it("stays on the page opened while one's own thread was being deleted", async () => {
    let answer = () => {};
    const deleteThread = jest.fn(
      () =>
        new Promise((resolve) => {
          answer = () => resolve({});
        }),
    );
    const mine = { ...thread, viewer: { mine: true, canDelete: true } };
    server({ getThread: async () => ({ thread: mine }), deleteThread });
    await show("thread");
    await choose("thread-more", "delete");
    await answerNextConfirm(true);
    await waitFor(() => expect(deleteThread).toHaveBeenCalled());
    inFront = false;
    await act(async () => answer());
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(router.dismissTo).not.toHaveBeenCalled();
  });

  it("deletes someone's reply only with a reason, and their thread by leaving it", async () => {
    const deleteReply = jest.fn(async () => ({}));
    const deleteThread = jest.fn(async () => ({}));
    server({ deleteReply, deleteThread });
    await show("thread");
    await choose("reply-more-1", "delete");
    await fireEvent.press(screen.getByTestId("reply-delete-ok"));
    expect(deleteReply).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByTestId("reply-delete-reason"), "rude");
    await fireEvent.press(screen.getByTestId("reply-delete-ok"));
    await waitFor(() => expect(screen.queryByText("いやなこと")).toBeNull());
    expect(deleteReply).toHaveBeenCalledWith({ replyId: "r1", reason: "rude" });
    await choose("thread-more", "delete");
    await fireEvent.changeText(screen.getByTestId("thread-delete-reason"), "off topic");
    await fireEvent.press(screen.getByTestId("thread-delete-ok"));
    await waitFor(() => expect(router.dismissTo).toHaveBeenCalledWith("/g/neko"));
    expect(deleteThread).toHaveBeenCalledWith({ threadId: "t1", reason: "off topic" });
  });

  it("sends only what an edit changed, and keeps what was typed when it is refused", async () => {
    const mine = { ...thread, viewer: { mine: true, canEdit: true, canDelete: true } };
    const updateThread = jest.fn(async (_: unknown) => ({ thread: mine }));
    server(
      { getThread: async () => ({ thread: mine }), updateThread },
      {
        role: R.MEMBER,
        permissions: [P.POST],
      },
    );
    await show("thread");
    await fireEvent.press(await screen.findByTestId("thread-more"));
    expect(screen.queryByTestId("sheet-pin")).toBeNull();
    expect(screen.queryByTestId("sheet-history")).toBeNull();
    await fireEvent.press(screen.getByTestId("sheet-edit"));
    const body = () => within(screen.getByTestId("thread-edit")).getByTestId("composer-input");
    await fireEvent.changeText(body(), "また明日");
    updateThread.mockRejectedValueOnce(refused);
    await fireEvent.press(screen.getByTestId("thread-edit-save"));
    await screen.findByTestId("thread-edit-error");
    expect(body().props.value).toBe("また明日");
    await fireEvent.press(screen.getByTestId("thread-edit-save"));
    await waitFor(() => expect(screen.queryByTestId("thread-edit")).toBeNull());
    expect(updateThread).toHaveBeenLastCalledWith({ threadId: "t1", body: "また明日" });
  });

  it("saves one's own reply changed", async () => {
    const mine = { ...reply, viewer: { mine: true, canEdit: true, canDelete: true } };
    const updateReply = jest.fn(async (_: unknown) => ({ reply: { ...mine, body: "またね" } }));
    server({ listReplies: async () => ({ replies: [mine] }), updateReply });
    await show("thread");
    await choose("reply-more-1", "edit");
    const edit = within(screen.getByTestId("reply-edit"));
    await fireEvent.changeText(edit.getByTestId("composer-input"), "またね");
    expect(useDrafts.getState().texts).toEqual({ "change:reply:r1": "またね" });
    await fireEvent.press(edit.getByTestId("composer-send"));
    await waitFor(() => expect(screen.queryByTestId("reply-edit")).toBeNull());
    expect(updateReply).toHaveBeenCalledWith({ replyId: "r1", body: "またね" });
    expect(useDrafts.getState().texts).toEqual({});
  });

  it("keeps a reply's change open with all its words when more was typed while it was being saved", async () => {
    const mine = { ...reply, viewer: { mine: true, canEdit: true, canDelete: true } };
    const answer = Promise.withResolvers<void>();
    const updateReply = jest.fn(async ({ body }: { body: string }) => {
      await answer.promise;
      return { reply: { ...mine, body } };
    });
    server({ listReplies: async () => ({ replies: [mine] }), updateReply });
    await show("thread");
    await choose("reply-more-1", "edit");
    const edit = within(screen.getByTestId("reply-edit"));
    await fireEvent.changeText(edit.getByTestId("composer-input"), "またね");
    await fireEvent.press(edit.getByTestId("composer-send"));
    await waitFor(() => expect(updateReply).toHaveBeenCalledTimes(1));
    await fireEvent.changeText(edit.getByTestId("composer-input"), "またね、みんな");
    await act(async () => answer.resolve());
    expect(edit.getByTestId("composer-input")).toHaveDisplayValue("またね、みんな");
    expect(useDrafts.getState().texts).toEqual({ "change:reply:r1": "またね、みんな" });
    await fireEvent.press(edit.getByTestId("composer-send"));
    await waitFor(() => expect(screen.queryByTestId("reply-edit")).toBeNull());
    expect(updateReply).toHaveBeenLastCalledWith({ replyId: "r1", body: "またね、みんな" });
    expect(useDrafts.getState().texts).toEqual({});
  });

  it("keeps a thread's change open when more of it was changed while it was being saved", async () => {
    const mine = { ...thread, viewer: { mine: true, canEdit: true, canDelete: true } };
    const answer = Promise.withResolvers<void>();
    const updateThread = jest.fn(async ({ title = mine.title, body = mine.body }) => {
      await answer.promise;
      return { thread: { ...mine, title, body } };
    });
    server(
      { getThread: async () => ({ thread: mine }), updateThread },
      { role: R.MEMBER, permissions: [P.POST] },
    );
    await show("thread");
    await choose("thread-more", "edit");
    const edit = within(screen.getByTestId("thread-edit"));
    await fireEvent.changeText(edit.getByTestId("composer-input"), "また明日");
    await fireEvent.press(edit.getByTestId("thread-edit-save"));
    await waitFor(() => expect(updateThread).toHaveBeenCalledTimes(1));
    await fireEvent.changeText(edit.getByTestId("composer-input"), "また明日ね");
    await fireEvent.changeText(edit.getByTestId("thread-edit-title"), "ねこの夜");
    await act(async () => answer.resolve());
    expect(edit.getByTestId("composer-input")).toHaveDisplayValue("また明日ね");
    expect(edit.getByTestId("thread-edit-title")).toHaveDisplayValue("ねこの夜");
    // The words that were there first are a change too, of what was saved meanwhile.
    await fireEvent.changeText(edit.getByTestId("composer-input"), "あつまれ");
    await fireEvent.press(edit.getByTestId("thread-edit-save"));
    await waitFor(() => expect(screen.queryByTestId("thread-edit")).toBeNull());
    expect(updateThread).toHaveBeenLastCalledWith({
      threadId: "t1",
      title: "ねこの夜",
      body: "あつまれ",
    });
  });

  it("does not leave a thread standing that was taken down while it was open", async () => {
    server({
      getThread: async () => {
        throw new ConnectError("", Code.NotFound);
      },
    });
    await show("thread");
    expect(await screen.findByTestId("gone")).toBeOnTheScreen();
  });
});
