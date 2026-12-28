import type { ReactNode } from "react";
import { Skeleton } from "#/components/ui/page";
import { cn } from "#/lib/cn";

export function RowsSkeleton() {
  return (
    <div className="flex flex-col gap-2">
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="h-16" />
      ))}
    </div>
  );
}

/** A small label next to a name ("フォローされているよ", "ともだち"). */
export function Tag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center rounded-full bg-surface-2 px-2 text-[11px] font-black text-ink-soft",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="px-3 pb-1 text-sm font-black text-ink-soft">{children}</h2>;
}
