import { useLocalSearchParams } from "expo-router";
import { BrowseSpacesScreen } from "#/features/spaces/browse-screen";

export default function Spaces() {
  const { tab, tag, kind } = useLocalSearchParams<{
    tab?: string;
    tag?: string;
    kind?: string;
  }>();
  return <BrowseSpacesScreen key={`${tab}/${tag}/${kind}`} tab={tab} tag={tag} kind={kind} />;
}
