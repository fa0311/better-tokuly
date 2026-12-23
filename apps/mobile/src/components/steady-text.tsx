import { Text, type TextProps, View } from "react-native";

/**
 * A text that changes while it is on screen, in the room of the longest one it may become, so that
 * nothing beside or below it moves (`docs/develop/ui.md`). The others are drawn nowhere and said to
 * nobody. `single` is for a short line that is as wide as its words (a pill); otherwise the text
 * wraps in the width it is given.
 */
export function SteadyText({
  children,
  others,
  single = false,
  ...props
}: Omit<TextProps, "children"> & {
  children: string;
  /** Every other text it may carry. */
  others: readonly string[];
  single?: boolean;
}) {
  const hidden = others.filter((text) => text !== children);
  return (
    // Side by side, each over the last: the row is as high as the highest. Stacked without height:
    // the column is as wide as the widest.
    <View className={single ? undefined : "flex-row items-start"}>
      <Text {...props} style={[props.style, single ? null : { width: "100%", flexShrink: 0 }]}>
        {children}
      </Text>
      {hidden.map((text) => (
        <View
          key={text}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          style={
            single
              ? { height: 0, overflow: "hidden" }
              : { width: "100%", flexShrink: 0, marginLeft: "-100%", opacity: 0 }
          }
        >
          <Text {...props} testID={undefined}>
            {text}
          </Text>
        </View>
      ))}
    </View>
  );
}
