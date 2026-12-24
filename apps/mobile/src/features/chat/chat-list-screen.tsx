import { useNavigation } from "expo-router";
import { useLayoutEffect } from "react";
import { View } from "react-native";
import { ChatList, ChatListActions } from "./chat-list";
import { ChatHome } from "./panes";

/** The chat tab: the conversations, and beside them on a wide window the room for the one opened. */
export function ChatListScreen() {
  const navigation = useNavigation();
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View className="mr-2">
          <ChatListActions />
        </View>
      ),
    });
  }, [navigation]);
  return (
    <ChatHome>
      <ChatList />
    </ChatHome>
  );
}
