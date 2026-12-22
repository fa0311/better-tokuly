import { useLocalSearchParams } from "expo-router";
import { CreatorScreen } from "#/features/stamps/creator-screen";

export default function StampCreator() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <CreatorScreen userId={id ?? ""} />;
}
