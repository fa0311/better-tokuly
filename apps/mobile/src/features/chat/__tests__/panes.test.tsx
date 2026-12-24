import { fireEvent, render, screen } from "@testing-library/react-native";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, Text } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { useLayout } from "#/lib/layout";
import { useGoToChat } from "../open-beside";
import { ConversationPanes } from "../panes";

let mockWindow = { width: 411, height: 914, scale: 2, fontScale: 1 };
jest.mock("react-native/Libraries/Utilities/useWindowDimensions", () => ({
  __esModule: true,
  default: () => mockWindow,
}));
jest.mock("expo-router", () => ({
  router: { push: jest.fn(), setParams: jest.fn(), canGoBack: () => true, back: jest.fn() },
}));
const mockList = () => {
  const goToChat = useGoToChat();
  return <Pressable testID="open-ren" onPress={() => goToChat("ren")} />;
};
jest.mock("../chat-list", () => ({ ChatList: () => mockList(), ChatListActions: () => null }));

let opened = 0;
function Conversation() {
  const [id] = useState(() => ++opened);
  return <Text testID="conversation">{`${id} ${useLayout().width}`}</Text>;
}
const page = () => (
  <SafeAreaProvider
    initialMetrics={{
      frame: { x: 0, y: 0, width: 841, height: 673 },
      insets: { top: 0, right: 0, bottom: 0, left: 0 },
    }}
  >
    <ConversationPanes conversationId="aoi">
      <Conversation />
    </ConversationPanes>
  </SafeAreaProvider>
);
const conversation = () => screen.getByTestId("conversation").props.children;

it("puts the list beside the conversation when the window gets wide, and keeps the conversation", async () => {
  opened = 0;
  const { rerender } = await render(page());
  expect(conversation()).toBe("1 411");
  expect(screen.queryByTestId("chat-list-pane")).toBeNull();

  mockWindow = { ...mockWindow, width: 841, height: 673 };
  await rerender(page());
  expect(screen.getByTestId("chat-list-pane")).toBeOnTheScreen();
  expect(conversation()).toBe("1 505");

  // Another conversation opens in the same screen, not over it.
  await fireEvent.press(screen.getByTestId("open-ren"));
  expect(router.setParams).toHaveBeenCalledWith({ id: "ren" });
  expect(router.push).not.toHaveBeenCalled();

  mockWindow = { ...mockWindow, width: 337, height: 841 };
  await rerender(page());
  expect(screen.queryByTestId("chat-list-pane")).toBeNull();
  expect(conversation()).toBe("1 337");
});
