import { useLocalSearchParams } from "expo-router";
import { SharedShortScreen } from "#/features/shorts/feed-screen";

export default function SharedShort() {
  const { id, via } = useLocalSearchParams<{ id: string; via?: string }>();
  return <SharedShortScreen key={id} id={id} via={via} />;
}
