import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, fromDate, notes } from "@tokuly/api";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { leavesAfterSending } from "#/testing/session";
import { EditNoteSheet, HistorySheet } from "../edit-sheet";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() } }));
let mockActive = () => true;
jest.mock("#/features/session/account", () => ({
  currentAccount: () => ({ userId: "me" }),
  isActive: () => mockActive(),
}));

const note = create(notes.NoteSchema, {
  id: "n1",
  text: "おはよう",
  editCount: 1,
  attachmentDetails: [{ assetId: "a1", altText: "ねこ", sensitive: false }],
});

/** One account's note service; every edit is listed. */
function notesOf() {
  const sent: unknown[] = [];
  const client = {
    service: () => ({
      editNote: async (request: unknown) => {
        sent.push(request);
        return { note: create(notes.NoteSchema, { id: "n1", text: "おはよう！" }) };
      },
      listNoteEdits: async () => ({
        edits: [{ version: 1, text: "おはよ", replacedAt: fromDate(new Date()) }],
      }),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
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
afterEach(() => {
  mockActive = () => true;
  jest.clearAllMocks();
  jest.restoreAllMocks();
});

describe("editing a note", () => {
  it("saves new words only when they changed, keeping the attachments", async () => {
    const sent = notesOf();
    const onClose = jest.fn();
    await show(<EditNoteSheet note={note} onClose={onClose} />);
    expect(screen.getByTestId("note-edit-save").props.accessibilityState?.disabled).toBe(true);
    await fireEvent.changeText(screen.getByTestId("note-edit-text"), "おはよう！");
    await fireEvent.press(screen.getByTestId("note-edit-save"));
    await waitFor(() => expect(sent).toHaveLength(1));
    expect(sent[0]).toMatchObject({
      noteId: "n1",
      text: "おはよう！",
      attachmentDetails: [{ assetId: "a1", altText: "ねこ", sensitive: false }],
    });
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("stays open with what was typed while it was being saved, and sends only that the next time", async () => {
    const sent: Record<string, unknown>[] = [];
    let answer = () => {};
    jest.mocked(api).mockReturnValue({
      service: () => ({
        editNote: (request: Record<string, unknown>) => {
          sent.push(request);
          return new Promise((resolve) => {
            answer = () =>
              resolve({
                note: create(notes.NoteSchema, { id: "n1", text: request.text as string }),
              });
          });
        },
      }),
    } as never);
    const onClose = jest.fn();
    await show(<EditNoteSheet note={note} onClose={onClose} />);
    const text = () => screen.getByTestId("note-edit-text");
    const save = () => screen.getByTestId("note-edit-save");
    await fireEvent.changeText(text(), "おはよう！");
    await fireEvent.press(save());
    await waitFor(() => expect(sent).toHaveLength(1));
    await fireEvent.changeText(text(), "おはよう！ねむい");
    await act(async () => answer());
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(text()).toHaveDisplayValue("おはよう！ねむい");
    expect(onClose).not.toHaveBeenCalled();
    // Back at what was saved: nothing is left to send.
    await fireEvent.changeText(text(), "おはよう！");
    expect(save()).toBeDisabled();
    await fireEvent.changeText(text(), "おはよう！ねむい");
    await fireEvent.press(save());
    await waitFor(() => expect(sent).toHaveLength(2));
    await act(async () => answer());
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(sent[1]).toMatchObject({ text: "おはよう！ねむい" });
  });

  it("shows nothing of a save under an account that took over meanwhile", async () => {
    const sent = notesOf();
    const onClose = jest.fn();
    await show(<EditNoteSheet note={note} onClose={onClose} />);
    await fireEvent.changeText(screen.getByTestId("note-edit-text"), "おはよう！");
    mockActive = leavesAfterSending();
    await fireEvent.press(screen.getByTestId("note-edit-save"));
    await waitFor(() => expect(sent).toHaveLength(1));
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(said).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("shows the earlier versions", async () => {
    notesOf();
    await show(<HistorySheet note={note} onClose={jest.fn()} />);
    expect(await screen.findByText("おはよ")).toBeTruthy();
    expect(screen.getByText(/第1版/)).toBeTruthy();
  });
});
