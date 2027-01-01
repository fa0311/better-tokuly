import { QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { router, usePreventRemove } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { submitPost } from "#/features/media/posts";
import { type SharedFile, useHanded } from "#/features/share/shared";
import { testQueryClient } from "#/testing/query";
import { StoryComposerScreen } from "../composer-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn() },
  usePreventRemove: jest.fn(),
}));
jest.mock("#/features/media/posts", () => ({
  ...jest.requireActual<object>("#/features/media/posts"),
  submitPost: jest.fn(async () => {}),
}));

const pictures = (count: number): SharedFile[] =>
  Array.from({ length: count }, (_, at) => ({
    kind: "image",
    uri: `file:///${at}`,
    name: `${at}`,
    contentType: "image/webp",
  }));

const compose = (files: SharedFile[]) => {
  if (files.length) useHanded.getState().hand("story", { text: "", files });
  return render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 844 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <StoryComposerScreen />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
};
const asks = () => jest.mocked(usePreventRemove).mock.lastCall?.[0];

beforeEach(() => jest.clearAllMocks());

test("an empty one is left without a question, and words or pictures are asked about", async () => {
  await compose([]);
  expect(asks()).toBe(false);
  await fireEvent.changeText(screen.getByTestId("story-title"), "うみ");
  expect(asks()).toBe(true);
  expect(screen.getByText("2/140")).toBeOnTheScreen();
  await fireEvent.changeText(screen.getByTestId("story-title"), "");
  expect(asks()).toBe(false);
  await screen.unmount();
  await compose(pictures(2));
  expect(asks()).toBe(true);
});

test("posted, it is left without a question, with its words in the order of its pictures", async () => {
  await compose(pictures(2));
  await fireEvent.changeText(screen.getByTestId("story-caption-1"), " あと ");
  await fireEvent.changeText(screen.getByTestId("story-title"), " うみ ");
  await act(async () => fireEvent.press(screen.getByTestId("story-post")));
  await waitFor(() => expect(router.back).toHaveBeenCalledTimes(1));
  expect(asks()).toBe(false);
  expect(submitPost).toHaveBeenCalledWith(
    expect.objectContaining({
      story: expect.objectContaining({
        title: "うみ",
        items: [{ caption: "" }, { caption: "あと" }],
      }),
    }),
    expect.arrayContaining([expect.objectContaining({ uri: "file:///0" })]),
  );
});
