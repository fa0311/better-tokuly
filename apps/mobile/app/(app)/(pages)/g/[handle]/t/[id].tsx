import { useLocalSearchParams } from "expo-router";
import { ThreadScreen } from "#/features/community/thread-screen";

export default function Thread() {
  const { handle, id, reply } = useLocalSearchParams<{
    handle: string;
    id: string;
    reply?: string;
  }>();
  return <ThreadScreen key={id} handle={handle} threadId={id} linkedReplyId={reply} />;
}
