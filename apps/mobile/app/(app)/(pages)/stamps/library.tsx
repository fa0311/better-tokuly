import { libraryTab } from "@tokuly/core/stamps/tabs";
import { useLocalSearchParams } from "expo-router";
import { LibraryScreen } from "#/features/stamps/library-screen";

export default function StampLibrary() {
  // `/stamps/library?tab=log` opens a view directly, as on the web.
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  return <LibraryScreen key={tab} initialTab={libraryTab(tab)} />;
}
