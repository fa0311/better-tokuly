import "#/lib/i18n";
import { router, Stack } from "expo-router";
import { act, fireEvent, renderRouter, screen } from "expo-router/testing-library";
import { Text } from "react-native";
import { FloatingBack, ScreenHeader } from "../screen-header";

/** A list, and a screen over it that draws its own header. */
const APP = {
  _layout: () => <Stack screenOptions={{ headerShown: false }} />,
  index: () => <Text>マップ</Text>,
  chats: () => <Text>トーク一覧</Text>,
  "chat/[id]": () => (
    <ScreenHeader fallback="/chats" backTestID="back">
      <Text>はると</Text>
    </ScreenHeader>
  ),
  "live/[id]": () => <FloatingBack fallback="/chats" testID="back" />,
};

describe("ScreenHeader", () => {
  it("leads back to the screen under it", async () => {
    await renderRouter(APP, { initialUrl: "/chats" });
    await act(async () => screen.getByText("トーク一覧"));
    await act(async () => router.push("/chat/1"));
    expect(screen.getByText("はると")).toBeOnTheScreen();

    await act(async () => fireEvent.press(screen.getByTestId("back")));
    expect(screen.getByText("トーク一覧")).toBeOnTheScreen();
  });

  it("goes to its fallback when the screen was opened by a link, with nothing under it", async () => {
    await renderRouter(APP, { initialUrl: "/chat/1" });
    expect(screen.getByText("はると")).toBeOnTheScreen();

    await act(async () => fireEvent.press(screen.getByTestId("back")));
    expect(screen.getByText("トーク一覧")).toBeOnTheScreen();
  });

  it("is named, and leads back from over a stage too", async () => {
    await renderRouter(APP, { initialUrl: "/live/1" });
    const back = screen.getByTestId("back");
    expect(back).toHaveAccessibleName("もどる");

    await act(async () => fireEvent.press(back));
    expect(screen.getByText("トーク一覧")).toBeOnTheScreen();
  });
});
