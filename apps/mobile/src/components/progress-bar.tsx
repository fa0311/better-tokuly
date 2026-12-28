import { View } from "react-native";

/** A filled bar for progress towards something, 0–1. It fills the rest of a row. */
export function ProgressBar({
  value,
  label,
  tone = "brand",
  thin,
}: {
  value: number;
  /** What the bar measures, for screen readers. */
  label: string;
  tone?: "brand" | "lime";
  thin?: boolean;
}) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      className={`flex-1 overflow-hidden rounded-full bg-surface-2 ${thin ? "h-2" : "h-3.5 border-2 border-ink"}`}
    >
      <View
        className={`h-full rounded-full ${tone === "lime" ? "bg-lime" : "bg-brand"}`}
        style={{ width: `${percent}%` }}
      />
    </View>
  );
}
