import { axisTop, positionScale, trendPaths, valueScale } from "@tokuly/core/chart";
import { type ReactNode, useState } from "react";
import { type GestureResponderEvent, Text, View } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useTheme } from "#/lib/theme";
import { Card } from "./card";

/** One position along a chart's horizontal axis. */
export interface ChartPoint {
  value: number;
  /** Under the axis (only the ends and the middle are printed). */
  label: string;
  /** In the readout: the full date, or the moment of the video. */
  longLabel: string;
}

interface ChartProps {
  /** What is plotted; names the chart for assistive technology. */
  title: string;
  points: ChartPoint[];
  /** A value as the axis and the readout print it. */
  format(value: number): string;
  /** Shown over the plot when every value is zero. */
  emptyText: string;
  testID?: string;
}

/** The card every chart sits in: a title, optionally a headline figure, and the plot. */
export function ChartCard({
  title,
  figure,
  children,
  testID,
}: {
  title: string;
  figure?: ReactNode;
  children: ReactNode;
  testID?: string;
}) {
  return (
    <Card testID={testID} className="gap-3 p-4">
      <View className="flex-row flex-wrap items-center justify-between gap-x-3">
        <Text accessibilityRole="header" className="shrink font-black text-ink">
          {title}
        </Text>
        {typeof figure === "string" ? (
          <Text className="text-sm font-bold text-ink-soft">{figure}</Text>
        ) : (
          figure
        )}
      </View>
      {children}
    </Card>
  );
}

/**
 * The plot of a chart as one control: a finger on it (or a screen reader's "adjust") moves along
 * the positions, and the line above reads out the one it is on (the last one until then). A
 * vertical drag still scrolls the page.
 */
