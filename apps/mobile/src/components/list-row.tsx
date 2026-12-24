import { View, type ViewProps } from "react-native";

/**
 * The box of a row in a `FlashList` of one column (its `CellRendererComponent`): as wide as the list.
 * The list's own box has the width it measured last, so that rows would keep the old width for a
 * moment when the window is resized.
 */
export const ListRow = ({ style, ...rest }: ViewProps) => (
  <View {...rest} style={[style, { width: "100%", maxWidth: "100%" }]} />
);
