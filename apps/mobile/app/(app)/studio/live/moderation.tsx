import { useLocalSearchParams } from "expo-router";
import { ModerationScreen } from "#/features/live/studio/moderation-screen";

export default function Moderation() {
  const { channel } = useLocalSearchParams<{ channel?: string }>();
  return <ModerationScreen asked={channel} />;
}
