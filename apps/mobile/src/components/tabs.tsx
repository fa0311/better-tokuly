import NativeSegmentedControl, {
  type SegmentedControlProps,
} from "@react-native-segmented-control/segmented-control";
import type { ComponentType } from "react";
import { ScrollView } from "react-native";
import { useTheme } from "#/lib/theme";

export interface TabItem<T extends string> {
  value: T;
  label: string;
  /** A small count after the label: what waits in that view. */
  badge?: number;
}

/**
 * The package's control as a component of its props. Its typings declare it
 * as a class React 19's types do not take, and leave out `testIDS` (a test ID
 * per segment), which iOS and Android both support.
 */
const SegmentedControl = NativeSegmentedControl as unknown as ComponentType<
  SegmentedControlProps & { testIDS?: string[] }
>;

/**
 * Room for one segment's label at the control's 14px: a Japanese character
 * runs about as wide as the font size, a Latin one a little over half of it.
 */
const segmentWidth = (label: string) =>
  Math.max(
    56,
    [...label].reduce((width, character) => width + (character > "\u2e7f" ? 14 : 8.5), 32),
  );

/**
 * The views of one screen (the web's `Tabs`), on the platform's segmented
 * control: UISegmentedControl on iOS, the package's own on Android, with the
 * platform's accessibility. A count that waits in a view is part of its
 * label. Segments are as wide as their labels; when they do not fit, the rail
 * scrolls sideways. A tab's test ID is `<testID>-<value>`.
 */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
  testID,
}: {
  items: TabItem<NoInfer<T>>[];
  value: T;
  onChange(value: NoInfer<T>): void;
  testID: string;
}) {
  const { colors } = useTheme();
  const labels = items.map((item) => (item.badge ? `${item.label} ${item.badge}` : item.label));
  const width = labels.reduce((total, label) => total + segmentWidth(label), 0);
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} className="shrink grow-0">
      <SegmentedControl
        testID={testID}
        testIDS={items.map((item) => `${testID}-${item.value}`)}
        values={labels}
        selectedIndex={Math.max(
          0,
          items.findIndex((item) => item.value === value),
        )}
        onChange={(event) => {
          const chosen = items[event.nativeEvent.selectedSegmentIndex];
          if (chosen && chosen.value !== value) onChange(chosen.value);
        }}
        backgroundColor={colors["surface-3"]}
        tintColor={colors.surface}
        fontStyle={{ color: colors["ink-soft"], fontSize: 14, fontWeight: "800" }}
        activeFontStyle={{ color: colors.ink, fontSize: 14, fontWeight: "900" }}
        style={{ width, height: 36 }}
      />
    </ScrollView>
  );
}
