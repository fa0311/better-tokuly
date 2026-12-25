import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, create, engagement } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { BookmarksScreen, type BookmarksTab } from "../bookmarks-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() }, Stack: { Screen: () => null } }));

const preview = (id: string, title: string) =>
  create(engagement.SubjectPreviewSchema, {
    subject: { type: common.SubjectType.NOTE, id },
    title,
    path: `/notes/${id}`,
    available: true,
  });

/** Saved notes, one collection and one reaction; what was sent. */
function serve({ switchFirst = false, taken = false } = {}) {
  let switched = false;
  const sent: string[] = [];
  let saved = [preview("n1", "朝のノート"), preview("n2", "夜のノート")];
  const client = {
    service: () => ({
      listCollections: async () => ({
        collections: [
          create(engagement.CollectionSchema, { id: "all", isDefault: true, itemCount: 2 }),
          create(engagement.CollectionSchema, { id: "c1", name: "あとで読む", itemCount: 1 }),
        ],
      }),
      createCollection: async ({ name }: { name: string }) => {
        sent.push(`create ${name}`);
        if (taken)
          throw new ConnectError(
            "taken",
            Code.AlreadyExists,
            new Headers({ "x-tokuly-error": "COLLECTION_NAME_TAKEN" }),
          );
        return { collection: create(engagement.CollectionSchema, { id: "c2", name }) };
      },
      listBookmarks: async () => ({
        bookmarks: saved.map((subject) =>
          create(engagement.BookmarkSchema, { subject, savedAt: timestampFromMs(Date.now()) }),
        ),
        page: { nextCursor: "" },
      }),
      removeBookmark: async (request: { subject: { id: string } }) => {
        sent.push(`remove ${request.subject.id}`);
        if (switchFirst) switched = true;
        else saved = saved.filter((entry) => entry.subject?.id !== request.subject.id);
        return { bookmarked: false, bookmarkCount: 0n };
      },
      listMyReactions: async () => ({
        subjects: [
          create(engagement.ReactedSubjectSchema, {
            subject: preview("n3", "いいノート"),
            reaction: { kind: engagement.ReactionKind.EMOJI, emoji: "🎉" },
            reactedAt: timestampFromMs(Date.now()),
          }),
        ],
        page: { nextCursor: "" },
      }),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client } as never);
  jest.mocked(isActive).mockImplementation(() => !switched);
  return sent;
}

async function show(tab: BookmarksTab = "saved") {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <BookmarksScreen tab={tab} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("bookmarks", () => {
  afterEach(() => jest.clearAllMocks());

  it("lists what was saved with the collections, and unsaves one", async () => {
    const sent = serve();
    await show();
    expect(await screen.findByTestId("bookmark-n1")).toHaveTextContent(/朝のノート/);
    expect(await screen.findByText("あとで読む 1")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("bookmark-remove-n1"));
    await waitFor(() => expect(screen.queryByTestId("bookmark-n1")).toBeNull());
    expect(sent).toEqual(["remove n1"]);
    expect(said).toHaveBeenCalledWith("保存をやめたよ");
  });

  it("keeps the entry when the account changed while it was being unsaved", async () => {
    const sent = serve({ switchFirst: true });
    await show();
    await fireEvent.press(await screen.findByTestId("bookmark-remove-n1"));
    await waitFor(() => expect(sent).toEqual(["remove n1"]));
    expect(screen.getByTestId("bookmark-n1")).toBeOnTheScreen();
    expect(said).not.toHaveBeenCalled();
  });

  it("says at the name of a new collection what is wrong with it, and keeps it", async () => {
    const sent = serve({ taken: true });
    await show();
    await fireEvent.press(await screen.findByTestId("bookmarks-new-collection"));
    await fireEvent.press(await screen.findByTestId("collection-name-ok"));
    expect(await screen.findByText(/1〜50文字/)).toBeOnTheScreen();
    expect(sent).toEqual([]);
    await fireEvent.changeText(screen.getByTestId("collection-name-input"), " あとで読む ");
    expect(screen.queryByText(/1〜50文字/)).toBeNull();
    await fireEvent.press(screen.getByTestId("collection-name-ok"));
    expect(await screen.findByText("同じ名前のコレクションがもうあるよ")).toBeOnTheScreen();
    expect(sent).toEqual(["create あとで読む"]);
    expect(screen.getByTestId("collection-name-input")).toHaveProp("value", " あとで読む ");
  });

  it("shows what the viewer reacted to", async () => {
    serve();
    await show("reactions");
    expect(await screen.findByTestId("reacted-n3")).toHaveTextContent(/🎉/);
    expect(screen.getByTestId("reacted-n3")).toHaveTextContent(/いいノート/);
  });
});
