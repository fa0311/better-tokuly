import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError, common, create, engagement, notes } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { answerNextConfirm, pendingConfirms, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { BookmarksScreen, type BookmarksTab } from "../bookmarks-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn() },
  Stack: jest.requireActual("#/testing/header").Stack,
}));

const preview = (id: string, title: string) =>
  create(engagement.SubjectPreviewSchema, {
    subject: { type: common.SubjectType.NOTE, id },
    title,
    path: `/notes/${id}`,
    available: true,
  });

const SAVED_AT = Date.UTC(2026, 0, 2);

/** Saved notes, one collection and one reaction; what was sent. */
function serve({
  switchFirst = false,
  refused = false,
  down = { collections: false },
  readNotes = async () => {},
  reactions = { refused: false },
} = {}) {
  let switched = false;
  const sent: string[] = [];
  let reacted = true;
  let saved = [preview("n1", "朝のノート"), preview("n2", "夜のノート")];
  const client = {
    service: () => ({
      listCollections: async () => {
        if (down.collections) throw new ConnectError("down", Code.InvalidArgument);
        return {
          collections: [
            create(engagement.CollectionSchema, {
              id: "all",
              kind: engagement.CollectionKind.SAVED,
              itemCount: 2,
            }),
            create(engagement.CollectionSchema, {
              id: "fav",
              kind: engagement.CollectionKind.FAVORITES,
            }),
            create(engagement.CollectionSchema, { id: "c1", name: "あとで読む", itemCount: 1 }),
          ],
        };
      },
      createCollection: async ({ name }: { name: string }) => {
        sent.push(`create ${name}`);
        if (refused)
          throw new ConnectError(
            "refused",
            Code.InvalidArgument,
            new Headers({ "x-tokuly-error": "COLLECTION_NAME_INVALID" }),
          );
        return { collection: create(engagement.CollectionSchema, { id: "c2", name }) };
      },
      listBookmarks: async ({ subjectType }: { subjectType?: common.SubjectType }) => ({
        bookmarks: (subjectType === common.SubjectType.PLACE ? [] : saved).map((subject) =>
          create(engagement.BookmarkSchema, { subject, savedAt: timestampFromMs(SAVED_AT) }),
        ),
        page: { nextCursor: "" },
      }),
      deleteCollection: async ({ collectionId }: { collectionId: string }) => {
        sent.push(`delete ${collectionId}`);
        return {};
      },
      removeBookmark: async (request: { subject: { id: string } }) => {
        sent.push(`remove ${request.subject.id}`);
        if (switchFirst) switched = true;
        else saved = saved.filter((entry) => entry.subject?.id !== request.subject.id);
        return { bookmarked: false, bookmarkCount: 0n };
      },
      // A saved note is drawn whole, with what can be done with it.
      batchGetNotes: async ({ noteIds }: { noteIds: string[] }) => {
        await readNotes();
        return {
          notes: noteIds.map((id) =>
            create(notes.NoteSchema, {
              id,
              text: id === "n1" ? "朝のノート、全文" : "夜のノート、全文",
            }),
          ),
        };
      },
      listMyReactions: async () => ({
        subjects: reacted
          ? [
              create(engagement.ReactedSubjectSchema, {
                subject: preview("n3", "いいノート"),
                reaction: { kind: engagement.ReactionKind.EMOJI, emoji: "🎉" },
                reactedAt: timestampFromMs(SAVED_AT),
              }),
            ]
          : [],
        page: { nextCursor: "" },
      }),
      removeReaction: async ({
        subject,
        reaction,
      }: {
        subject: { id: string };
        reaction?: { emoji: string };
      }) => {
        sent.push(`take back ${subject.id} ${reaction?.emoji}`);
        if (reactions.refused) throw new ConnectError("refused", Code.PermissionDenied);
        reacted = false;
        return {};
      },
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
      <QueryClientProvider
        client={testQueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <BookmarksScreen tab={tab} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("bookmarks", () => {
  afterEach(() => jest.clearAllMocks());

  it("lists what was saved with the collections, and one that is unsaved keeps its place until another list", async () => {
    const sent = serve();
    await show();
    expect(await screen.findByText("朝のノート、全文")).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("bookmark-remove-n1"));
    expect(await screen.findByText("はずしたよ")).toBeOnTheScreen();
    expect(screen.getAllByTestId(/^bookmark-n\d$/).map(({ props }) => props.testID)).toEqual([
      "bookmark-n1",
      "bookmark-n2",
    ]);
    expect(sent).toEqual(["remove n1"]);
    expect(said).toHaveBeenCalledWith("保存をやめたよ");
    await fireEvent.press(screen.getByTestId("bookmarks-collection"));
    await fireEvent.press(await screen.findByText("あとで読む 1"));
    await waitFor(() => expect(screen.queryByTestId("bookmark-n1")).toBeNull());
    expect(await screen.findByTestId("bookmark-n2")).toBeOnTheScreen();
  });

  it("says where the list ends, in both lists", async () => {
    serve();
    await show();
    await screen.findByText("朝のノート、全文");
    expect(screen.getByText("ここまでで全部だよ！")).toBeOnTheScreen();
    await screen.unmount();
    await show("reactions");
    await screen.findByText("いいノート");
    expect(screen.getByText("ここまでで全部だよ！")).toBeOnTheScreen();
  });

  it("shows no row before its note is there, so nothing under it moves", async () => {
    let arrive = () => {};
    const readNotes = jest.fn(
      () =>
        new Promise<void>((resolve) => {
          arrive = resolve;
        }),
    );
    serve({ readNotes });
    await show();
    await waitFor(() => expect(readNotes).toHaveBeenCalled());
    expect(screen.queryByTestId("bookmark-n1")).toBeNull();
    expect(screen.queryByTestId("bookmark-remove-n1")).toBeNull();
    expect(screen.queryByText("ここまでで全部だよ！")).toBeNull();
    await act(async () => arrive());
    expect(await screen.findByText("朝のノート、全文")).toBeOnTheScreen();
    expect(screen.getByTestId("bookmark-remove-n1")).toBeOnTheScreen();
  });

  it("reads the collections again where they could not be read", async () => {
    const down = { collections: true };
    serve({ down });
    await show();
    const again = await screen.findByText("もう一度");
    down.collections = false;
    await fireEvent.press(again);
    await fireEvent.press(await screen.findByTestId("bookmarks-collection"));
    expect(await screen.findByText("あとで読む 1")).toBeOnTheScreen();
  });

  it("filters what was saved by kind, and says when there is none of it", async () => {
    serve();
    await show();
    await screen.findByTestId("bookmark-n1");
    await fireEvent.press(screen.getByTestId("saved-kind-place"));
    expect(await screen.findByText("この種類のものはまだないよ")).toBeOnTheScreen();
    expect(screen.queryByTestId("bookmark-n1")).toBeNull();
    await fireEvent.press(screen.getByTestId("saved-kind-all"));
    expect(await screen.findByTestId("bookmark-n1")).toBeOnTheScreen();
  });

  it("offers no deleting of お気に入り, which everybody has", async () => {
    serve();
    await show();
    await fireEvent.press(await screen.findByTestId("bookmarks-collection"));
    await fireEvent.press(await screen.findByTestId("bookmarks-collection-fav"));
    await fireEvent.press(await screen.findByTestId("collection-menu"));
    expect(await screen.findByTestId("sheet-edit")).toBeOnTheScreen();
    expect(screen.queryByTestId("sheet-delete")).toBeNull();
    await fireEvent.press(await screen.findByTestId("bookmarks-collection"));
    await fireEvent.press(screen.getByTestId("bookmarks-collection-c1"));
    expect(await screen.findByTestId("sheet-delete")).toBeOnTheScreen();
  });

  it("deletes a collection after a question that stays until the answer", async () => {
    const sent = serve();
    await show();
    await fireEvent.press(await screen.findByTestId("bookmarks-collection"));
    await fireEvent.press(await screen.findByTestId("bookmarks-collection-c1"));
    await fireEvent.press(await screen.findByTestId("collection-menu"));
    await fireEvent.press(await screen.findByTestId("sheet-delete"));
    await waitFor(() => expect(pendingConfirms()[0]?.send).toBeDefined());
    await answerNextConfirm(true);
    await waitFor(() => expect(sent).toEqual(["delete c1"]));
    expect(said).toHaveBeenCalledTimes(1);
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
    const sent = serve({ refused: true });
    await show();
    await fireEvent.press(await screen.findByTestId("bookmarks-new-collection"));
    await fireEvent.press(await screen.findByTestId("collection-form-ok"));
    expect(await screen.findByText(/1〜50文字/)).toBeOnTheScreen();
    expect(sent).toEqual([]);
    await fireEvent.changeText(screen.getByTestId("collection-name-input"), " あとで読む ");
    expect(screen.queryByText(/1〜50文字/)).toBeNull();
    await fireEvent.press(screen.getByTestId("collection-form-ok"));
    expect(await screen.findByText(/1〜50文字/)).toBeOnTheScreen();
    expect(sent).toEqual(["create あとで読む"]);
    expect(screen.getByTestId("collection-name-input")).toHaveProp("value", " あとで読む ");
  });

  it("shows what the viewer reacted to", async () => {
    serve();
    await show("reactions");
    expect(await screen.findByTestId("reacted-n3")).toHaveTextContent(/🎉/);
    expect(screen.getByTestId("reacted-n3")).toHaveTextContent(/いいノート/);
  });

  it("takes a reaction back: its row says so in its place, and one that is refused is as it was and is said once", async () => {
    const reactions = { refused: true };
    const sent = serve({ reactions });
    await show("reactions");
    await fireEvent.press(await screen.findByTestId("reacted-undo-n3"));
    await waitFor(() => expect(said).toHaveBeenCalledTimes(1));
    expect(screen.queryByTestId("decided")).toBeNull();
    reactions.refused = false;
    await fireEvent.press(screen.getByTestId("reacted-undo-n3"));
    expect(await screen.findByText("取り消したよ")).toBeOnTheScreen();
    expect(screen.getByTestId("reacted-n3")).toHaveTextContent(/いいノート/);
    expect(sent).toEqual(["take back n3 🎉", "take back n3 🎉"]);
    expect(said).toHaveBeenCalledTimes(1);
  });
});
