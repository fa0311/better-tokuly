import { useLocalSearchParams } from "expo-router";
import { GroupInviteScreen } from "#/features/chat/join-screen";

export default function Route() {
  const { code } = useLocalSearchParams<{ code: string }>();
  return <GroupInviteScreen key={code} code={code} />;
}
