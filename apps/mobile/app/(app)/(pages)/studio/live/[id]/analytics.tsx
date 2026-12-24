import { useLocalSearchParams } from "expo-router";
import { StreamAnalyticsScreen } from "#/features/live/studio/analytics-screen";

export default function StreamAnalytics() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <StreamAnalyticsScreen streamId={id ?? ""} />;
}
