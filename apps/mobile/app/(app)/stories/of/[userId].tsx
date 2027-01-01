import { useLocalSearchParams } from "expo-router";
import { StoryViewerScreen } from "#/features/stories/viewer-screen";

export default function Stories() {
  const { userId, row, alone } = useLocalSearchParams<{
    userId: string;
    row?: string;
    alone?: string;
  }>();
  return <StoryViewerScreen key={userId} userId={userId} row={row} alone={Boolean(alone)} />;
}
