import { useLocalSearchParams } from "expo-router";
import { HighlightViewerScreen } from "#/features/stories/viewer-screen";

export default function Highlight() {
  const { highlightId } = useLocalSearchParams<{ highlightId: string }>();
  return <HighlightViewerScreen key={highlightId} highlightId={highlightId} />;
}
