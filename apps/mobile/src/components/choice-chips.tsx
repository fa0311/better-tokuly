import { Pressable, Text, View } from "react-native";

/**
 * One choice among a few, as chips that wrap; the chosen one is inked (the web's `ChoiceChips`).
 * For a sort, a filter of one list or a value in a form; a switch between views is `Tabs`. A
 * chip's test ID is `<testID>-<value>`; a count that waits behind a choice is its `badge`.
 */
export function ChoiceChips<T extends string | number>({
  options,
  value,
  onChange,
  label,
  testID,
}: {
  options: readonly { value: T; label: string; badge?: number }[];
  value: T;
  onChange(value: NoInfer<T>): void;
  /** What is being chosen, for assistive technology. */
  label: string;
  testID?: string;
}) {
  return (
    <View
      testID={testID}
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      className="flex-row flex-wrap gap-2"
    >
      {options.map((option) => {
        const active = option.value === value;
        const badge = option.badge ? option.badge : 0;
        return (
          <Pressable
            key={String(option.value)}
            testID={testID && `${testID}-${option.value}`}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            accessibilityLabel={badge ? `${option.label} ${badge}` : option.label}
            onPress={() => {
              if (!active) onChange(option.value);
            }}
            className={`h-11 flex-row items-center gap-1.5 rounded-full border-2 px-4 ${
              active ? "border-ink bg-brand" : "border-line bg-surface active:bg-surface-2"
            }`}
          >
            <Text className={`text-sm font-bold ${active ? "text-on-brand" : "text-ink-soft"}`}>
              {option.label}
            </Text>
            {badge > 0 && (
              <View className="rounded-full bg-pink px-1.5">
                <Text className="text-[11px] font-black text-white">{badge}</Text>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}
