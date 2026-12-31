import { X } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { TextInput } from "#/components/sheet-text";
import { useTheme } from "#/lib/theme";
import { Field } from "./text-field";

/**
 * Words as chips in a field (tags, search words): the keyboard's done key, a comma, a space or
 * leaving the field adds what was typed, and each chip has its own way out.
 */
export function ChipsField({
  label,
  hint,
  placeholder,
  items,
  max,
  show = (item) => item,
  removeLabel,
  add,
  onRemove,
  testID,
  chipTestID,
}: {
  label: string;
  hint?: string;
  /** Shown while there is no chip yet. */
  placeholder?: string;
  items: readonly string[];
  /** With this many, nothing more can be typed. */
  max: number;
  /** How a chip is written. */
  show?(item: string): string;
  removeLabel(item: string): string;
  /** Adds the words in what was typed or pasted. */
  add(typed: string): void;
  onRemove(item: string): void;
  testID?: string;
  chipTestID?: string;
}) {
  const { colors } = useTheme();
  const [text, setText] = useState("");
  const commit = (typed: string) => {
    setText("");
    if (typed.trim()) add(typed);
  };
  return (
    <Field label={label} hint={hint}>
      <View className="min-h-12 flex-row flex-wrap items-center gap-1.5 rounded-control border-2 border-line bg-surface px-2 py-1.5">
        {items.map((item) => (
          <View
            key={item}
            testID={chipTestID}
            className="h-8 flex-row items-center gap-0.5 rounded-full bg-surface-2 pr-1 pl-3"
          >
            <Text className="text-sm font-bold text-ink">{show(item)}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={removeLabel(item)}
              hitSlop={6}
              onPress={() => onRemove(item)}
              className="size-6 items-center justify-center rounded-full"
            >
              <X size={14} color={colors["ink-soft"]} />
            </Pressable>
          </View>
        ))}
        <TextInput
          passing
          testID={testID}
          accessibilityLabel={label}
          value={text}
          editable={items.length < max}
          maxLength={64}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="done"
          submitBehavior="submit"
          placeholder={items.length === 0 ? placeholder : ""}
          placeholderTextColor={colors["ink-faint"]}
          className="h-8 min-w-24 flex-1 px-2 py-0 text-[15px] text-ink"
          onChangeText={(next) => (/[,、，\s]$/.test(next) ? commit(next) : setText(next))}
          onSubmitEditing={() => commit(text)}
          onBlur={() => commit(text)}
        />
      </View>
    </Field>
  );
}