function Plot({
  title,
  points,
  format,
  emptyText,
  testID,
  height,
  children,
}: ChartProps & { height: number; children(active: number | null): ReactNode }) {
  const [active, setActive] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const last = points.length - 1;
  // A position picked on the previous series (another period) stays inside this one.
  const shown = Math.min(active ?? last, last);
  const point = points[shown];
  const empty = points.every(({ value }) => value === 0);
  const move = (event: GestureResponderEvent) =>
    width > 0 &&
    setActive(
      Math.min(last, Math.max(0, Math.round((event.nativeEvent.locationX / width) * last))),
    );
  return (
    <View>
      <Text numberOfLines={1} className="mb-2 text-sm font-bold text-ink-soft">
        {point && !empty ? (
          <>
            <Text className="font-black text-ink">{format(point.value)}</Text>
            {` · ${point.longLabel}`}
          </>
        ) : (
          " "
        )}
      </Text>
      <View
        testID={testID}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={title}
        accessibilityValue={{
          text: empty || !point ? emptyText : `${point.longLabel}: ${format(point.value)}`,
        }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={({ nativeEvent }) =>
          setActive(
            Math.min(last, Math.max(0, shown + (nativeEvent.actionName === "increment" ? 1 : -1))),
          )
        }
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderGrant={move}
        onResponderMove={move}
        style={{ height }}
      >
        {/* Touches are read on the plot itself: what is drawn in it is not a target of its own. */}
        <View pointerEvents="none" className="flex-1">
          {children(active === null ? null : shown)}
          {empty && (
            <View className="absolute inset-0 items-center justify-center">
              <Text className="bg-surface px-2 text-center text-sm font-bold text-ink-faint">
                {emptyText}
              </Text>
            </View>
          )}
        </View>
      </View>
      <View className="mt-1.5 flex-row justify-between">
        {/* The two ends and the middle are enough to place every position. */}
        {[...new Set([0, Math.floor(last / 2), last])].map((index) => (
          <Text key={index} className="text-[10px] font-bold text-ink-faint">
            {points[index]?.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

/** One series over time (or over the length of a video) as a line above a faint wash. */
export function TrendChart({
  max,
  ...props
}: ChartProps & {
  /** The axis tops out here instead of a round number above the peak (1 for shares). */
  max?: number;
}) {
  const { colors } = useTheme();
  const values = props.points.map((point) => point.value);
  const scale = valueScale(Math.max(0, ...values), { top: max });
  const x = positionScale(values.length);
  const paths = trendPaths(values, scale);
  const top = axisTop(scale);
  return (
    <Plot {...props} height={176}>
      {(active) => {
        const shown = active ?? values.length - 1;
        return (
          <>
            {[0, 50, 100].map((at) => (
              <View
                key={at}
                className={`absolute inset-x-0 h-px ${at === 100 ? "bg-ink-faint" : "bg-line"}`}
                style={{ top: `${at}%` }}
              />
            ))}
            {values.some((value) => value > 0) && (
              <>
                <Svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  style={{ position: "absolute" }}
                >
                  <Path d={paths.area} fill={colors.brand} opacity={0.12} />
                  <Path
                    d={paths.line}
                    fill="none"
                    stroke={colors.brand}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </Svg>
                {active !== null && (
                  <View
                    className="absolute inset-y-0 w-px bg-ink-faint"
                    style={{ left: `${x(shown)}%` }}
                  />
                )}
                <View
                  className="absolute -mt-1.5 -ml-1.5 size-3 rounded-full border-2 border-surface bg-brand"
                  style={{ left: `${x(shown)}%`, top: `${100 - scale(values[shown] ?? 0)}%` }}
                />
                <Text className="absolute top-0.5 left-0 text-[10px] font-bold text-ink-faint">
                  {props.format(top)}
                </Text>
                <Text
                  className="absolute left-0 text-[10px] font-bold text-ink-faint"
                  style={{ top: "51%" }}
                >
                  {props.format(top / 2)}
                </Text>
              </>
            )}
          </>
        );
      }}
    </Plot>
  );
}

/** Counts per bucket of time, as columns. */
export function ColumnChart({ compact, ...props }: ChartProps & { compact?: boolean }) {
  const scale = valueScale(Math.max(0, ...props.points.map((point) => point.value)));
  return (
    <Plot {...props} height={compact ? 80 : 128}>
      {(active) => (
        <View className="flex-1 flex-row items-end border-b border-ink-faint">
          {props.points.map((point, index) => (
            <View key={index} className="h-full flex-1 justify-end px-px">
              <View
                className={`w-full rounded-t-[3px] bg-brand ${active !== null && active !== index ? "opacity-45" : ""}`}
                style={{ height: `${scale(point.value)}%`, minHeight: point.value > 0 ? 2 : 0 }}
              />
            </View>
          ))}
        </View>
      )}
    </Plot>
  );
}

export interface RankedBar {
  key: string;
  label: string;
  value: number;
  /** Printed at the end of the line: the value, usually with its share. */
  valueText: string;
  /** Before the bar: what it stands for (a stamp). */
  leading?: ReactNode;
}

/** Parts of a whole compared with each other, largest first: one bar each, on a shared baseline. */
export function RankedBars({
  bars,
  emptyText,
  testID,
}: {
  bars: RankedBar[];
  emptyText: string;
  testID?: string;
}) {
  const peak = Math.max(0, ...bars.map((bar) => bar.value));
  if (peak === 0)
    return <Text className="py-6 text-center text-sm font-bold text-ink-faint">{emptyText}</Text>;
  return (
    <View testID={testID} className="gap-3">
      {[...bars]
        .sort((a, b) => b.value - a.value)
        .map((bar) => (
          <View key={bar.key} accessible className="flex-row items-center gap-2.5">
            {bar.leading}
            <View className="min-w-0 flex-1 gap-1">
              <View className="flex-row items-baseline justify-between gap-3">
                <Text numberOfLines={1} className="min-w-0 shrink text-sm font-bold text-ink">
                  {bar.label}
                </Text>
                <Text className="text-sm font-black text-ink">{bar.valueText}</Text>
              </View>
              <View className="h-3 overflow-hidden rounded-r-[4px] bg-surface-2">
                <View
                  className="h-full rounded-r-[4px] bg-brand"
                  style={{ width: `${(bar.value / peak) * 100}%`, minWidth: bar.value > 0 ? 3 : 0 }}
                />
              </View>
            </View>
          </View>
        ))}
    </View>
  );
}

/** Headline numbers, two in a row. */
export function StatTiles({ children }: { children: ReactNode }) {
  return <View className="-m-1 flex-row flex-wrap">{children}</View>;
}

/** A headline number with its name, and optionally a second line that puts it in context. */
export function StatTile({
  label,
  value,
  detail,
  testID,
}: {
  label: string;
  value: string;
  detail?: string;
  testID?: string;
}) {
  return (
    <View className="w-1/2 p-1">
      <View accessible className="flex-1 rounded-2xl border-2 border-line bg-surface px-3 py-2.5">
        <Text numberOfLines={1} className="text-xs font-bold text-ink-soft">
          {label}
        </Text>
        <Text
          testID={testID}
          numberOfLines={1}
          adjustsFontSizeToFit
          className="text-2xl font-black text-ink"
        >
          {value}
        </Text>
        {detail && (
          <Text numberOfLines={2} className="text-xs font-bold text-ink-faint">
            {detail}
          </Text>
        )}
      </View>
    </View>
  );
}
