import { useLocalSearchParams } from "expo-router";
import { ShortAnalyticsScreen } from "#/features/shorts/analytics-screen";

export default function ShortAnalytics() {
  const { short } = useLocalSearchParams<{ short?: string }>();
  return <ShortAnalyticsScreen key={short} shortId={short} />;
}
