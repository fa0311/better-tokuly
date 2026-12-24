import { useLocalSearchParams } from "expo-router";
import { StoreScreen } from "#/features/miniapps/store-screen";

/** `/miniapps[?q=<search>]`: the mini apps the person uses, and all there are. */
export default function MiniApps() {
  return <StoreScreen query={useLocalSearchParams<{ q?: string }>().q} />;
}
