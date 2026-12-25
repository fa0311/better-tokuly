import { useLocalSearchParams } from "expo-router";
import { SafetyScanScreen } from "#/features/chat/secret/safety-scan-screen";

export default function Route() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SafetyScanScreen key={id} conversationId={id} />;
}
