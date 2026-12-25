import { useLocalSearchParams } from "expo-router";
import { StoryComposerScreen } from "#/features/stories/composer-screen";

export default function NewStory() {
  const { thing } = useLocalSearchParams<{ thing?: string }>();
  return <StoryComposerScreen thing={thing} />;
}
