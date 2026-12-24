import { useLocalSearchParams } from "expo-router";
import { EditChannelScreen } from "#/features/video/studio/channel-form";

export default function EditChannel() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EditChannelScreen key={id} channelId={id} />;
}
