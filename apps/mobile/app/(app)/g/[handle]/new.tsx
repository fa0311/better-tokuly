import { useLocalSearchParams } from "expo-router";
import { ComposeThreadScreen } from "#/features/community/compose-screen";

export default function NewThread() {
  const { handle, channel, share } = useLocalSearchParams<{
    handle: string;
    channel?: string;
    share?: string;
  }>();
  return <ComposeThreadScreen handle={handle} channel={channel} share={share} />;
}
