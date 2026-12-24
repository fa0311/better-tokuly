import { useLocalSearchParams } from "expo-router";
import { RecapScreen } from "#/features/notes/recap/recap-screen";

export default function Recap() {
  const { p } = useLocalSearchParams<{ p?: string }>();
  return <RecapScreen p={p} />;
}
