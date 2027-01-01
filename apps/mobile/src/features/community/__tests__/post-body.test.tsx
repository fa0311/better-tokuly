import { QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { common, create, emoji } from "@tokuly/api";
import { buildCatalog, EMPTY_CATALOG, toCatalogEmoji } from "@tokuly/core/emoji";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useCatalogStore } from "#/features/emoji/catalog";
import { testQueryClient } from "#/testing/query";
import { PostBody, PostImages } from "../post-body";

jest.mock("#/lib/api", () => ({ api: jest.fn(), apiWith: jest.fn(), authClient: jest.fn() }));

afterEach(() => useCatalogStore.setState({ catalog: EMPTY_CATALOG }));

it("draws the custom emoji of a post's text", async () => {
  const neko = create(emoji.CustomEmojiSchema, {
    id: "e1",
    name: "neko",
    image: { url: "/media/neko.webp" },
  });
  useCatalogStore.setState({ catalog: buildCatalog(1n, [toCatalogEmoji(neko)], [], "ready") });
  await render(
    <PostBody text="おはよう :neko: :nope:" mentions={[]} preview={undefined} card={undefined} />,
  );
  expect(screen.getByLabelText(":neko:")).toBeOnTheScreen();
  expect(screen.getByText(/:nope:/)).toBeOnTheScreen();
});

it("opens the picture that is pressed full screen, with the others beside it", async () => {
  const images = ["a1", "a2", "a3"].map((assetId) =>
    create(common.ImageSchema, { assetId, url: `/media/${assetId}.webp`, width: 40, height: 30 }),
  );
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 360, height: 800 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <QueryClientProvider client={testQueryClient()}>
        <PostImages images={images} mine={false} />
      </QueryClientProvider>
    </SafeAreaProvider>,
  );
  expect(screen.queryByTestId("media-viewer")).toBeNull();
  await fireEvent.press(screen.getByLabelText("画像2を大きく見る"));
  expect(screen.getByTestId("media-viewer-position")).toHaveTextContent("2 / 3");
});
