import { useLocalSearchParams } from "expo-router";
import { GroupInviteDetailScreen } from "#/features/chat/invites-screen";

export default function Route() {
  const { id, invite } = useLocalSearchParams<{ id: string; invite: string }>();
  return <GroupInviteDetailScreen key={id} conversationId={id} inviteId={invite} />;
}
