import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, within } from "@testing-library/react-native";
import { create, media, notes } from "@tokuly/api";
import { router } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { NoteCard } from "../note-card";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/lib/realtime", () => ({
  realtime: () => ({ subscribe: () => ({ release: () => {} }), start: () => {} }),
}));

type NoteInit = Parameters<typeof create<typeof notes.NoteSchema>>[1];
const picture = (id: string) => ({
  assetId: id,
  kind: media.AssetKind.IMAGE,
  url: `https://media.test/${id}.webp`,
  image: { assetId: id, url: `https://media.test/${id}.webp`, width: 400, height: 300 },
});

async function show(note: NoteInit) {
  jest.mocked(api).mockReturnValue({
    service: () => ({ batchGetEngagement: async () => ({ engagements: [] }) }),
  } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <NoteCard
          note={create(notes.NoteSchema, {
            id: "n1",
            author: { id: "u1", handle: "alice", displayName: "Alice" },
            ...(note as object),
          })}
        />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

beforeEach(() => jest.mocked(router.push).mockClear());

it("says which channel a note is in, and leads there and to the note it answers", async () => {
  await show({
    text: "はい",
    channel: { id: "c1", name: "しゃしん部" },
    replyTo: { noteId: "n0", author: { id: "u2", handle: "bob" } },
  });
  await fireEvent.press(screen.getByTestId("note-channel"));
  expect(router.push).toHaveBeenLastCalledWith("/notes/channels/c1");
  await fireEvent.press(screen.getByText("@bob"));
  expect(JSON.stringify(jest.mocked(router.push).mock.lastCall)).toContain("n0");
});

it("shows of a quoted note what it says, its pictures and its poll, which takes no vote there", async () => {
  await show({
    text: "みて",
    quote: {
      noteId: "q1",
      note: {
        id: "q1",
        text: "どっち？",
        author: { id: "u2", handle: "bob", displayName: "Bob" },
        attachments: [picture("a"), picture("b")],
        poll: { choices: [{ text: "いぬ" }, { text: "ねこ" }] },
      },
    },
  });
  const quote = within(screen.getByTestId("note-quote"));
  expect(quote.getByText("どっち？")).toBeOnTheScreen();
  expect(quote.getByText("@bob")).toBeOnTheScreen();
  expect(quote.getByTestId("quote-media").children).toHaveLength(2);
  expect(quote.getByTestId("poll-choice-0")).toBeDisabled();
});

it("covers the one picture that is sensitive, until it is asked for", async () => {
  await show({
    attachments: [picture("a"), picture("b")],
    attachmentDetails: [{ assetId: "b", sensitive: true }],
  });
  const pictures = within(screen.getByTestId("note-pictures"));
  expect(pictures.getAllByRole("imagebutton")).toHaveLength(1);
  await fireEvent.press(screen.getByTestId("note-media-sensitive"));
  expect(pictures.getAllByRole("imagebutton")).toHaveLength(2);
});
