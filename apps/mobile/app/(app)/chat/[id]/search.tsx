import { useLocalSearchParams } from "expo-router";
import { ChatSearchScreen } from "#/features/chat/panels";

export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ChatSearchScreen key={id} conversationId={id} />;
}
