import { QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { Sortable } from "#/components/sortable";
import { type SharedFile, useHanded } from "#/features/share/shared";
import { said } from "#/testing/overlays";
import { testQueryClient } from "#/testing/query";
import { StoryComposerScreen } from "../composer-screen";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), back: jest.fn() },
  usePreventRemove: jest.fn(),
}));

jest.mock("#/components/sortable", () => {
  const actual = jest.requireActual("#/components/sortable");
  return { ...actual, Sortable: jest.fn(actual.Sortable) };
});

const file = (kind: SharedFile["kind"], at: number): SharedFile => ({
  kind,
  uri: `file:///${kind}-${at}`,
  name: `${kind}-${at}`,
  contentType: kind === "image" ? "image/webp" : "application/pdf",
});

const compose = (files: SharedFile[]) => {
  useHanded.getState().hand("story", { text: "", files });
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

const pictures = (count: number) => Array.from({ length: count }, (_, at) => file("image", at));

beforeEach(() => jest.clearAllMocks());

test("more files than a story takes are said to be too many, and the first are kept", async () => {
  await compose(pictures(12));
  expect(said).toHaveBeenCalledWith("10件まで追加できるよ");
  expect(screen.getAllByPlaceholderText(/./).length).toBeGreaterThanOrEqual(10);
});

test("as many as it takes are taken without a word", async () => {
  await compose(pictures(10));
  expect(said).not.toHaveBeenCalled();
});

test("the list is there with the page, not after it", async () => {
  await compose(pictures(2));
  expect(jest.mocked(Sortable).mock.calls[0]?.[0].items).toHaveLength(2);
  expect(useHanded.getState().shared).toBeNull();
});
