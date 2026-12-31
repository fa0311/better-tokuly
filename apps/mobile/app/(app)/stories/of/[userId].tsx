import { useLocalSearchParams } from "expo-router";
import { StoryViewerScreen } from "#/features/stories/viewer-screen";

export default function Stories() {
  const { userId, row } = useLocalSearchParams<{ userId: string; row?: string }>();
  return <StoryViewerScreen key={userId} userId={userId} row={row} />;
}
