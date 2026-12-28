import { useLocalSearchParams } from "expo-router";
import { ChannelSettingsScreen } from "#/features/notes/channel-settings";

export default function ChannelSettings() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ChannelSettingsScreen key={id} channelId={id} />;
}
