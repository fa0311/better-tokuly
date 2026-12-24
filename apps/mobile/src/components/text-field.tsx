import { type ComponentProps, type ReactNode, useState } from "react";
import { Text, type TextInputProps, View } from "react-native";
import { type SheetTextProps, TextInput } from "#/components/sheet-text";
import { useTheme } from "#/lib/theme";

export interface TextFieldProps extends TextInputProps, SheetTextProps {
  ref?: ComponentProps<typeof TextInput>["ref"];
  label: string;
  labelTestID?: string;
  hint?: string;
  /** Shown under the field instead of the hint, in the danger colour. */
  error?: string;
  /** Keeps room for two lines under the field: a text that comes, goes or grows there moves nothing. */
  twoLines?: boolean;
}

/**
 * A control under its label, with a hint or an error under it, as the web's field shell: for
 * what is not a text input (chips, a picker's button, a row of choices). `TextField` is one.
 */
export function Field({
  label,
  labelTestID,
  hint,
  error,
  twoLines,
  children,
  testID,
}: {
  label: string;
  labelTestID?: string;
  hint?: string;
  /** Shown instead of the hint, in the danger colour. */
  error?: string;
  /** Keeps room for two lines of either. */
  twoLines?: boolean;
  children: ReactNode;
  testID?: string;
}) {
  return (
    <View testID={testID} className="gap-1.5">
      <Text testID={labelTestID} className="px-1 text-sm font-bold text-ink-soft">
        {label}
      </Text>
      {children}
      {(error || hint) && (
        <Text
          accessibilityLiveRegion={twoLines ? "polite" : undefined}
          className={`px-1 text-xs font-bold ${twoLines ? "min-h-8" : ""} ${error ? "text-danger" : "text-ink-soft"}`}
        >
          {error || hint}
        </Text>
      )}
    </View>
  );
}

/**
 * A labelled text input; the label is also what screen readers announce. A
 * `multiline` one grows with its text from three lines.
 *
 * The box is never shorter than its text: on Android a field that can scroll
 * its own text keeps a drag that starts on it, so the page would not scroll
 * (`ReactEditText.onTouchEvent`). Hence the vertical padding is set (not the
 * platform's) and the height is a minimum.
 */
export function TextField({
  label,
  labelTestID,
  hint,
  error,
  twoLines,
  onFocus,
  onBlur,
  ...input
}: TextFieldProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const border = error ? "border-danger" : focused ? "border-brand" : "border-line";
  const box = input.multiline ? "min-h-28 py-3" : "min-h-12 py-0";
  return (
    <Field label={label} labelTestID={labelTestID} hint={hint} error={error} twoLines={twoLines}>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors["ink-faint"]}
        textAlignVertical={input.multiline ? "top" : "center"}
        className={`${box} rounded-control border-2 bg-surface px-4 text-base text-ink ${border}`}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        {...input}
      />
    </Field>
  );
}
