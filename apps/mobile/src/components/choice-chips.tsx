import { type ReactNode, useEffect, useRef } from "react";
import {
  type HostInstance,
  Pressable,
  type PressableProps,
  type ScrollViewInstance,
  Text,
  View,
} from "react-native";
import { CORNER_ROOM, CornerCount, CornerDot } from "#/components/corner-count";
import { ScrollView } from "#/components/scroll-view";
import { useStandsOnTop } from "#/components/stands-on-top";
import { SteadyText } from "#/components/steady-text";

/**
 * One chip: outlined, in the brand's colour while it is on. By itself it is a filter pressed on
 * and off beside others that may be on together; one choice among a few is `ChoiceChips`.
 */
export function FilterChip({
  active,
  label,
  others,
  leading,
  mark,
  badge = 0,
  dot,
  ...props
}: Omit<PressableProps, "children" | "className" | "style"> & {
  active: boolean;
  label: string;
  /** What it may say next (`SteadyText`): it is as wide as the longest from the start. */
  others?: readonly string[];
  /** A face or an icon before the words. */
  leading?: ReactNode;
  /** An icon after the words, and what it says to a screen reader. */
  mark?: { icon: ReactNode; says: string };
  /** A count of what waits behind the choice, on the chip's corner: it takes no room. */
  badge?: number;
  /** Something new is behind the choice: a dot on the chip's corner, and what it says to a screen reader. */
  dot?: string;
}) {
  const words = {
    numberOfLines: 1,
    className: `shrink text-sm font-bold ${active ? "text-on-brand" : "text-ink-soft"}`,
  };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={[label, mark?.says, badge || undefined, dot].filter(Boolean).join(" ")}
      {...props}
      className={`h-11 shrink-0 flex-row items-center gap-1.5 rounded-full border-2 px-4 ${
        active ? "border-ink bg-brand" : "border-line bg-surface active:bg-surface-2"
      }`}
    >
      {leading}
      {others ? (
        <SteadyText single others={others} {...words}>
          {label}
        </SteadyText>
      ) : (
        <Text {...words}>{label}</Text>
      )}
      {mark?.icon}
      {dot !== undefined && <CornerDot />}
      {badge > 0 && <CornerCount count={badge} />}
    </Pressable>
  );
}

/**
 * One choice among a few, as chips; the chosen one has the brand's colour (the web's `ChoiceChips`).
 * For a sort, a filter of one list or a value in a form; a switch between views is `Tabs`. The
 * chips stay in one row that scrolls sideways where they do not fit, out to the edges of a page
 * whose padding is 16, the chosen one in view: a list begins at the same height in every language.
 * A form shows all there is to choose with `wrap`, and so does a row that has something beside them.
 * A chip's test ID is `<testID>-<value>`.
 */
export function ChoiceChips<T extends string | number>({
  options,
  value,
  onChange,
  label,
  testID,
  wrap = false,
}: {
  options: readonly { value: T; label: string; leading?: ReactNode; badge?: number }[];
  value: T | undefined;
  onChange(value: NoInfer<T>): void;
  /** What is being chosen, for assistive technology. */
  label: string;
  testID?: string;
  /** All of them in view, on more rows where one is too narrow: a value in a form. */
  wrap?: boolean;
}) {
  const box = useRef<HostInstance>(null);
  const row = useRef<ScrollViewInstance>(null);
  const onLayout = useStandsOnTop(wrap ? box : row);
  const places = useRef(new Map<T, number>());
  useEffect(() => {
    const at = value === undefined ? undefined : places.current.get(value);
    if (at !== undefined) row.current?.scrollTo({ x: Math.max(0, at - 48) });
  }, [value]);
  const chips = options.map((option) => (
    <View
      key={String(option.value)}
      onLayout={({ nativeEvent }) => {
        const first = !places.current.has(option.value);
        places.current.set(option.value, nativeEvent.layout.x);
        if (!wrap && first && option.value === value) {
          row.current?.scrollTo({ x: Math.max(0, nativeEvent.layout.x - 48), animated: false });
        }
      }}
    >
      <FilterChip
        testID={testID && `${testID}-${option.value}`}
        accessibilityRole="radio"
        accessibilityState={{ checked: option.value === value }}
        active={option.value === value}
        label={option.label}
        leading={option.leading}
        badge={option.badge}
        onPress={() => {
          if (option.value !== value) onChange(option.value);
        }}
      />
    </View>
  ));
  if (!wrap) {
    return (
      <ScrollView
        ref={row}
        horizontal
        showsHorizontalScrollIndicator={false}
        onLayout={onLayout}
        testID={testID}
        accessibilityRole="radiogroup"
        accessibilityLabel={label}
        className={`-mx-4 grow-0 ${CORNER_ROOM.rail}`}
        contentContainerClassName={`gap-2 px-4 ${CORNER_ROOM.content}`}
      >
        {chips}
      </ScrollView>
    );
  }
  return (
    <View
      ref={box}
      onLayout={onLayout}
      testID={testID}
      accessibilityRole="radiogroup"
      accessibilityLabel={label}
      className="flex-row flex-wrap gap-2"
    >
      {chips}
    </View>
  );
}
