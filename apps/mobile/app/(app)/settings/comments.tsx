import { useLocalSearchParams } from "expo-router";
import { CommentsScreen, MODERATION_TABS } from "#/features/comments/moderation-screen";

export default function Comments() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const shown = MODERATION_TABS.find((key) => key === tab) ?? "queue";
  // A link to another tab while the screen is open turns to it.
  return <CommentsScreen key={shown} tab={shown} />;
}
