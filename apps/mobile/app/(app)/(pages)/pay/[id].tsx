import { useLocalSearchParams } from "expo-router";
import { PayScreen } from "#/features/miniapps/pay-screen";

export default function Pay() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <PayScreen key={id} id={id ?? ""} />;
}
