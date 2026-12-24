import { useLocalSearchParams } from "expo-router";
import { ChatMediaScreen } from "#/features/chat/panels";

export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ChatMediaScreen key={id} conversationId={id} />;
}
