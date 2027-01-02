import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { common, create, identity, notes } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api, profileClient } from "#/lib/api";
// The app sets its strings up at start; these screens alone load nothing that does.
import "#/lib/i18n";

import { GroupsScreen } from "#/features/groups/groups-screen";
import { titleOfHeader } from "#/testing/header";
import { answerNextConfirm, pendingConfirms, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { leavesAfterSending } from "#/testing/session";
import { ListScreen } from "../lists/list-screen";
import { AddToListSheet } from "../lists/profile-lists";
import notesProfile from "../profile";

jest.mock("#/lib/api", () => ({
  api: jest.fn(),
  apiWith: jest.fn(),
  authClient: jest.fn(),
  profileClient: jest.fn(),
}));
jest.mock("expo-router", () => ({
  Stack: jest.requireActual("#/testing/header").Stack,
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: () => ({}),
}));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({ subscribe: () => ({ release: () => {} }), start: () => {} }),
}));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ user: { id: "me" } }),
}));
let mockActive = () => true;
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({ userId: "me" }),
  isActive: () => mockActive(),
}));

const owner = { id: "me", handle: "me", displayName: "わたし" };
const friends = create(notes.NoteListSchema, {
  id: "l1",
  name: "推したち",
  description: "好きな人たち",
  public: true,
  memberCount: 2,
  followerCount: 5,
  isMember: true,
  owner,
});
const theirs = create(notes.NoteListSchema, {
  id: "l2",
  name: "部活のみんな",
  public: true,
  memberCount: 8,
  owner: { id: "u2", handle: "sora", displayName: "そら" },
});
const alice = { id: "u3", handle: "alice", displayName: "Alice" };
const bob = { id: "u4", handle: "bob", displayName: "Bob" };

