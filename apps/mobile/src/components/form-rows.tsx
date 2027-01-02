import { Check, ChevronDown } from "lucide-react-native";
import { type Ref, useImperativeHandle, useRef, useState } from "react";
import { type HostInstance, Keyboard, Pressable, Text, View } from "react-native";
import { useRowGround } from "#/components/row";
import { ScrollView } from "#/components/scroll-view";
import { ShortText } from "#/components/short-text";
import { Switch } from "#/components/switch";
import { useTheme } from "#/lib/theme";
import type { Part } from "./reveal";
import { Sheet } from "./sheet";
import { useStandsOnTop } from "./stands-on-top";
import { SteadyText } from "./steady-text";

/** A setting that is on or off, as a row of a `Section`: it saves the moment it moves. */
export function SwitchRow({
  label,
  hint,
  value,
  disabled,
  onChange,
  testID,
}: {
  label: string;
  hint?: string;
  value: boolean;
  disabled?: boolean;
  onChange(value: boolean): void;
  testID?: string;
}) {
  return (
    // Drawn by hand: the one line with a switch.
    <View className="min-h-14 flex-row items-center gap-3 border-b border-line px-4 py-3">
      <View className="flex-1">
        <ShortText className="text-base font-bold text-ink">{label}</ShortText>
        {hint && <Text className="text-xs text-ink-soft">{hint}</Text>}
      </View>
      {/* Only the switch fades, as on the web: the words say why it cannot be turned. */}
      <View className={disabled ? "opacity-50" : ""}>
        <Switch
          testID={testID}
          accessibilityLabel={label}
          value={value}
          disabled={disabled}
          onValueChange={onChange}
        />
      </View>
    </View>
  );
}

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  /** What this choice means, in the sheet. */
  hint?: string;
}

/**
 * One choice among a few, as a row of a `Section`: the current one is written
 * under the label, with the hint under it (as on the web), and a tap opens the
 * choices (with what each means) from the bottom.
 */
export function SelectField<T extends string>(given: {
  label: string;
  hint?: string;
  /** Every other hint it may carry, where the choice changes it: the row keeps its height. */
  otherHints?: readonly string[];
  /**
   * What is wrong with the choice (what was chosen is gone), in its place. A select given it,
   * `undefined` while nothing is wrong, has room for two lines there from the start.
   */
  error?: string;
  value: T;
  options: readonly SelectOption<T>[];
  onChange(value: T): void;
  testID?: string;
  /** The row, for a form that brings it into view. */
  frame?: Ref<Part>;
}) {
  const { label, hint, otherHints = [], error, value, options, onChange, testID, frame } = given;
  const { colors } = useTheme();
  const { line } = useRowGround();
  const [open, setOpen] = useState(false);
  const box = useRef<HostInstance>(null);
  const onLayout = useStandsOnTop(box, { as: "field" });
  useImperativeHandle(frame, () => box.current as HostInstance);
  const current = options.find((choice) => choice.value === value);
  return (
    <>
      {/* Drawn by hand: the one line with a choice behind it. */}
      <Pressable
        ref={box}
        onLayout={onLayout}
        testID={testID}
        accessibilityRole="button"
        accessibilityHint={error ?? current?.label}
        onPress={() => {
          // A field left in focus would take the focus back as the sheet closes, and the page with it.
          Keyboard.dismiss();
          setOpen(true);
        }}
        className={`min-h-14 flex-row items-center gap-3 px-4 py-3 active:bg-surface-2 ${line}`}
      >
        <View className="flex-1">
          <ShortText className="text-base font-bold text-ink">{label}</ShortText>
          <SteadyText
            others={"error" in given ? ["\n"] : []}
            accessibilityRole={error ? "alert" : undefined}
            className={`pt-1 text-sm font-black ${error ? "text-danger" : "text-brand"}`}
          >
            {/* A blank, not nothing: Android draws an empty line a pixel lower than one with words. */}
            {error ?? current?.label ?? "\u00a0"}
          </SteadyText>
          {hint && (
            <SteadyText others={otherHints} className="pt-1 text-xs text-ink-soft">
              {hint}
            </SteadyText>
          )}
        </View>
        <ChevronDown size={18} color={colors["ink-faint"]} />
      </Pressable>
      <Sheet visible={open} onClose={() => setOpen(false)}>
        <ShortText className="px-4 pb-2 text-center font-black text-ink-soft">{label}</ShortText>
        <ScrollView>
          {options.map((choice) => {
            const selected = choice.value === value;
            return (
              // Drawn by hand: a choice of the field.
              <Pressable
                key={choice.value}
                testID={testID && `${testID}-${choice.value}`}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                onPress={() => {
                  setOpen(false);
                  if (!selected) onChange(choice.value);
                }}
                className={`flex-row items-center gap-3 rounded-2xl px-4 py-3 ${selected ? "bg-brand-soft" : "active:bg-surface-2"}`}
              >
                <View className="flex-1">
                  <ShortText className="text-base font-black text-ink">{choice.label}</ShortText>
                  {choice.hint && <Text className="text-xs text-ink-soft">{choice.hint}</Text>}
                </View>
                {selected && <Check size={20} color={colors["word-brand"]} />}
              </Pressable>
            );
          })}
        </ScrollView>
      </Sheet>
    </>
  );
}
