import { Link, type LinkProps } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { cn } from "#/lib/cn";

/** Labels with their values, one under the other. */
export function Facts({
  children,
  className,
  ...list
}: {
  children: ReactNode;
  className?: string;
  "data-testid"?: string;
}) {
  return (
    <dl {...list} className={cn("flex flex-col divide-y-2 divide-line", className)}>
      {children}
    </dl>
  );
}

/** A label and its value, a line of `Facts`. `stack`: the value under it, for one that is long. */
export function Fact({
  label,
  icon,
  children,
  stack,
  className,
}: {
  label: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
  stack?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "py-2",
        stack ? "flex flex-col gap-0.5" : "flex items-baseline justify-between gap-4",
        className,
      )}
    >
      <dt className="flex max-w-[60%] shrink-0 items-center gap-2 text-sm font-bold text-ink-soft [&>svg]:size-4 [&>svg]:shrink-0">
        {icon}
        {label}
      </dt>
      <dd className={cn("min-w-0 font-bold break-words", !stack && "text-end *:justify-end")}>
        {children}
      </dd>
    </div>
  );
}

/** Numbers side by side, as many in a line as there is room for. */
export function StatTiles({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <dl
      className={cn(
        "grid grid-cols-[repeat(auto-fit,minmax(min(6.5rem,100%),1fr))] gap-2",
        className,
      )}
    >
      {children}
    </dl>
  );
}

/** A number with what it counts under it, one of `StatTiles`; `detail` puts it in context. */
export function StatTile({
  label,
  value,
  detail,
  alert,
  link,
  "data-testid": testId,
}: {
  label: ReactNode;
  value: ReactNode;
  detail?: ReactNode;
  /** It asks for attention. */
  alert?: boolean;
  /** The page with what it counts. */
  link?: LinkProps;
  "data-testid"?: string;
}) {
  const box = cn(
    "relative flex min-w-0 flex-col-reverse justify-end rounded-2xl border-2 bg-surface px-3 py-2.5",
    alert ? "border-danger" : "border-line",
    link && "transition-colors hover:bg-surface-2",
  );
  return (
    <div className={box}>
      {detail && <dd className="text-xs font-bold break-words text-ink-faint">{detail}</dd>}
      <dt className="text-xs font-bold break-words text-ink-soft">
        {/* The link's room is the whole tile: a list of terms holds no link around one. */}
        {link ? (
          <Link {...link} className="after:absolute after:inset-0 after:rounded-2xl">
            {label}
          </Link>
        ) : (
          label
        )}
      </dt>
      <dd className="truncate text-xl font-black tabular-nums" data-testid={testId}>
        {value}
      </dd>
    </div>
  );
}
