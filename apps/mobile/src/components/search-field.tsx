import { Search, X } from "lucide-react-native";
import { type Ref, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  type HostInstance,
  Pressable,
  type TextInputInstance,
  type TextInputProps,
  View,
} from "react-native";
import { TextInput, useEmptiedWithSheet } from "#/components/sheet-text";
import { useStandsOnTop } from "#/components/stands-on-top";
import { useTheme } from "#/lib/theme";

/**
 * A search over what the screen lists (the web's `SearchField`): one height, the glass at its
 * start, and the button that clears it at its end while something is typed. `placeholder` says what
 * is searched, and names the field unless `label` does. A search is no draft: a sheet closes over it
 * unasked, and opens again with an empty one.
 */
export function SearchField({
  value,
  onChange,
  placeholder,
  label = placeholder,
  testID,
  onSubmit,
  maxLength = 100,
  autoFocus,
  outlivesSheet,
  ref,
}: {
  value: string;
  onChange(value: string): void;
  placeholder: string;
  label?: string;
  testID: string;
  /** The keyboard's search key. */
  onSubmit?(): void;
  maxLength?: TextInputProps["maxLength"];
  /** Only where the person came to type. */
  autoFocus?: boolean;
  /** What is typed is still there when the sheet it is in is opened again. */
  outlivesSheet?: boolean;
  ref?: Ref<TextInputInstance>;
}) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const box = useRef<HostInstance>(null);
  useEmptiedWithSheet(value, onChange, outlivesSheet);
  const onLayout = useStandsOnTop(box);
  return (
    <View
      ref={box}
      onLayout={onLayout}
      className="h-12 flex-row items-center gap-2 rounded-full border-2 border-line bg-surface pl-4"
    >
      <Search size={20} color={colors["ink-faint"]} />
      <TextInput
        ref={ref}
        passing
        testID={testID}
        value={value}
        onChangeText={onChange}
        onSubmitEditing={onSubmit}
        placeholder={placeholder}
        placeholderTextColor={colors["ink-faint"]}
        accessibilityLabel={label}
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus={autoFocus}
        maxLength={maxLength}
        returnKeyType="search"
        className="h-full min-w-0 flex-1 py-0 text-base text-ink"
      />
      {/* Its room is there from the start: the words do not shift as the first is typed. */}
      <View className="size-11">
        {value !== "" && (
          <Pressable
            testID={`${testID}-clear`}
            accessibilityRole="button"
            accessibilityLabel={t("actions.clearText")}
            onPress={() => onChange("")}
            className="size-11 items-center justify-center"
          >
            <X size={18} color={colors["ink-soft"]} />
          </Pressable>
        )}
      </View>
    </View>
  );
}
