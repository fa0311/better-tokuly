import { useLocalSearchParams } from "expo-router";
import { ChannelScreen } from "#/features/video/channel-screen";

export default function Channel() {
  const { handle, tab } = useLocalSearchParams<{ handle: string; tab?: string }>();
  return <ChannelScreen key={handle} handle={handle} tab={tab} />;
}
