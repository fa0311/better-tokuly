import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { create, emoji } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import type { LocalMedia } from "#/features/media/posts";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { uploadAndProcess } from "#/lib/upload";
import { answerNextConfirm, said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { SubmissionsScreen } from "../submissions-screen";
import { EditSubmissionScreen, SubmitScreen } from "../submit-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
/** Whether the person may not publish (under 16). */
let mockLimited = false;
jest.mock("#/features/session/store", () => ({
  useMe: () => ({ publicPostingLimited: mockLimited }),
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn(), dismissTo: jest.fn() },
  usePreventRemove: jest.fn(),
  Stack: { Screen: () => null },
}));
jest.mock("#/lib/upload", () => ({ uploadAndProcess: jest.fn() }));
jest.mock("expo-file-system", () => ({ File: jest.fn(() => ({ size: mockSize })) }));
// The library answers with this picture as soon as the field asks.
jest.mock("#/features/media/add-media", () => ({
  useAddMedia: ({ onAdd }: { onAdd(media: LocalMedia[], account: unknown): void }) => ({
    open: () => onAdd([mockPicked], { api: {} }),
    node: null,
  }),
}));

const { EmojiState } = emoji;
let mockSize = 1000;
let mockPicked: LocalMedia;

const detail = (name: string, state: emoji.EmojiState, reviewNote = "") =>
  create(emoji.EmojiDetailSchema, {
    emoji: { id: `id-${name}`, name, image: { url: `/media/${name}.webp` }, aliases: ["ねこ"] },
    state,
    reviewNote,
    license: "CC0",
    canEdit: state === EmojiState.PENDING || state === EmojiState.REJECTED,
  });

