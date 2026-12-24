import { useLocalSearchParams } from "expo-router";
import { VlogCaptureScreen } from "#/features/moments/vlog/capture-screen";

export default function VlogNew() {
  const { group } = useLocalSearchParams<{ group?: string }>();
  return <VlogCaptureScreen group={group} />;
}
