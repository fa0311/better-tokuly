import { validateBrowseSearch } from "@tokuly/core/stamps";
import { useLocalSearchParams } from "expo-router";
import { StoreScreen } from "#/features/stamps/store-screen";

export default function StampStore() {
  return <StoreScreen search={validateBrowseSearch(useLocalSearchParams())} />;
}
