import { router } from "expo-router";
import { act, fireEvent, renderRouter, screen } from "expo-router/testing-library";
import { Text } from "react-native";
import { WatchTabScreen } from "../watch-tab-screen";

jest.mock("#/features/video/feeds-screen", () => ({ FeedsScreen: () => mockPage("videos") }));
jest.mock("#/features/shorts/feed-screen", () => ({ ShortsTabScreen: () => mockPage("shorts") }));
jest.mock("#/features/live/browse-screen", () => ({ BrowseLiveScreen: () => mockPage("live") }));
jest.mock("#/features/news/news-screen", () => ({
  NewsScreen: () => mockPage("news"),
  useNewsParams: () => ({}),
}));
const mockPage = (name: string) => <Text>{name}</Text>;

it("opens on the videos, stays where it was left, and a link names another page", async () => {
  await renderRouter({ shorts: WatchTabScreen }, { initialUrl: "/shorts" });
  expect(screen.getByText("videos")).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId("section-news"));
  expect(screen.getByText("news")).toBeOnTheScreen();
  await act(async () => router.navigate("/shorts?section=shorts"));
  expect(screen.getByText("shorts")).toBeOnTheScreen();
});
