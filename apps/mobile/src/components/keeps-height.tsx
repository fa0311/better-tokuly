import { type ReactNode, useState } from "react";
import { View } from "react-native";

/**
 * Around a part of a screen that gets shorter when something in it is pressed, as the web's
 * (`#/components/ui/keeps-height` there): it keeps the height it had while it was `tall`, until the screen is left, so
 * that neither the end of the screen nor what stands under it moves up under the finger.
 */
export function KeepsHeight({
  tall,
  testID,
  children,
}: {
  tall: boolean;
  testID?: string;
  children: ReactNode;
}) {
  const [height, setHeight] = useState<number>();
  return (
    <View
      testID={testID}
      collapsable={false}
      onLayout={tall ? ({ nativeEvent }) => setHeight(nativeEvent.layout.height) : undefined}
      style={tall ? undefined : { minHeight: height }}
    >
      {children}
    </View>
  );
}
