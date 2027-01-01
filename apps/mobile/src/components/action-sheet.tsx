import { Check } from "lucide-react-native";
import type { ReactNode } from "react";
import { useRef } from "react";
import { Pressable, Text } from "react-native";
import { ScrollView } from "#/components/scroll-view";
import { ShortText } from "#/components/short-text";

import { useTheme } from "#/lib/theme";
import { Sheet, type SheetRef } from "./sheet";

export interface SheetAction {
  key: string;
  label: string;
  onPress(): void;
  destructive?: boolean;
  /** An icon before the label, as in the web's `Menu`. */
  icon?: ReactNode;
  disabled?: boolean;
  /** The choice in force now among several, or a switch that is on. */
  checked?: boolean;
  /** Why it is refused right now: it is dimmed and can still be pressed, to be told (`onPress`). */
  refused?: string;
}

/**
 * A list of choices in a [`Sheet`] (Android's alerts hold three buttons at
 * most). A choice closes it; `children` go above the choices (a row of
 * reactions).
 */
export function ActionSheet({
  visible,
  title,
  description,
  descriptionLines,
  actions,
  onClose,
  children,
}: {
  visible: boolean;
  title?: string;
  /** A line under the title: what the choice is about. */
  description?: ReactNode;
  /** Its lines at most, where it is somebody's words and not an explanation. */
  descriptionLines?: number;
  actions: SheetAction[];
  onClose(): void;
  children?: ReactNode;
}) {
  const { colors } = useTheme();
  const sheet = useRef<SheetRef>(null);
  const pendingAction = useRef<(() => void) | null>(null);

  return (
    <Sheet
      ref={sheet}
      visible={visible}
      onClose={() => {
        // Keep the parent mounted until the dismissal callback can run the
        // selected action after the native transition finishes.
        if (pendingAction.current === null) onClose();
      }}
      onDismiss={() => {
        const action = pendingAction.current;
        if (action === null) return;

        pendingAction.current = null;
        onClose();
        action();
      }}
      testID="action-sheet"
    >
      {title && (
        <ShortText numberOfLines={2} className="px-4 pb-2 text-center font-black text-ink-soft">
          {title}
        </ShortText>
      )}
      {description && (
        <Text
          numberOfLines={descriptionLines}
          className="px-4 pb-2 text-center text-sm leading-5 text-ink-soft"
        >
          {description}
        </Text>
      )}
      {children}
      {/* More than the sheet has room for scrolls; the title and what is over the actions stay. */}
      <ScrollView className="shrink grow-0">
        {actions.map((action) => (
          <Pressable
            key={action.key}
            testID={`sheet-${action.key}`}
            accessibilityRole="button"
            accessibilityState={
              action.disabled || action.checked
                ? { disabled: action.disabled, selected: action.checked }
                : undefined
            }
            accessibilityHint={action.refused}
            disabled={action.disabled}
            onPress={() => {
              if (pendingAction.current !== null) return;

              pendingAction.current = action.onPress;
              sheet.current?.close();
            }}
            className={`min-h-12 flex-row items-center gap-3 rounded-2xl px-4 py-3 active:bg-surface-2 ${action.disabled ? "opacity-40" : action.refused ? "opacity-55" : ""}`}
          >
            {action.icon}
            <ShortText
              className={`shrink grow text-base font-black ${action.destructive ? "text-danger" : "text-ink"}`}
            >
              {action.label}
            </ShortText>
            {action.checked && <Check size={20} color={colors["word-brand"]} />}
          </Pressable>
        ))}
      </ScrollView>
    </Sheet>
  );
}
