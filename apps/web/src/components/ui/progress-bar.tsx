import { cn } from "#/lib/cn";

/** A filled bar for progress towards something; the fill glides to its new width. */
export function ProgressBar({
  value,
  label,
  valueText,
  tone = "brand",
  className,
}: {
  /** 0–1. */
  value: number;
  /** What the bar measures, for screen readers. */
  label: string;
  /** The progress in words ("30 / 100 XP"). */
  valueText?: string;
  tone?: "brand" | "lime" | "sun";
  className?: string;
}) {
  const percent = Math.round(Math.min(1, Math.max(0, value)) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={valueText}
      className={cn(
        "h-3.5 overflow-hidden rounded-full border-2 border-ink bg-surface-2",
        className,
      )}
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] ease-out-soft",
          tone === "brand" ? "bg-brand" : tone === "lime" ? "bg-lime" : "bg-sun",
        )}
        style={{ width: `${percent}%`, transitionDuration: "calc(700ms * var(--dopa))" }}
      />
    </div>
  );
}
