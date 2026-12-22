import { useLocalSearchParams } from "expo-router";
import { StudioPackScreen } from "#/features/stamps/studio/pack-screen";

export default function StudioPack() {
  const { packId } = useLocalSearchParams<{ packId: string }>();
  return <StudioPackScreen packId={packId ?? ""} />;
}
