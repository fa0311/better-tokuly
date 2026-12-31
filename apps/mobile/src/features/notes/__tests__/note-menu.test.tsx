import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react-native";
import { common, create, notes } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { copyAndSay } from "#/lib/clipboard";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { leavesAfterSending } from "#/testing/session";
import { PeopleSheet, StatsSheet, VisibilitySheet } from "../menu-sheets";
import { MoreSheet } from "../note-actions";
import { NoteCard } from "../note-card";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), navigate: jest.fn(), back: jest.fn() },
}));
jest.mock("#/lib/clipboard", () => ({ canCopy: () => true, copyAndSay: jest.fn() }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ user: { id: "me" } }),
}));
let mockActive = () => true;
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({ userId: "me" }),
  isActive: () => mockActive(),
}));

const note = (fields: Partial<notes.Note> | Record<string, unknown> = {}) =>
  create(notes.NoteSchema, {
    id: "n1",
    text: "おはよう",
    author: { id: "me", handle: "me" },
    visibility: common.Visibility.PUBLIC,
    ...fields,
  } as never);

/** One account's services; every write is listed by its name. */
function serverOf(answers: Record<string, unknown> = {}) {
  const sent: [name: string, request: unknown][] = [];
  const service = new Proxy(
    {},
    {
      get: (_, name: string) => async (request: unknown) => {
        if (!/^(get|batchGet)/.test(name)) sent.push([name, request]);
        return answers[name] ?? {};
      },
    },
  );
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  return sent;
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
const menu = (of: notes.Note, onOpen = jest.fn()) =>
  show(<MoreSheet note={of} onOpen={onOpen} onClose={jest.fn()} />);

afterEach(() => {
  mockActive = () => true;
  jest.clearAllMocks();
});

describe("a note's menu", () => {
  it("tells the note's page that it was deleted, once the server said so", async () => {
    const sent = serverOf();
    const onDeleted = jest.fn();
    await show(<NoteCard note={note()} focused onDeleted={onDeleted} />);
    await fireEvent.press(screen.getByTestId("note-more"));
    await fireEvent.press(await screen.findByTestId("sheet-delete"));
    expect(onDeleted).not.toHaveBeenCalled();
    await answerNextConfirm(true);
    await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
    expect(sent.map(([name]) => name)).toContain("deleteNote");
  });

  it("tells the note's page that it went back to the drafts, as when it is deleted", async () => {
    serverOf();
    const onDeleted = jest.fn();
    await show(<NoteCard note={note()} focused onDeleted={onDeleted} />);
    await fireEvent.press(screen.getByTestId("note-more"));
    await fireEvent.press(await screen.findByTestId("sheet-redraft"));
    await waitFor(() => expect(onDeleted).toHaveBeenCalledTimes(1));
    expect(said).toHaveBeenCalledWith("下書きにもどしたよ");
  });

  it("opens from the head of the note: its row of actions has six buttons, what 320 px have room for", async () => {
    serverOf();
    await show(<NoteCard note={note()} />);
    const row = within(screen.getByTestId("content-actions"));
    expect(row.getAllByRole("button")).toHaveLength(6);
    expect(row.queryByTestId("note-more")).toBeNull();
    await fireEvent.press(screen.getByTestId("note-more"));
    expect(await screen.findByTestId("sheet-mute")).toBeTruthy();
  });

  it("offers who liked and renoted only when someone did", async () => {
    serverOf();
    await menu(note());
    expect(screen.queryByTestId("sheet-likers")).toBeNull();
    expect(screen.queryByTestId("sheet-renoters")).toBeNull();
  });

  it("opens who liked it from the menu", async () => {
    serverOf();
    const onOpen = jest.fn();
    await menu(note({ counters: { likeCount: 2n, renoteCount: 1n } }), onOpen);
    await fireEvent.press(screen.getByTestId("sheet-likers"));
    await waitFor(() => expect(onOpen).toHaveBeenCalledWith("likers"));
    expect(screen.getByTestId("sheet-renoters")).toBeTruthy();
  });

  it("is the owner's on one's own note: audience, numbers, redraft, no report", async () => {
    serverOf();
    await menu(note());
    for (const key of ["copy-link", "mute", "collection", "redraft", "pin", "visibility", "stats"])
      expect(screen.getByTestId(`sheet-${key}`)).toBeTruthy();
    expect(screen.getByTestId("sheet-delete")).toBeTruthy();
    expect(screen.queryByTestId("sheet-report")).toBeNull();
    expect(screen.queryByTestId("sheet-edit")).toBeNull();
  });

  it("reports someone else's note in the app and offers nothing of the owner's", async () => {
    serverOf();
    const onOpen = jest.fn();
    await menu(note({ author: { id: "u2", handle: "mio" } }), onOpen);
    for (const key of ["redraft", "pin", "visibility", "stats", "delete"])
      expect(screen.queryByTestId(`sheet-${key}`)).toBeNull();
    await fireEvent.press(screen.getByTestId("sheet-report"));
    await waitFor(() => expect(onOpen).toHaveBeenCalledWith("report"));
  });

  it("shows a note on the map there, where the server says it is on it", async () => {
    const subject = { type: common.SubjectType.NOTE, id: "n1" };
    serverOf({ batchGetEngagement: { engagements: [{ subject, whereId: "w1" }] } });
    await menu(note());
    await fireEvent.press(await screen.findByTestId("sheet-showOnMap"));
    await waitFor(() => expect(router.navigate).toHaveBeenCalledWith("/map?post=note%3An1"));
  });

  it("copies the link the server counted the share for", async () => {
    const sent = serverOf({ recordShare: { url: "https://tokuly.example/notes/n1" } });
    await menu(note());
    await fireEvent.press(screen.getByTestId("sheet-copy-link"));
    await waitFor(() =>
      expect(copyAndSay).toHaveBeenCalledWith(
        "https://tokuly.example/notes/n1",
        "engagement:share.copied",
      ),
    );
    expect(sent[0]).toMatchObject(["recordShare", { subject: { id: "n1" } }]);
  });

  it("copies nothing under an account that took over meanwhile", async () => {
    const sent = serverOf({ recordShare: { url: "https://tokuly.example/notes/n1" } });
    await menu(note());
    mockActive = leavesAfterSending();
    await fireEvent.press(screen.getByTestId("sheet-copy-link"));
    await waitFor(() => expect(sent).toHaveLength(1));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(copyAndSay).not.toHaveBeenCalled();
    expect(said).not.toHaveBeenCalled();
  });

  it("redrafts: the note goes back to the drafts", async () => {
    const sent = serverOf();
    await menu(note());
    await fireEvent.press(screen.getByTestId("sheet-redraft"));
    await waitFor(() => expect(said).toHaveBeenCalledWith("下書きにもどしたよ"));
    expect(sent[0]).toEqual(["redraftNote", { noteId: "n1" }]);
  });
});

describe("changing who sees a note", () => {
  it("changes nothing until another audience is chosen and saved", async () => {
    const sent = serverOf({
      setNoteVisibility: { note: note({ visibility: common.Visibility.FRIENDS }) },
    });
    const onClose = jest.fn();
    await show(<VisibilitySheet note={note()} onClose={onClose} />);
    expect(screen.getByText("見られる人を変える")).toBeTruthy();
    expect(screen.getByTestId("note-visibility-save").props.accessibilityState?.disabled).toBe(
      true,
    );
    await fireEvent.press(screen.getByTestId("audience-friends"));
    expect(sent.some(([name]) => name === "setNoteVisibility")).toBe(false);
    await fireEvent.press(screen.getByTestId("note-visibility-save"));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(sent.find(([name]) => name === "setNoteVisibility")?.[1]).toMatchObject({
      noteId: "n1",
      visibility: common.Visibility.FRIENDS,
    });
    expect(said).toHaveBeenCalledWith("見られる人を変えたよ");
  });

  it("says a reply cannot be wider than the note it answers", async () => {
    serverOf();
    await show(<VisibilitySheet note={note({ replyTo: { noteId: "n0" } })} onClose={jest.fn()} />);
    expect(screen.getByText(/返信先のノートより広く公開できない/)).toBeTruthy();
  });

  it("shows nothing of a change under an account that took over meanwhile", async () => {
    const sent = serverOf({ setNoteVisibility: { note: note() } });
    const onClose = jest.fn();
    await show(<VisibilitySheet note={note()} onClose={onClose} />);
    await fireEvent.press(screen.getByTestId("audience-friends"));
    mockActive = leavesAfterSending();
    await fireEvent.press(screen.getByTestId("note-visibility-save"));
    await waitFor(() => expect(sent.some(([name]) => name === "setNoteVisibility")).toBe(true));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(said).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("who liked a note, and its numbers", () => {
  it("lists the people", async () => {
    const sent = serverOf({
      listNoteLikers: { users: [{ id: "u2", handle: "mio", displayName: "みお" }] },
    });
    await show(<PeopleSheet kind="likers" noteId="n1" onClose={jest.fn()} />);
    expect(await screen.findByText("みお")).toBeTruthy();
    expect(screen.getByText("いいねした人")).toBeTruthy();
    expect(sent[0]?.[0]).toBe("listNoteLikers");
  });

  it("says so when nobody is there", async () => {
    serverOf({ listNoteRenoters: { users: [] } });
    await show(<PeopleSheet kind="renoters" noteId="n1" onClose={jest.fn()} />);
    expect(await screen.findByText("まだだれもいないよ")).toBeTruthy();
  });

  it("shows the counters, the hours and where it was shared", async () => {
    serverOf({
      getShareStats: { shareCount: 3n, targets: [{ target: 1, count: 3n }] },
      getNoteAnalytics: { engagementRate: 0.25, impressionsByHour: [] },
    });
    await show(
      <StatsSheet
        note={note({ counters: { viewCount: 1200n, likeCount: 7n } })}
        onClose={jest.fn()}
      />,
    );
    expect(screen.getByTestId("note-stat-views")).toHaveTextContent("1,200");
    expect(screen.getByTestId("note-stat-likes")).toHaveTextContent("7");
    expect(await screen.findByText("エンゲージメント率 25%")).toBeTruthy();
    expect(screen.getByText("まだ表示されてないよ")).toBeTruthy();
    expect(await screen.findByTestId("note-share-breakdown")).toBeTruthy();
  });
});
