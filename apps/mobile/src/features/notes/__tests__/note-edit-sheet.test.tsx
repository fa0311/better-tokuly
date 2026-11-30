import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, notes } from "@tokuly/api";
import { Alert } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { NoteEditSheet, NoteHistorySheet } from "../note-edit-sheet";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));

const note = create(notes.NoteSchema, {
  id: "n1",
  text: "はじめの文",
  author: { id: "u1", handle: "me", displayName: "わたし" },
  viewer: { canEdit: true },
});

function server() {
  const calls = { edits: 0 };
  const edited = create(notes.NoteSchema, {
    ...note,
    text: "直した文",
    editCount: 1,
  });
  const editNote = jest.fn(async () => ({ note: edited }));
  jest.mocked(api).mockReturnValue({
    service: () => ({
      editNote,
      listNoteEdits: async () => {
        calls.edits += 1;
        return {
          edits: [
            create(notes.NoteEditSchema, {
              version: 1,
              text: "はじめの文",
              contentWarningText: "",
              replacedAt: { seconds: 1_777_777_777n },
            }),
          ],
        };
      },
    }),
  } as never);
  return { editNote, edited, calls };
}

async function show(children: React.ReactElement) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("note editing", () => {
  beforeEach(() => jest.spyOn(Alert, "alert").mockImplementation(() => {}));

  it("edits the words of a note", async () => {
    const { editNote } = server();
    await show(<NoteEditSheet note={note} onClose={() => {}} />);
    const input = await screen.findByTestId("note-edit-text");
    expect(input).toHaveProp("value", "はじめの文");
    expect(screen.getByTestId("note-edit-save").props.accessibilityState.disabled).toBe(true);
    fireEvent.changeText(input, "直した文");
    await waitFor(() =>
      expect(screen.getByTestId("note-edit-save").props.accessibilityState.disabled).toBe(false),
    );
    fireEvent.press(screen.getByTestId("note-edit-save"));
    await waitFor(() => expect(editNote).toHaveBeenCalledTimes(1));
    expect(editNote).toHaveBeenCalledWith({
      noteId: "n1",
      text: "直した文",
      contentWarning: false,
      contentWarningText: "",
      attachmentDetails: [],
    });
  });

  it("shows the words an edit replaced", async () => {
    server();
    await show(<NoteHistorySheet note={note} onClose={() => {}} />);
    expect(await screen.findByTestId("note-history-1")).toBeOnTheScreen();
    expect(screen.getByText("はじめの文")).toBeOnTheScreen();
    expect(screen.getByText(/第1版/)).toBeOnTheScreen();
  });
});
