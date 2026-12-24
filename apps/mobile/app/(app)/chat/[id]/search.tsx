import { useLocalSearchParams } from "expo-router";
import { ChatSearchScreen } from "#/features/chat/panels";

export default function Route() {
  const { id, find } = useLocalSearchParams<{ id: string; find?: string }>();
  return <ChatSearchScreen key={id} conversationId={id} find={find} />;
}
