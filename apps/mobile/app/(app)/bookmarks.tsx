import { useLocalSearchParams } from "expo-router";
import { BOOKMARK_TABS, BookmarksScreen } from "#/features/engagement/bookmarks-screen";

export default function Bookmarks() {
  const { tab, collection } = useLocalSearchParams<{ tab?: string; collection?: string }>();
  return (
    <BookmarksScreen
      tab={BOOKMARK_TABS.find((key) => key === tab) ?? "saved"}
      collection={collection ?? ""}
    />
  );
}
