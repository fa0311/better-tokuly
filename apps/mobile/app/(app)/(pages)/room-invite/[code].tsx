import { useLocalSearchParams } from "expo-router";
import { RoomInviteScreen } from "#/features/invites/room-screen";

export default function Route() {
  const { code } = useLocalSearchParams<{ code: string }>();
  return <RoomInviteScreen key={code} code={code} />;
}
