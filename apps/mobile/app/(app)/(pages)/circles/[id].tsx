import { useLocalSearchParams } from "expo-router";
import { CircleScreen } from "#/features/friends/circle-screen";

export default function Circle() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CircleScreen key={id} circleId={id} />;
}