/** The submission service: what it was sent. `pending` of 5 wait; `taken` is no free name. */
function serve({ pending = 1, trusted = false, taken = "taken" } = {}) {
  const sent: [string, Record<string, unknown>][] = [];
  const own = [
    detail("waits", EmojiState.PENDING),
    detail("nope", EmojiState.REJECTED, "もう少し大きくしてね"),
    detail("live", EmojiState.APPROVED),
  ];
  const write = (kind: string) => async (request: Record<string, unknown>) => {
    sent.push([kind, request]);
    return { emoji: detail("fresh", trusted ? EmojiState.APPROVED : EmojiState.PENDING) };
  };
  const client = {
    service: () => ({
      getSubmitterProfile: async () => ({
        profile: {
          trusted,
          approvedCount: 1,
          pendingCount: pending,
          maxPending: 5,
          maxAliases: 16,
          maxImageBytes: 1024n * 1024n,
        },
      }),
      checkName: async ({ name }: { name: string }) =>
        name === taken ? { available: false, reason: "NAME_TAKEN" } : { available: true },
      listMySubmissions: async ({ state }: { state: emoji.EmojiState }) => ({
        emojis: state ? own.filter((item) => item.state === state) : own,
        page: {},
      }),
      getEmoji: async (request: { emoji: string }) => ({
        emoji: own.find((item) => item.emoji?.id === request.emoji),
      }),
      getCatalog: async () => ({ version: 1n, emojis: [], categories: [] }),
      submitEmoji: write("submit"),
      updateSubmission: write("update"),
      withdrawSubmission: write("withdraw"),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  jest
    .mocked(currentAccount)
    .mockReturnValue({ sessionId: "s1", userId: "u1", api: client } as never);
  jest.mocked(isActive).mockReturnValue(true);
  return sent;
}

const show = (children: ReactNode) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, right: 0, bottom: 0, left: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );

beforeEach(() => {
  jest.clearAllMocks();
  mockLimited = false;
  mockSize = 1000;
  mockPicked = {
    uri: "file:///neko.png",
    kind: "image",
    name: "neko.png",
    contentType: "image/png",
  };
  jest.mocked(uploadAndProcess).mockResolvedValue({ id: "a1" } as never);
});

describe("making an emoji", () => {
  it("is not offered under 16, and says why", async () => {
    mockLimited = true;
    serve();
    await show(<SubmitScreen />);
    await screen.findByTestId("emoji-kept");
    expect(screen.queryByTestId("emoji-send")).toBeNull();
    await screen.unmount();
    // Saving a declined one would submit it again; one that waits can still be changed.
    await show(<EditSubmissionScreen emojiId="id-nope" />);
    await screen.findByTestId("emoji-kept");
    await screen.unmount();
    await show(<EditSubmissionScreen emojiId="id-waits" />);
    await screen.findByTestId("emoji-save");
  });

  it("sends the picture, a tidied name and the search words", async () => {
    const sent = serve();
    await show(<SubmitScreen />);
    await fireEvent.press(await screen.findByTestId("emoji-picture"));
    await waitFor(() => expect(uploadAndProcess).toHaveBeenCalled());
    expect(jest.mocked(uploadAndProcess).mock.calls[0]?.[0]).toMatchObject({ type: "image/png" });
    await fireEvent.changeText(screen.getByTestId("emoji-name"), "Neko Love");
    await fireEvent.changeText(screen.getByTestId("emoji-aliases"), "ねこ cat ");
    expect(screen.getAllByTestId("emoji-alias")).toHaveLength(2);
    expect(await screen.findByText(/:neko_love:/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId("emoji-send"));
    await waitFor(() => expect(router.dismissTo).toHaveBeenCalledWith("/emoji/submissions"));
    expect(sent).toEqual([
      [
        "submit",
        expect.objectContaining({ name: "neko_love", assetId: "a1", aliases: ["ねこ", "cat"] }),
      ],
    ]);
  });

  it("says when a name is taken", async () => {
    serve();
    await show(<SubmitScreen />);
    await fireEvent.changeText(screen.getByTestId("emoji-name"), "taken");
    expect(await screen.findByText(/使われて/)).toBeOnTheScreen();
  });

  it("refuses an animation over the limit and keeps the form", async () => {
    serve();
    mockSize = 2 * 1024 * 1024;
    mockPicked = { ...mockPicked, contentType: "image/gif" };
    await show(<SubmitScreen />);
    await fireEvent.press(await screen.findByTestId("emoji-picture"));
    expect(await screen.findByText(/大きすぎる/)).toBeOnTheScreen();
    expect(uploadAndProcess).not.toHaveBeenCalled();
    expect(screen.queryByTestId("emoji-preview")).toBeNull();
  });

  it("has no form while the queue is full", async () => {
    serve({ pending: 5 });
    await show(<SubmitScreen />);
    expect(await screen.findByTestId("emoji-queue-full")).toBeOnTheScreen();
    expect(screen.queryByTestId("emoji-send")).toBeNull();
  });

  it("opens the emoji of a trusted submitter at once", async () => {
    serve({ trusted: true });
    await show(<SubmitScreen />);
    await fireEvent.press(await screen.findByTestId("emoji-picture"));
    await fireEvent.changeText(screen.getByTestId("emoji-name"), "fresh");
    await waitFor(() => expect(screen.getByTestId("emoji-send")).toBeEnabled());
    await fireEvent.press(screen.getByTestId("emoji-send"));
    await waitFor(() =>
      expect(router.dismissTo).toHaveBeenCalledWith({
        pathname: "/emoji/[name]",
        params: { name: "fresh" },
      }),
    );
  });
});

describe("the person's submissions", () => {
  it("say where each stands, and are filtered", async () => {
    serve();
    await show(<SubmissionsScreen />);
    expect(await screen.findByTestId("submission-waits")).toBeOnTheScreen();
    expect(screen.getByText("もう少し大きくしてね")).toBeOnTheScreen();
    expect(screen.queryByTestId("submission-edit-live")).toBeNull();
    await fireEvent.press(screen.getByTestId("emoji-submissions-tab-rejected"));
    await waitFor(() => expect(screen.queryByTestId("submission-waits")).toBeNull());
    expect(await screen.findByTestId("submission-nope")).toBeOnTheScreen();
  });

  it("are taken back after a question", async () => {
    const sent = serve();
    await show(<SubmissionsScreen />);
    await fireEvent.press(await screen.findByTestId("submission-withdraw-waits"));
    await answerNextConfirm(false);
    expect(sent).toEqual([]);
    await fireEvent.press(screen.getByTestId("submission-withdraw-waits"));
    await answerNextConfirm(true);
    await waitFor(() => expect(sent).toEqual([["withdraw", { emojiId: "id-waits" }]]));
    expect(said).toHaveBeenCalledTimes(1);
  });

  it("are changed with the rest kept, a declined one is sent again", async () => {
    const sent = serve();
    await show(<EditSubmissionScreen emojiId="id-nope" />);
    expect(await screen.findByText("もう少し大きくしてね")).toBeOnTheScreen();
    await fireEvent.changeText(screen.getByTestId("emoji-license"), " 自作 ");
    await fireEvent.press(screen.getByTestId("emoji-save"));
    await waitFor(() => expect(router.dismissTo).toHaveBeenCalledWith("/emoji/submissions"));
    expect(sent).toEqual([
      [
        "update",
        expect.objectContaining({
          emojiId: "id-nope",
          name: "nope",
          assetId: undefined,
          aliases: { aliases: ["ねこ"] },
          license: "自作",
        }),
      ],
    ]);
  });

  it("cannot be changed once live", async () => {
    serve();
    await show(<EditSubmissionScreen emojiId="id-live" />);
    expect(await screen.findByTestId("emoji-not-editable")).toBeOnTheScreen();
  });
});
