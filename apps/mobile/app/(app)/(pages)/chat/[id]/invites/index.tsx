import { useLocalSearchParams } from "expo-router";
import { GroupInvitesScreen } from "#/features/chat/invites-screen";

export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <GroupInvitesScreen key={id} conversationId={id} />;
}
