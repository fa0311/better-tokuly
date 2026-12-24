import { useLocalSearchParams } from "expo-router";
import { XpScreen } from "#/features/quest/xp-screen";

export default function Xp() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  return <XpScreen key={tab} tab={tab === "history" ? "history" : "rules"} />;
}
