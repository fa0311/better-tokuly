import * as Haptics from "expo-haptics";
import { GripVertical } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import SortableLibrary from "react-native-sortables";
import { useTheme } from "#/lib/theme";

/** `items` with the one at `from` moved to `to`. */
export function moved<T>(items: readonly T[], from: number, to: number): T[] {
  const next = [...items];
  const [item] = next.splice(from, 1);
  if (item !== undefined) next.splice(to, 0, item);
  return next;
}

export interface SortableProps<T> {
  items: T[];
  getKey(item: T): string;
  /**
   * The new order, once an item was dropped somewhere else (or moved by an accessibility action),
   * and where the item moved from and to.
   */
  onReorder(items: T[], move: { from: number; to: number }): void;
  /** Renders one item; with `grab="handle"`, put a `SortableGrip` in it. */
  children(item: T, index: number): ReactNode;
  /**
   * How a drag starts. `"press"` (default): a finger rests on the item for a moment, so a tap
   * still taps and a swipe still scrolls. `"handle"`: at once, from the item's `SortableGrip`,
   * for items whose own long press opens a menu.
   */
  grab?: "press" | "handle";
  /** A grid of this many columns; one is a list. */
  columns?: number;
  /** Space between the items, in points. */
  gap?: number;
  disabled?: boolean;
  testID?: string;
}

/**
 * A list or grid whose items are dragged into a new order, as the web's `Sortable` (react-native-
 * sortables): a finger rests on an item for a moment, it lifts with a haptic, follows the finger
 * while the others make room, and the new order is handed over when it is let go. A tap still
 * taps and a swipe still scrolls. For a screen reader every item has the actions "move earlier"
 * and "move later", which move it one place (the web's arrow keys).
 */
export function Sortable<T>({
  items,
  getKey,
  onReorder,
  children,
  grab = "press",
  columns = 1,
  gap = 8,
  disabled,
  testID,
}: SortableProps<T>) {
  const { t } = useTranslation("common");
  return (
    <View testID={testID}>
      <SortableLibrary.Grid
        data={items}
        keyExtractor={getKey}
        columns={columns}
        rowGap={gap}
        columnGap={gap}
        sortEnabled={!disabled}
        customHandle={grab === "handle"}
        dragActivationDelay={grab === "handle" ? 0 : 260}
        activeItemScale={1.04}
        autoScrollEnabled={false}
        // No fade in or out (the library's layout animations, the only ones in the app): an item
        // added while the screen is covered, as a picture comes back from the editor's modal over
        // the story composer, could stay at the fade's start, laid out but invisible (#1677).
        itemEntering={null}
        itemExiting={null}
        onDragStart={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
        }}
        onDragEnd={({ data, fromIndex, toIndex }) => {
          if (fromIndex !== toIndex) onReorder(data, { from: fromIndex, to: toIndex });
        }}
        renderItem={({ item, index }) => (
          <View
            testID={testID ? `${testID}-${getKey(item)}` : undefined}
            accessibilityHint={disabled ? undefined : t("reorder.holdHint")}
            accessibilityActions={
              disabled
                ? []
                : [
                    ...(index > 0 ? [{ name: "earlier", label: t("reorder.moveEarlier") }] : []),
                    ...(index < items.length - 1
                      ? [{ name: "later", label: t("reorder.moveLater") }]
                      : []),
                  ]
            }
            onAccessibilityAction={(event) => {
              const step = event.nativeEvent.actionName === "earlier" ? -1 : 1;
              const to = index + step;
              if (to < 0 || to >= items.length) return;
              onReorder(moved(items, index, to), { from: index, to });
            }}
          >
            {children(item, index)}
          </View>
        )}
      />
    </View>
  );
}

/** What a finger holds to move an item of a `Sortable` with `grab="handle"`. */
export function SortableGrip({ label }: { label: string }) {
  const { colors } = useTheme();
  return (
    <SortableLibrary.Handle>
      <View
        accessibilityLabel={label}
        className="w-8 items-center justify-center self-stretch"
        hitSlop={8}
      >
        <GripVertical size={20} color={colors["ink-faint"]} />
      </View>
    </SortableLibrary.Handle>
  );
}
