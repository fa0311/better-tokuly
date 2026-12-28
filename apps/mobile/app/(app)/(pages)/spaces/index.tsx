import { useLocalSearchParams } from "expo-router";
import { BrowseSpacesScreen } from "#/features/spaces/browse-screen";

export default function Spaces() {
  const { tab, tag } = useLocalSearchParams<{ tab?: string; tag?: string }>();
  return <BrowseSpacesScreen key={`${tab}/${tag}`} tab={tab} tag={tag} />;
}
