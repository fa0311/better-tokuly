import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { ask, create } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { screenFor } from "#/seams/links";
import { firstChange } from "#/testing/leaving";
import { testQueryClient } from "#/testing/query";
import links from "../links";
import { SettingsScreen } from "../settings-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn() },
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
}));
jest.mock("#/features/session/account", () => {
  const { api } = jest.requireMock("#/lib/api");
  return {
    currentAccount: () => ({ sessionId: "s1", userId: "me", api: api() }),
    isActive: () => true,
  };
});

/** The box's API as the server answers it, with what the screen sent. */
function server() {
  let settings = create(ask.SettingsSchema, {
    boxOpen: true,
    boxPrompt: "なんでも聞いて",
    mutedWords: ["きらい"],
  });
  const sent: Record<string, unknown[]> = {};
  const note = (method: string, request: unknown) => {
    sent[method] = [...(sent[method] ?? []), request];
  };
  const service = {
    getSettings: async () => ({ settings }),
    updateSettings: async (request: { boxPrompt?: string; mutedWords?: { words: string[] } }) => {
      note("updateSettings", request);
      settings = create(ask.SettingsSchema, {
        ...settings,
        ...(request.boxPrompt !== undefined && { boxPrompt: request.boxPrompt }),
        ...(request.mutedWords && { mutedWords: request.mutedWords.words }),
      });
      return { settings };
    },
    listSenderBlocks: async () => ({
      blocks: [{ id: "b1", preview: "うざい質問", source: ask.BlockSource.QUESTION }],
      page: { nextCursor: "", hasMore: false },
    }),
    unblockSender: async (request: unknown) => {
      note("unblockSender", request);
      return {};
    },
  };
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  return sent;
}

const queryClient = testQueryClient();
afterEach(() => queryClient.clear());

async function show() {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <SettingsScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("the box's settings", () => {
  it("saves the line, adds and removes muted words, and unblocks a sender", async () => {
    const sent = server();
    await show();

    const prompt = await screen.findByTestId("ask-settings-prompt");
    await firstChange(() => fireEvent.changeText(prompt, " 好きな食べ物きいて "));
    await fireEvent.press(screen.getByTestId("ask-settings-prompt-save"));
    await waitFor(() => expect(sent.updateSettings).toEqual([{ boxPrompt: "好きな食べ物きいて" }]));

    await fireEvent.changeText(screen.getByTestId("ask-settings-word"), "うざい、きらい, ばか");
    await fireEvent.press(screen.getByTestId("ask-settings-word-add"));
    await waitFor(() =>
      expect(sent.updateSettings?.[1]).toEqual({
        mutedWords: { words: ["きらい", "うざい", "ばか"] },
      }),
    );
    expect(await screen.findByText("ばか")).toBeTruthy();

    await fireEvent.press(screen.getByLabelText("「うざい」をはずす"));
    await waitFor(() =>
      expect(sent.updateSettings?.[2]).toEqual({ mutedWords: { words: ["きらい", "ばか"] } }),
    );

    await fireEvent.press(await screen.findByTestId("ask-unblock-b1"));
    await waitFor(() => expect(sent.unblockSender).toEqual([{ blockId: "b1" }]));
  });

  it("opens from a link in the app, not on the web", () => {
    expect(screenFor("/ask/settings", links)).toBe("/ask/settings");
  });
});
