import { useLocalSearchParams } from "expo-router";
import { type HereParams, hereOf } from "#/features/here/here-href";
import { HereScreen } from "#/features/here/screen";

export default function Here() {
  return (
    <HereScreen context={hereOf(useLocalSearchParams<HereParams & Record<string, string>>())} />
  );
}
