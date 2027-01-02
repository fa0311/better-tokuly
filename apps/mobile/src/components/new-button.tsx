import { Stack } from "expo-router";
import { Plus } from "lucide-react-native";
import type { ReactNode } from "react";
import { HeaderControls } from "#/components/header-controls";
import { useTheme } from "#/lib/theme";

/**
 * The button that makes a new one of what the screen lists. It is in the screen's header on every
 * screen with one, and looks the same there; the web has the same component. A screen whose tabs
 * list different things draws the open tab's. Where its words would leave the title too little room
 * (`header-room.ts`), its icon stands alone and a screen reader says the words.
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
          <HeaderControls before={beside}>
            {shown && {
              words: children,
              icon: <Plus size={16} color={colors["on-brand"]} />,
              testID,
              disabled,
              onPress,
            }}
          </HeaderControls>
        ),
      }}
    />
  );
}
