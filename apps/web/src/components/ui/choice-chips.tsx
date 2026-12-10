import type { ReactNode } from "react";
import { cn } from "#/lib/cn";

/**
 * How a chip of a filter looks, chosen or not: one look for `ChoiceChips` and for the rows that
 * need markup of their own (a row that scrolls sideways, a chip that switches on and off). 44 px
 * tall, as everything a finger taps.
 */
export const chipClass = (active: boolean): string =>
  cn(
    "inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full border-2 px-4 text-sm font-bold whitespace-nowrap transition-colors",
    active
      ? "border-ink bg-brand text-on-brand"
      : "border-line bg-surface text-ink-soft hover:border-ink-faint",
  );

/**
 * One choice among a few, as chips that wrap; the chosen one is inked. For a sort, a filter of one
 * list or a value in a form; a switch between views is `Tabs`. The app has the same component.
 */
export function ChoiceChips<T extends string | number>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: readonly { value: T; label: ReactNode }[];
  value: T;
  onChange(value: NoInfer<T>): void;
  /** What is being chosen, for assistive technology. */
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("flex flex-wrap gap-2", className)}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          // biome-ignore lint/a11y/useSemanticElements: a chip group, not a form field.
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={chipClass(active)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
