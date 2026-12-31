import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { ask, create, fromDate } from "@tokuly/api";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { currentAccount, isActive } from "#/features/session/account";
import { api } from "#/lib/api";
import { firstChange } from "#/testing/leaving";
import { testQueryClient } from "#/testing/query";
import { leavesAfterSending } from "#/testing/session";
import { NewPromptScreen } from "../new-prompt-screen";
import { PromptScreen } from "../prompt-screen";
import { PromptsScreen } from "../prompts-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("#/features/session/account", () => ({ currentAccount: jest.fn(), isActive: jest.fn() }));
let mockParams: Record<string, string> = {};
jest.mock("expo-router", () => ({
  usePreventRemove: jest.requireActual("#/testing/leaving").usePreventRemove,
  Stack: jest.requireActual("#/testing/header").Stack,
  router: { push: jest.fn(), back: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: () => mockParams,
}));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ user: { id: "me" } }),
}));
jest.mock("#/features/emoji/picker", () => ({ EmojiPicker: () => null }));

const aoi = { id: "aoi", handle: "aoi", displayName: "あおい" };
const later = fromDate(new Date(Date.now() + 3 * 3_600_000));
const theirs = create(ask.PromptSchema, {
  id: "p1",
  owner: aoi,
  text: "私の第一印象は？",
  emoji: "🌸",
  open: true,
  closesAt: later,
  canRespond: true,
});
const mine = create(ask.PromptSchema, {
  id: "p2",
  owner: { id: "me", handle: "me", displayName: "わたし" },
  text: "私を動物にたとえると？",
  open: true,
  closesAt: later,
  responseCount: 1,
  unseenCount: 1,
});
const response = create(ask.PromptResponseSchema, {
  id: "r1",
  promptId: "p2",
  text: "ねこ！",
  anonymous: true,
});

/** One account's prompt services; every write is listed. `theirs` reads as `friendPrompt` says. */
let friendPrompt = theirs;
let received = response;
let allowImages = false;
function promptsOf() {
  const written: { name: string; request: unknown }[] = [];
  const write =
    (name: string, answer: unknown = {}) =>
    async (request: unknown) => {
      written.push({ name, request });
      return answer;
    };
  const client = {
    service: () => ({
      getBox: async () => ({ box: { allowImages } }),
      listFriendPrompts: async () => ({ prompts: [theirs] }),
      listPrompts: async () => ({ prompts: [mine] }),
      getPrompt: async ({ promptId }: { promptId: string }) => ({
        prompt: promptId === "p1" ? friendPrompt : mine,
      }),
      listPromptResponses: async () => ({ responses: [received] }),
      listPublishedResponses: async () => ({ responses: [] }),
      createPrompt: write("create", { prompt: create(ask.PromptSchema, { id: "p9" }) }),
      setResponsePublished: write("publish"),
      respondToPrompt: write("respond"),
    }),
  };
  jest.mocked(api).mockReturnValue(client as never);
  signedIn();
  return written;
}

/** Signed in as one account; `switchAfter` makes another take over once a write was sent. */
function signedIn({ switchAfter = false } = {}) {
  jest
    .mocked(currentAccount)
    .mockImplementation(() => ({ sessionId: "s", userId: "me", api: jest.mocked(api)() }) as never);
  jest.mocked(isActive).mockImplementation(switchAfter ? leavesAfterSending() : () => true);
}

function show(children: ReactNode, queryClient = testQueryClient()) {
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </SafeAreaProvider>,
  );
}
afterEach(() => {
  jest.clearAllMocks();
  jest.restoreAllMocks();
  mockParams = {};
  friendPrompt = theirs;
  received = response;
  allowImages = false;
});

describe("prompts", () => {
  it("lists friends' prompts and the viewer's own, with what waits behind them", async () => {
    promptsOf();
    await show(<PromptsScreen />);
    expect(await screen.findByText("私の第一印象は？")).toBeTruthy();
    expect(screen.getByText("あおい")).toBeTruthy();
    expect(screen.getByText("回答する")).toBeTruthy();
    expect(await screen.findByText("私を動物にたとえると？")).toBeTruthy();
    expect(screen.getByText("新着 1")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("prompt-card-p1"));
    expect(router.push).toHaveBeenCalledWith("/ask/p/p1");
  });

  it("makes a prompt for the chosen time, and opens it", async () => {
    const written = promptsOf();
    await show(<NewPromptScreen />);
    await firstChange(() => fireEvent.press(screen.getByText("私の好きなところは？")));
    await fireEvent.press(screen.getByTestId("prompt-duration-d3"));
    await fireEvent.press(screen.getByTestId("prompt-submit"));
    await waitFor(() =>
      expect(written).toEqual([
        {
          name: "create",
          request: { text: "私の好きなところは？", emoji: "💭", durationSeconds: 3 * 86_400 },
        },
      ]),
    );
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/ask/p/p9"));
  });

  it("lets the owner publish a response", async () => {
    const written = promptsOf();
    mockParams = { id: "p2" };
    await show(<PromptScreen />);
    expect(await screen.findByText("ねこ！")).toBeTruthy();
    await fireEvent.press(screen.getByTestId("response-publish"));
    await waitFor(() =>
      expect(written).toEqual([
        { name: "publish", request: { responseId: "r1", published: true } },
      ]),
    );
  });

  it("offers no page to a response the team took off it", async () => {
    promptsOf();
    received = { ...response, keptOffPage: true };
    mockParams = { id: "p2" };
    await show(<PromptScreen />);
    expect(await screen.findByText("運営がページから外したから、もう公開できないよ")).toBeTruthy();
    expect(screen.queryByTestId("response-publish")).toBeNull();
  });

  it("lets a friend respond, anonymously unless they sign", async () => {
    const written = promptsOf();
    mockParams = { id: "p1" };
    await show(<PromptScreen />);
    await fireEvent.changeText(await screen.findByTestId("prompt-response-input"), "やさしそう！");
    // Left and come back to: what was written is still there.
    await screen.unmount();
    await show(<PromptScreen />);
    expect(await screen.findByTestId("prompt-response-input")).toHaveDisplayValue("やさしそう！");
    await fireEvent.press(screen.getByTestId("prompt-response-send"));
    await waitFor(() =>
      expect(written).toEqual([
        {
          name: "respond",
          request: { promptId: "p1", text: "やさしそう！", signed: false, imageAssetId: "" },
        },
      ]),
    );
  });

  it("takes a picture with a response where their box does", async () => {
    promptsOf();
    mockParams = { id: "p1" };
    await show(<PromptScreen />);
    expect(await screen.findByTestId("prompt-response-input")).toBeTruthy();
    expect(screen.queryByTestId("prompt-response-add-photo")).toBeNull();
    await screen.unmount();
    allowImages = true;
    await show(<PromptScreen />);
    // There with the form, not after it.
    expect(await screen.findByTestId("prompt-response-input")).toBeTruthy();
    expect(screen.getByTestId("prompt-response-add-photo")).toBeTruthy();
  });

  it("opens no prompt made for an account that is no longer in use", async () => {
    const written = promptsOf();
    await show(<NewPromptScreen />);
    await fireEvent.press(screen.getByText("私の好きなところは？"));
    signedIn({ switchAfter: true });
    await fireEvent.press(screen.getByTestId("prompt-submit"));
    await waitFor(() => expect(written).toHaveLength(1));
    await new Promise((resolve) => setTimeout(resolve, 100));
    expect(router.replace).not.toHaveBeenCalled();
  });
});
