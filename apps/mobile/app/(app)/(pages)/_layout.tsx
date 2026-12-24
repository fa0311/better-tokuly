import { View } from "react-native";
import { TabBar } from "#/components/tab-bar";
import { CreateHost } from "#/features/create/create-sheet";
import { PageStack } from "#/features/navigation/page-stack";

/**
 * The tabs and every page opened from them, with the tab bar over all of them: it is drawn once,
 * here, so it stays where it is while the pages move under it.
 */
export const unstable_settings = { anchor: "(tabs)" };

export default function PagesLayout() {
  return (
    <View style={{ flex: 1 }}>
      <PageStack first="(tabs)" covering={false} />
      <TabBar />
      <CreateHost />
    </View>
  );
}
