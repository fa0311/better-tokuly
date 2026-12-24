import { useLocalSearchParams } from "expo-router";
import { JoinRequestsScreen } from "#/features/chat/join-requests-screen";

export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <JoinRequestsScreen key={id} conversationId={id} />;
}
