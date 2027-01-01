import { QueryClientProvider } from "@tanstack/react-query";
import { act, render, screen } from "@testing-library/react-native";
import { ask, create, media } from "@tokuly/api";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { api } from "#/lib/api";
import { testQueryClient } from "#/testing/query";
import { QaCard } from "../parts";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn() } }));
jest.mock("#/features/session/store", () => ({
  ...jest.requireActual("#/features/session/store"),
  useMe: () => ({ user: { id: "me", handle: "me" } }),
}));
// The native picture reports that it did not load; each one drawn is told so here.
const mockFails = new Set<() => void>();
jest.mock("expo-image", () => ({
  Image: ({ onError }: { onError?: () => void }) => {
    if (onError) mockFails.add(onError);
    return null;
  },
}));

const getAsset = jest.fn();
beforeEach(() => {
  mockFails.clear();
  getAsset.mockReset().mockResolvedValue({
    asset: create(media.AssetSchema, {
      status: media.AssetStatus.READY,
      check: media.AssetCheck.WITHHELD,
    }),
  });
  jest.mocked(api).mockReturnValue({ service: () => ({ getAsset }) } as never);
});

const image = { assetId: "a1", url: "https://img.test/a1.webp", width: 40, height: 30 };
const person = (id: string) => ({ id, handle: id, displayName: id });

/** A question of `owner`'s box whose pictures answer nobody any more. */
async function withheld(question: object) {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 390, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <QaCard
          question={create(ask.QuestionSchema, {
            id: "q1",
            text: "これなに？",
            ...question,
          } as never)}
        />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  await act(async () => {
    for (const fail of mockFails) fail();
  });
}

describe("a withheld picture of a question or its answer", () => {
  it.each([
    ["the question one sent", { owner: person("aoi"), sentByMe: true, image }],
    ["the answer one gave", { owner: person("me"), answer: { text: "これ", image } }],
  ])("says to its sender that it is being checked: %s", async (_, question) => {
    await withheld(question);
    expect(await screen.findByTestId("being-checked")).toBeOnTheScreen();
  });

  it.each([
    ["the question one got", { owner: person("me"), anonymous: true, image }],
    [
      "the answer one got",
      { owner: person("aoi"), sentByMe: true, answer: { text: "これ", image } },
    ],
  ])("says nothing of it to anybody else, and asks nothing: %s", async (_, question) => {
    await withheld(question);
    expect(mockFails.size).toBeGreaterThan(0);
    expect(screen.queryByTestId("being-checked")).toBeNull();
    expect(getAsset).not.toHaveBeenCalled();
  });
});