/** One account's list service (and the user search); every write is listed. */
function listsOf(options: { lists?: notes.NoteList[]; list?: notes.NoteList } = {}) {
  const written: { name: string; request: unknown }[] = [];
  const lists = options.lists ?? [friends];
  const list = options.list ?? friends;
  const write = (name: string, answer: unknown) => async (request: unknown) => {
    written.push({ name, request });
    return answer;
  };
  const client = {
    service: () => ({
      listLists: async () => ({ lists }),
      listFollowedLists: async () => ({ lists: [theirs], page: { nextCursor: "" } }),
      listListsContainingMe: async () => ({ lists: [], page: { nextCursor: "" } }),
      getList: async () => ({ list }),
      getListTimeline: async () => ({ entries: [], page: { nextCursor: "" } }),
      listListMembers: async () => ({ members: [alice], page: { nextCursor: "" } }),
      listFriends: async () => ({ friends: [], page: { nextCursor: "" } }),
      searchUsers: async () => ({ results: [{ user: bob }] }),
      createList: write("create", {
        list: create(notes.NoteListSchema, { id: "l9", name: "新しい" }),
      }),
      addListMembers: write("add", { list: { ...friends, memberCount: 3 } }),
      removeListMembers: write("remove", { list: { ...friends, memberCount: 1 } }),
      followList: write("follow", { list: { ...theirs, following: true } }),
      unfollowList: write("unfollow", {}),
      deleteList: write("delete", {}),
      leaveList: write("leave", {}),
      recordNoteViews: async () => ({}),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest.mocked(profileClient).mockReturnValue(client.service() as never);
  return written;
}

function show(children: ReactNode) {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}
afterEach(() => {
  mockActive = () => true;
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

async function openMembers() {
  await fireEvent.press(await screen.findByTestId("list-tab-members"));
}

describe("note lists", () => {
  it("lists the viewer's lists, the followed ones, and opens one", async () => {
    listsOf();
    await show(<GroupsScreen own="noteLists" />);
    await fireEvent.press(await screen.findByTestId("list-l1"));
    expect(router.push).toHaveBeenCalledWith("/notes/lists/l1");
    expect(await screen.findByText(/そらさんのリスト/)).toBeTruthy();
  });

  it("makes a list and opens it", async () => {
    const written = listsOf({ lists: [] });
    await show(<GroupsScreen own="noteLists" />);
    await fireEvent.press(await screen.findByTestId("fill-noteList"));
    await fireEvent.changeText(await screen.findByTestId("list-name"), "新しい");
    await fireEvent(screen.getByTestId("list-public"), "valueChange", true);
    await fireEvent.press(screen.getByTestId("list-save"));
    await waitFor(() =>
      expect(written).toEqual([
        { name: "create", request: { name: "新しい", description: "", public: true } },
      ]),
    );
    await waitFor(() => expect(router.push).toHaveBeenCalledWith("/notes/lists/l9"));
  });

  it("asks before a list that is only made public is closed over, not over an untouched one", async () => {
    listsOf({ lists: [] });
    await show(<GroupsScreen own="noteLists" />);
    await fireEvent.press(await screen.findByTestId("fill-noteList"));
    await screen.findByTestId("list-name");
    await fireEvent.press(screen.getByTestId("sheet-outside"));
    expect(pendingConfirms()).toHaveLength(0);
    expect(screen.queryByTestId("list-name")).toBeNull();

    await fireEvent.press(screen.getByTestId("fill-noteList"));
    await fireEvent(await screen.findByTestId("list-public"), "valueChange", true);
    await fireEvent.press(screen.getByTestId("sheet-outside"));
    await answerNextConfirm(false);
    expect(screen.getByTestId("list-public")).toHaveProp("value", true);
    await fireEvent.press(screen.getByTestId("sheet-outside"));
    await answerNextConfirm(true);
    expect(screen.queryByTestId("list-name")).toBeNull();
  });

  it("opens nothing for an account that took over while the list was made", async () => {
    const written = listsOf({ lists: [] });
    await show(<GroupsScreen own="noteLists" />);
    await fireEvent.press(await screen.findByTestId("fill-noteList"));
    await fireEvent.changeText(await screen.findByTestId("list-name"), "新しい");
    mockActive = leavesAfterSending();
    await fireEvent.press(screen.getByTestId("list-save"));
    await waitFor(() => expect(written).toHaveLength(1));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(router.push).not.toHaveBeenCalled();
    expect(said).not.toHaveBeenCalled();
  });

  it("takes someone off an own list and finds them gone", async () => {
    const written = listsOf();
    await show(<ListScreen listId="l1" />);
    await openMembers();
    await fireEvent.press(await screen.findByTestId("list-member-alice-remove"));
    await waitFor(() =>
      expect(written).toEqual([{ name: "remove", request: { listId: "l1", userIds: ["u3"] } }]),
    );
  });

  it("finds a person by name and adds them to the list", async () => {
    const written = listsOf();
    await show(<ListScreen listId="l1" />);
    await openMembers();
    await fireEvent.press(await screen.findByTestId("list-add-members"));
    await fireEvent.changeText(await screen.findByTestId("add-members-search"), "bob");
    await fireEvent.press(await screen.findByTestId("add-members-bob"));
    await fireEvent.press(screen.getByTestId("add-members-confirm"));
    await waitFor(() =>
      expect(written).toEqual([{ name: "add", request: { listId: "l1", userIds: ["u4"] } }]),
    );
    await waitFor(() => expect(said).toHaveBeenCalledWith("1人を追加したよ！"));
  });

  it("has the list's name for a title, and the ⋯ of the header in its place from the start", async () => {
    listsOf();
    const service = api().service as unknown as () => Record<string, unknown>;
    let arrive: (answer: unknown) => void = () => {};
    const getList = () => new Promise((resolve) => (arrive = resolve));
    jest.mocked(api).mockReturnValue({ service: () => ({ ...service(), getList }) } as never);
    await show(<ListScreen listId="l1" />);
    const inHeader = () =>
      screen
        .getAllByRole("button", { includeHiddenElements: true })
        .map(({ props }) => props.testID)
        .slice(0, 2);
    // The list is not read yet: the room of the ⋯ is kept, and the title is the route's own.
    expect(inHeader()).toEqual(["list-menu", "notes-refresh"]);
    expect(screen.queryByRole("button", { name: "その他" })).toBeNull();
    expect(titleOfHeader()).toBeUndefined();
    await act(async () => arrive({ list: friends }));
    await screen.findByTestId("list-screen");
    expect(titleOfHeader()).toBe("推したち");
    expect(inHeader()).toEqual(["list-menu", "notes-refresh"]);
    await openMembers();
    expect(inHeader()).toEqual(["list-menu", "notes-refresh"]);
    await fireEvent.press(screen.getByTestId("list-menu"));
    expect(screen.getAllByTestId(/^sheet-(edit|delete|leave)$/).map((e) => e.props.testID)).toEqual(
      ["sheet-edit", "sheet-delete"],
    );
  });

  it("renames a list from the header's ⋯", async () => {
    listsOf();
    const service = api().service as unknown as () => Record<string, unknown>;
    let kept = friends;
    const getList = async () => ({ list: kept });
    const updateList = async () => {
      kept = create(notes.NoteListSchema, { ...friends, name: "推し全員" });
      return { list: kept };
    };
    jest
      .mocked(api)
      .mockReturnValue({ service: () => ({ ...service(), getList, updateList }) } as never);
    await show(<ListScreen listId="l1" />);
    await screen.findByTestId("list-screen");
    await fireEvent.press(screen.getByTestId("list-menu"));
    await fireEvent.press(screen.getByTestId("sheet-edit"));
    await fireEvent.changeText(await screen.findByTestId("list-name"), "推し全員");
    await fireEvent.press(screen.getByTestId("list-save"));
    await waitFor(() => expect(titleOfHeader()).toBe("推し全員"));
  });

  it("offers a member to leave, and nothing to who only looks", async () => {
    const written = listsOf({ list: create(notes.NoteListSchema, { ...theirs, isMember: true }) });
    const first = await show(<ListScreen listId="l2" />);
    await screen.findByTestId("list-screen");
    await fireEvent.press(screen.getByTestId("list-menu"));
    await fireEvent.press(screen.getByTestId("sheet-leave"));
    await answerNextConfirm(true);
    await waitFor(() => expect(written).toEqual([{ name: "leave", request: { listId: "l2" } }]));
    await first.unmount();

    listsOf({ list: theirs });
    await show(<ListScreen listId="l2" />);
    await screen.findByTestId("list-screen");
    expect(screen.queryByTestId("list-menu", { includeHiddenElements: true })).toBeNull();
  });

  it("follows someone else's public list", async () => {
    const written = listsOf({ list: theirs });
    await show(<ListScreen listId="l2" />);
    await fireEvent.press(await screen.findByTestId("list-follow"));
    await waitFor(() => expect(written).toEqual([{ name: "follow", request: { listId: "l2" } }]));
    expect(await screen.findByText("フォロー中")).toBeTruthy();
  });

  it("keeps the follow button a finger is on when the timeline arrives", async () => {
    const written = listsOf({ list: theirs });
    const service = api().service as unknown as () => Record<string, unknown>;
    let arrive: (page: unknown) => void = () => {};
    const getListTimeline = () => new Promise((resolve) => (arrive = resolve));
    jest
      .mocked(api)
      .mockReturnValue({ service: () => ({ ...service(), getListTimeline }) } as never);
    await show(<ListScreen listId="l2" />);
    const button = await screen.findByTestId("list-follow");
    expect(screen.getByTestId("timeline-loading")).toBeOnTheScreen();
    await act(async () => arrive({ entries: [], page: { nextCursor: "" } }));
    expect(await screen.findByText("まだノートがないよ")).toBeOnTheScreen();
    await fireEvent.press(button);
    await waitFor(() => expect(written).toEqual([{ name: "follow", request: { listId: "l2" } }]));
  });

  it("puts a person from their profile on a list", async () => {
    const written = listsOf();
    const user = create(common.UserSummarySchema, alice);
    await show(<AddToListSheet user={user} open onClose={() => {}} />);
    await fireEvent.press(await screen.findByTestId("add-to-l1-add"));
    await waitFor(() =>
      expect(written).toEqual([{ name: "add", request: { listId: "l1", userIds: ["u3"] } }]),
    );
  });

  it("offers リストに追加 in someone else's more sheet, not in one's own", () => {
    const entry = notesProfile.find((section) => section.id === "notes-add-to-list");
    if (entry?.slot !== "menu") throw new Error("the entry is a more-sheet entry");
    const props = (isSelf: boolean, who: typeof alice) => ({
      profile: create(identity.ProfileSchema, {}),
      user: create(common.UserSummarySchema, who),
      isSelf,
      isFriend: false,
    });
    expect(entry.shown?.(props(false, alice))).toBe(true);
    expect(entry.shown?.(props(true, owner))).toBe(false);
  });
});
