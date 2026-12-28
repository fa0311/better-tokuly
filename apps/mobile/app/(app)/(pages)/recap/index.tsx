import { useLocalSearchParams } from "expo-router";
import { RecapScreen } from "#/features/lookback/recap-screen";

export default function Recap() {
  return <RecapScreen {...useLocalSearchParams<{ p?: string; chapter?: string }>()} />;
}
