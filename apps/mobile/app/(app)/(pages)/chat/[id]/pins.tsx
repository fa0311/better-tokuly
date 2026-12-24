import { useLocalSearchParams } from "expo-router";
import { ChatPinsScreen } from "#/features/chat/panels";

export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ChatPinsScreen key={id} conversationId={id} />;
}
