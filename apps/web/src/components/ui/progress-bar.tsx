import { cn } from "#/lib/cn";

const TONES = { brand: "bg-brand", lime: "bg-lime", sun: "bg-sun", danger: "bg-danger" } as const;

/** How far something is; the fill glides to its new width. */
export function ProgressBar({
  value,
  label,
  valueText,
  tone = "brand",
  thin,
  className,
  "data-testid": testId,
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
  className?: string;
  "data-testid"?: string;
}) {
  const percent =
    value === undefined ? undefined : Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={valueText}
      data-testid={testId}
      className={cn(
        "overflow-hidden rounded-full",
        thin ? "h-2 bg-surface-3" : "h-3.5 border-2 border-ink bg-surface-2",
        className,
      )}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] ease-out-soft",
          TONES[tone],
          percent === undefined && "animate-pulse opacity-60",
        )}
        style={{
          width: `${percent ?? 100}%`,
          transitionDuration: "calc(700ms * var(--dopa))",
        }}
      />
    </div>
  );
}
