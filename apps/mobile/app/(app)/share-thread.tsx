import { useLocalSearchParams } from "expo-router";
import { ShareToThreadScreen } from "#/features/community/share-screen";

export default function ShareThread() {
  const { url } = useLocalSearchParams<{ url: string }>();
  return <ShareToThreadScreen url={url} />;
}
