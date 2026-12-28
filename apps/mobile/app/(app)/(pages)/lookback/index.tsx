import { lookbackHref, parseLookback } from "@tokuly/core/lookback";
import { useLocalSearchParams } from "expo-router";
import { LookbackScreen } from "#/features/lookback/month-screen";

export default function Lookback() {
  const search = parseLookback(useLocalSearchParams());
  return <LookbackScreen key={lookbackHref(search)} {...search} />;
}
