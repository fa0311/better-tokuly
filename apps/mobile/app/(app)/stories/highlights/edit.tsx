import { useLocalSearchParams } from "expo-router";
import { HighlightEditorScreen } from "#/features/stories/highlight-editor-screen";

export default function EditHighlight() {
  const { highlightId, storyId } = useLocalSearchParams<{
    highlightId?: string;
    storyId?: string;
  }>();
  return <HighlightEditorScreen highlightId={highlightId} storyId={storyId} />;
}
