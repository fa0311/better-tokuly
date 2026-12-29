import { type Href, router } from "expo-router";
import { isValidElement, type ReactNode } from "react";
import { Pressable, Text, View } from "react-native";

/** Labels with their values, one under the other. */
export function Facts({ children, testID }: { children: ReactNode; testID?: string }) {
  return (
    <View testID={testID} className="overflow-hidden">
      <View className="-mb-px">{children}</View>
    </View>
  );
}

/** A label and its value, a line of `Facts`. `stack`: the value under it, for one that is long. */
export function Fact({
  label,
  icon,
  children,
  stack,
  selectable,
  testID,
}: {
  label: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
  stack?: boolean;
  /** The value can be copied (an ID, an address). */
  selectable?: boolean;
  testID?: string;
}) {
  return (
    <View
      accessible={!selectable && typeof children === "string"}
      className={`border-b border-line py-2 ${stack ? "gap-0.5" : "flex-row items-baseline justify-between gap-4"}`}
    >
      <View className="max-w-[60%] flex-row items-center gap-2">
        {icon}
        <Text className="shrink text-sm font-bold text-ink-soft">{label}</Text>
      </View>
      {typeof children === "string" || typeof children === "number" ? (
        <Text
          testID={testID}
          selectable={selectable}
          className={`font-bold text-ink ${stack ? "" : "min-w-0 flex-1 text-right"}`}
        >
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

/** Numbers side by side, as many in a line as there is room for. */
export function StatTiles({ children }: { children: ReactNode }) {
  return <View className="flex-row flex-wrap gap-2">{children}</View>;
}

/** A number with what it counts under it, one of `StatTiles`; `detail` puts it in context. */
export function StatTile({
  label,
  value,
  detail,
  link,
  testID,
}: {
  label: string;
  /** A number, or a mark in its place. */
  value: ReactNode;
  detail?: string;
  /** The screen with what it counts. */
  link?: Href;
  testID?: string;
}) {
  return (
    <Pressable
      accessible
      accessibilityRole={link === undefined ? undefined : "link"}
      disabled={link === undefined}
      onPress={() => link !== undefined && router.push(link)}
      className="min-w-[104px] flex-1 rounded-2xl border-2 border-line bg-surface px-3 py-2.5 active:bg-surface-2"
    >
      {isValidElement(value) ? (
        value
      ) : (
        <Text
          testID={testID}
          numberOfLines={1}
          adjustsFontSizeToFit
          className="text-xl font-black text-ink"
        >
          {value}
        </Text>
      )}
      <Text className="text-xs font-bold text-ink-soft">{label}</Text>
      {detail && <Text className="text-xs font-bold text-ink-faint">{detail}</Text>}
    </Pressable>
  );
}
