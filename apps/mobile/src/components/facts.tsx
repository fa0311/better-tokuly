import { type Href, router } from "expo-router";
import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { type HostInstance, Pressable, Text, View } from "react-native";
import { FitText } from "#/components/fit-text";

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

/** The least width of a tile, and the space between two. */
const TILE = 104;
const GAP = 8;

/** Numbers side by side, as many in a line as there is room for. */
export function StatTiles({ children }: { children: ReactNode }) {
  const tiles = Children.toArray(children);
  const row = useRef<HostInstance>(null);
  const [width, setWidth] = useState(0);
  // Before the first picture is drawn, so that no tile is seen in another size.
  useLayoutEffect(() => row.current?.measure((_x, _y, measured) => setWidth(measured)), []);
  // Equal columns, as the web's grid: a tile left over in the last line is as wide as those above it.
  const columns = Math.max(1, Math.min(tiles.length, Math.floor((width + GAP) / (TILE + GAP))));
  const tile = width > 0 ? Math.floor((width - GAP * (columns - 1)) / columns) : undefined;
  return (
    <View
      ref={row}
      onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      className="flex-row flex-wrap"
      style={{ gap: GAP }}
    >
      {tiles.map((child, index) => (
        <View
          key={isValidElement(child) ? child.key : index}
          style={tile ? { width: tile } : { minWidth: TILE, flex: 1 }}
        >
          {child}
        </View>
      ))}
    </View>
  );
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
  value: string | number | ReactElement;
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
      className="flex-1 rounded-2xl border-2 border-line bg-surface px-3 py-2.5 active:bg-surface-2"
    >
      {isValidElement(value) ? (
        value
      ) : (
        <FitText
          testID={testID}
          size={20}
          smallest={14}
          lines={2}
          className="text-xl font-black text-ink"
        >
          {String(value)}
        </FitText>
      )}
      <Text className="text-xs font-bold text-ink-soft">{label}</Text>
      {detail && <Text className="text-xs font-bold text-ink-faint">{detail}</Text>}
    </Pressable>
  );
}
