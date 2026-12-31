import type { ReactNode } from "react";
import { View } from "react-native";
import { FlatList } from "#/components/scroll-view";
import { Heading } from "./block";

/** A block of a screen whose things stand side by side and scroll sideways; nothing when there are none. */
export function Shelf<Item>({
  title,
  items,
  keyOf,
  action,
  children,
  testID,
}: {
  title: string;
  items: readonly Item[];
  keyOf(item: Item): string;
  /** Beside the title: the way to all of them (`SeeAll`). */
  action?: ReactNode;
  children(item: Item, index: number): ReactNode;
  testID?: string;
}) {
  if (items.length === 0) return null;
  return (
    <View testID={testID} className="gap-2">
      <View className="px-4">
        <Heading action={action}>{title}</Heading>
      </View>
      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName="gap-3 px-4 py-1"
        data={items}
        keyExtractor={keyOf}
        renderItem={({ item, index }) => <>{children(item, index)}</>}
      />
    </View>
  );
}
