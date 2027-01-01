import type { HTMLAttributes, ReactNode } from "react";
import { SteadyText } from "#/components/ui/steady-text";
import { cn } from "#/lib/cn";

/** A sticker-outlined panel. Use for standalone blocks, not for list rows. */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("sticker rounded-card bg-surface p-5", className)} {...props} />;
}

/** A quiet panel without the outline, for grouping inside pages. */
export function Panel({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-card bg-surface p-4", className)} {...props} />;
}

const CHIP_TONES = {
  quiet: "bg-surface-2 text-ink-soft",
  gray: "bg-surface-3 text-ink-soft",
  brandSoft: "bg-brand-soft text-brand-strong",
  // The bright papers are bright in the dark too.
  sun: "bg-sun text-[#17122b]",
  lime: "bg-lime text-[#17122b]",
  danger: "bg-danger text-[#17122b]",
  live: "bg-live text-[#17122b]",
} as const;

export type ChipTone = keyof typeof CHIP_TONES;

/** The one small rounded label: a count, a state, a tag, a word on a colour (the app's `Chip`). */
export function Chip({
  tone = "quiet",
  icon,
  others,
  className,
  children,
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  tone?: ChipTone;
  /** Before the word. */
  icon?: ReactNode;
} & (
    | { others?: undefined }
    /** What it may say next (`SteadyText`): it is as wide as the longest from the start. */
    | { others: readonly string[]; children: string }
  )) {
  return (
    <span
      className={cn(
        "inline-flex h-6 items-center gap-1 rounded-full px-2.5 text-xs font-bold",
        CHIP_TONES[tone],
        className,
      )}
      {...props}
    >
      {icon && <span className="contents [&>svg]:size-3.5">{icon}</span>}
      {others ? <SteadyText others={others}>{children as string}</SteadyText> : children}
    </span>
  );
}
