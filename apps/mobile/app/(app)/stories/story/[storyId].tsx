import { useLocalSearchParams } from "expo-router";
import { LinkedStoryViewerScreen } from "#/features/stories/viewer-screen";

export default function LinkedStory() {
  const { storyId } = useLocalSearchParams<{ storyId: string }>();
  return <LinkedStoryViewerScreen key={storyId} storyId={storyId} />;
}
