import { readSavedKind } from "@tokuly/core/engagement";
import { useLocalSearchParams } from "expo-router";
import { BOOKMARK_TABS, BookmarksScreen } from "#/features/engagement/bookmarks-screen";

export default function Bookmarks() {
  const { tab, collection, kind } = useLocalSearchParams<{
    tab?: string;
    collection?: string;
    kind?: string;
  }>();
  return (
    <BookmarksScreen
      tab={BOOKMARK_TABS.find((key) => key === tab) ?? "saved"}
      collection={collection ?? ""}
      kind={readSavedKind(kind)}
    />
  );
}
