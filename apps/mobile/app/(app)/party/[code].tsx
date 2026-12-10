import { useLocalSearchParams } from "expo-router";
import { PartyScreen } from "#/features/video/party/party-screen";

export default function Party() {
  const { code } = useLocalSearchParams<{ code: string }>();
  return <PartyScreen key={code} code={code} />;
}
