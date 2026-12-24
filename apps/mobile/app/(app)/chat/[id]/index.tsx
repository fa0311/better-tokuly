import { useLocalSearchParams } from "expo-router";
import { ConversationScreen } from "#/features/chat/conversation-screen";
import { ConversationPanes } from "#/features/chat/panes";

export default function Conversation() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <ConversationPanes conversationId={id}>
      <ConversationScreen key={id} conversationId={id} />
    </ConversationPanes>
  );
}
