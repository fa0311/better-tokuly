import { useLocalSearchParams } from "expo-router";
import { ACTIVITY_TABS, ActivityScreen } from "#/features/notes/activity/activity-screen";

export default function Activity() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  return <ActivityScreen tab={ACTIVITY_TABS.find((key) => key === tab) ?? "friends"} />;
}
