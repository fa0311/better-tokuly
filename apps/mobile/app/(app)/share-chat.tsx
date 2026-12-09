import { useLocalSearchParams } from "expo-router";
import { ShareToChatScreen } from "#/features/chat/share-screen";

export default function ShareChat() {
  const { url, title } = useLocalSearchParams<{ url: string; title?: string }>();
  return <ShareToChatScreen url={url} title={title} />;
}
