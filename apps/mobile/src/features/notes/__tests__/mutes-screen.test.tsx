import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Code, ConnectError } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { MutesScreen } from "../mutes-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/features/session/account", () => ({
  ...jest.requireActual<object>("#/features/session/account"),
  currentAccount: () => ({ sessionId: "s1", userId: "u1", api: {} }),
  isActive: () => true,
}));

async function open(service: object) {
  jest.mocked(api).mockReturnValue({ service: () => service } as never);
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 320, height: 640 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <MutesScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
}

describe("the notes mutes", () => {
  it("add a word or a pattern, take one out, and show someone's renotes again", async () => {
    let words = [{ text: "ネタバレ", regex: false }];
    let hidden = [{ id: "u2", handle: "mio", displayName: "みお" }];
    await open({
      getMuteSettings: async () => ({ words, renotesHiddenFrom: hidden }),
      updateMutedWords: async (request: { words: typeof words }) => {
        words = request.words;
        return {};
      },
      showRenotesFrom: async ({ userId }: { userId: string }) => {
        hidden = hidden.filter((user) => user.id !== userId);
        return {};
      },
    });
    await fireEvent.changeText(await screen.findByTestId("mutes-word"), " 試験.* ");
    await fireEvent(screen.getByTestId("mutes-regex"), "valueChange", true);
    await fireEvent.press(screen.getByTestId("mutes-add"));
    expect(await screen.findByText("/試験.*/")).toBeOnTheScreen();
    expect(screen.getByTestId("mutes-word")).toHaveDisplayValue("");
    await fireEvent.press(screen.getByTestId("mutes-remove-0"));
    await waitFor(() => expect(words).toEqual([{ text: "試験.*", regex: true }]));
    await waitFor(() => expect(screen.queryByText("ネタバレ")).toBeNull());
    await fireEvent.press(screen.getByTestId("mutes-show-mio"));
    await waitFor(() => expect(screen.queryByTestId("mutes-show-mio")).toBeNull());
  });

  it("keep the word typed when the server refuses it", async () => {
    await open({
      getMuteSettings: async () => ({ words: [], renotesHiddenFrom: [] }),
      updateMutedWords: async () => {
        throw new ConnectError("too many", Code.ResourceExhausted);
      },
    });
    await fireEvent.changeText(await screen.findByTestId("mutes-word"), "あ");
    await fireEvent.press(screen.getByTestId("mutes-add"));
    await waitFor(() => expect(said).toHaveBeenCalled());
    expect(screen.getByTestId("mutes-word")).toHaveDisplayValue("あ");
  });

  it("keep the word typed for the next one while the one before is added", async () => {
    let answer = () => {};
    const added: unknown[] = [];
    await open({
      getMuteSettings: async () => ({ words: [], renotesHiddenFrom: [] }),
      updateMutedWords: ({ words }: { words: unknown[] }) => {
        added.push(words.at(-1));
        return new Promise((resolve) => (answer = () => resolve({})));
      },
    });
    const field = () => screen.getByTestId("mutes-word");
    await fireEvent.changeText(await screen.findByTestId("mutes-word"), "ねこ");
    await fireEvent.press(screen.getByTestId("mutes-add"));
    await waitFor(() => expect(added).toEqual([{ text: "ねこ", regex: false }]));
    await fireEvent.changeText(field(), "ねこいぬ");
    await fireEvent(screen.getByTestId("mutes-regex"), "valueChange", true);
    await act(async () => answer());
    await waitFor(() => expect(field()).toHaveDisplayValue("いぬ"));
    await fireEvent.press(screen.getByTestId("mutes-add"));
    await waitFor(() => expect(added).toHaveLength(2));
    expect(added[1]).toEqual({ text: "いぬ", regex: true });
    await act(async () => answer());
    await waitFor(() => expect(field()).toHaveDisplayValue(""));
  });
});
