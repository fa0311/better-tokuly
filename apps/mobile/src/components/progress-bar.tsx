import { View } from "react-native";
import { Pulse } from "./page";

const TONES = { brand: "bg-brand", lime: "bg-lime", sun: "bg-sun", danger: "bg-danger" } as const;

/** How far something is. In a line of other things it takes the room that is left. */
export function ProgressBar({
  value,
  label,
  valueText,
  tone = "brand",
  thin,
  testID,
}: {
  /** 0–1; `undefined` while nobody knows how far it is. */
  value: number | undefined;
  /** What the bar measures, for screen readers. */
  label: string;
  /** The progress in words ("30 / 100 XP"). */
  valueText?: string;
  tone?: keyof typeof TONES;
  /** Without the outline: beside a line of text, or one of many. */
  thin?: boolean;
  testID?: string;
}) {
  const percent =
    value === undefined ? undefined : Math.round(Math.min(1, Math.max(0, value)) * 100);
  const fill = (
    <View
      className={`h-full rounded-full ${TONES[tone]}`}
      style={{ width: `${percent ?? 100}%` }}
    />
  );
  return (
    <View
      testID={testID}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={
        percent === undefined ? undefined : { min: 0, max: 100, now: percent, text: valueText }
      }
      className={`grow overflow-hidden rounded-full ${thin ? "h-2 max-h-2 bg-surface-3" : "h-3.5 max-h-3.5 border-2 border-ink bg-surface-2"}`}
    >
      {percent === undefined ? <Pulse className="h-full">{fill}</Pulse> : fill}
    </View>
  );
}
