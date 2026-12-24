import { useLocalSearchParams } from "expo-router";
import { RemovedMembersScreen } from "#/features/chat/removed-members-screen";

export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <RemovedMembersScreen key={id} conversationId={id} />;
}
