import type { ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";

/** The words of a small button, which stay its name and keep their room; while `trying` the spinner is over them. */
export function TryingOver({
  trying,
  color,
  children,
}: {
  trying: boolean;
  color: string;
  children: ReactNode;
}) {
  return (
    <View>
      <View style={{ opacity: trying ? 0 : 1 }}>{children}</View>
      {trying && (
        <ActivityIndicator
          size="small"
          color={color}
          style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
        />
      )}
    </View>
  );
}
