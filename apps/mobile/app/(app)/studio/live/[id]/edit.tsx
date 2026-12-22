import { useLocalSearchParams } from "expo-router";
import { EditStreamScreen } from "#/features/live/studio/stream-form";

export default function EditStream() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EditStreamScreen streamId={id ?? ""} />;
}
