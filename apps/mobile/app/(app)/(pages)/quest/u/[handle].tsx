import { useLocalSearchParams } from "expo-router";
import { PersonScreen } from "#/features/quest/person-screen";

export default function Person() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  return <PersonScreen key={handle} handle={handle} />;
}
