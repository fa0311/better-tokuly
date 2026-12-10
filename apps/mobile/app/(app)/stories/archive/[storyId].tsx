import { useLocalSearchParams } from "expo-router";
import { ArchivedStoryViewerScreen } from "#/features/stories/viewer-screen";

export default function ArchivedStory() {
  const { storyId, date } = useLocalSearchParams<{ storyId: string; date?: string }>();
  return <ArchivedStoryViewerScreen key={storyId} storyId={storyId} date={date ?? ""} />;
}
