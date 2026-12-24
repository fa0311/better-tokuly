import { useLocalSearchParams } from "expo-router";
import { ConversationInfoScreen } from "#/features/chat/info-screen";

export default function ConversationInfo() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ConversationInfoScreen key={id} conversationId={id} />;
}
