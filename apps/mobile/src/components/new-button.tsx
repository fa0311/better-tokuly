import { Stack } from "expo-router";
import { Plus } from "lucide-react-native";
import type { ReactNode } from "react";
import { View } from "react-native";
import { Button } from "#/components/button";
import { useTheme } from "#/lib/theme";

/**
 * The button that makes a new one of what the screen lists. It is in the screen's header on every
 * screen with one, and looks the same there; the web has the same component. A screen whose tabs
 * list different things draws the open tab's.
 */
export function NewButton({
  children,
  onPress,
  disabled,
  testID,
  beside,
  shown = true,
}: {
  /** What it makes, in words. */
  children: string;
  onPress(): void;
  disabled?: boolean;
  testID?: string;
  /** The header's other controls, before it. */
  beside?: ReactNode;
  /** Not on a tab that lists nothing one makes: the header keeps what a screen set until told. */
  shown?: boolean;
}) {
  const { colors } = useTheme();
  return (
    <Stack.Screen
      options={{
        headerRight: () => (
          // A view of its own, with the button's shadow in it: what the native header holds is cut at its edge.
          <View collapsable={false} className="flex-row items-center gap-1 py-1.5 pr-3 pl-2">
            {beside}
            {shown && (
              <Button
                testID={testID}
                size="sm"
                icon={<Plus size={16} color={colors["on-brand"]} />}
                disabled={disabled}
                onPress={onPress}
              >
                {children}
              </Button>
            )}
          </View>
        ),
      }}
    />
  );
}
