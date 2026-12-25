import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { create, media } from "@tokuly/api";
import { addressPreview } from "@tokuly/core/link-cards";
import * as WebBrowser from "expo-web-browser";
import { Linking, StyleSheet } from "react-native";
import { SiteCard } from "../site-card";

const mockWeb: { props?: Record<string, unknown> } = {};
jest.mock("react-native-webview", () => {
  const { View } = jest.requireActual("react-native");
  return {
    WebView: (props: Record<string, unknown>) => {
      mockWeb.props = props;
      return <View testID={props.testID as string} />;
    },
  };
});
jest.mock("#/platform/web-data", () => ({ clearWebData: async () => {} }));
jest.mock("expo-web-browser", () => ({ openBrowserAsync: jest.fn() }));
jest.mock("#/lib/config", () => ({
  ...jest.requireActual("#/lib/config"),
  SERVER_URL: "https://tokuly.test",
}));

const { CARD, NONE, PENDING } = media.LinkPreviewState;
const ARTICLE = "https://www.example.com/articles/1";
const PICTURE = "https://tokuly.test/api/media/link-image/image/sig/aHR0cHM6Ly9h";

/** What the server says of a link at each moment. */
const moments = (url: string, imageUrl = PICTURE) => [
  addressPreview(url, PENDING),
  addressPreview(url, NONE),
  create(media.LinkPreviewSchema, {
    url,
    title: "とても長い題名".repeat(20),
    description: "とても長い説明".repeat(40),
    siteName: "Example",
    imageUrl,
    state: CARD,
  }),
];

const styleOf = (id: string) => {
  const { height, aspectRatio } = StyleSheet.flatten(screen.getByTestId(id).props.style);
  return { height, aspectRatio };
};

/** The heights of everything in the card that holds text. */
const lines = () =>
  screen.getAllByText(/^/).map((text) => StyleSheet.flatten(text.props.style).height);

describe("SiteCard", () => {
  beforeEach(() => jest.clearAllMocks());

  it.each([
    ["an ordinary link", ARTICLE],
    ["a video", "https://youtu.be/dQw4w9WgXcQ"],
    ["a song", "https://open.spotify.com/track/6rqhFgbbKwnb9MLmUQDhG6"],
  ])("of %s has one size, looked up or not, found or not", async (_, url) => {
    const seen: unknown[] = [];
    for (const preview of moments(url)) {
      const shown = await render(<SiteCard preview={preview as media.LinkPreview} />);
      seen.push({ ...styleOf("site-card"), lines: lines() });
      await shown.unmount();
    }
    expect(seen[1]).toEqual(seen[0]);
    expect(seen[2]).toEqual(seen[0]);
  });

  it("loads pictures through this server only, and keeps its size when one does not load", async () => {
    const [, , theirs] = moments(ARTICLE, "https://www.example.com/cover.jpg");
    const other = await render(<SiteCard preview={theirs as media.LinkPreview} />);
    expect(screen.queryByTestId("site-card-picture")).toBeNull();
    await other.unmount();
    const [, , ours] = moments(ARTICLE);
    await render(<SiteCard preview={ours as media.LinkPreview} />);
    const before = styleOf("site-card");
    await act(async () => {
      fireEvent(screen.getByTestId("site-card-picture"), "error", {
        nativeEvent: { error: "504" },
      });
    });
    expect(screen.queryByTestId("site-card-picture")).toBeNull();
    expect(styleOf("site-card")).toEqual(before);
  });

  it("opens the link outside the app, and the message's menu on a long press", async () => {
    const menu = jest.fn();
    await render(
      <SiteCard preview={addressPreview(ARTICLE, NONE) as media.LinkPreview} onLongPress={menu} />,
    );
    await act(async () => {
      fireEvent.press(screen.getByTestId("site-card"));
    });
    expect(WebBrowser.openBrowserAsync).toHaveBeenCalledWith(ARTICLE);
    await act(async () => {
      fireEvent(screen.getByTestId("site-card"), "longPress");
    });
    expect(menu).toHaveBeenCalledTimes(1);
  });

  it("plays in its own frame once pressed, and lets the player lead nowhere inside it", async () => {
    const openURL = jest.spyOn(Linking, "openURL").mockResolvedValue(undefined);
    await render(
      <SiteCard
        preview={addressPreview("https://youtu.be/dQw4w9WgXcQ", PENDING) as media.LinkPreview}
      />,
    );
    const before = styleOf("site-card");
    expect(screen.queryByTestId("site-player-view")).toBeNull();
    await act(async () => {
      fireEvent.press(screen.getByTestId("site-card"));
    });
    expect(styleOf("site-player")).toEqual(before);
    const decide = mockWeb.props?.onShouldStartLoadWithRequest as (request: object) => boolean;
    expect(decide({ url: "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1" })).toBe(
      true,
    );
    expect(decide({ url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" })).toBe(false);
    expect(openURL).toHaveBeenCalledWith("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
    expect(decide({ url: "intent://evil" })).toBe(false);
    expect(openURL).toHaveBeenCalledTimes(1);
  });
});
