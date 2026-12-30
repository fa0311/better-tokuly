import { Link, type LinkProps } from "@tanstack/react-router";
import { compactNumber, formatNumber } from "@tokuly/core/format";
import type { ReactNode } from "react";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { FitText } from "./fit-text";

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

/**
 * A label and its value, a line of `Facts`. `stack`: the value under it, for one that is long. `held`: a
 * value of one line that is still being read, whose line is as tall before as after.
 */
export function Fact({
  label,
  icon,
  children,
  stack,
  held,
  className,
  "data-testid": testId,
}: {
  label: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
  stack?: boolean;
  held?: boolean;
  className?: string;
  /** Of the value. */
  "data-testid"?: string;
}) {
  return (
    <div
      className={cn(
        "py-2",
        stack ? "flex flex-col gap-0.5" : "flex justify-between gap-4",
        !stack && (held ? "items-center" : "items-baseline"),
        className,
      )}
    >
      <dt className="flex max-w-[60%] shrink-0 items-center gap-2 text-sm font-bold text-ink-soft [&>svg]:size-4 [&>svg]:shrink-0">
        {icon}
        {label}
      </dt>
      <dd
        data-testid={testId}
        className={cn(
          "min-w-0 font-bold break-words",
          !stack && "text-end *:justify-end",
          held && "flex h-6.5 items-center",
        )}
      >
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

/**
 * A number with what it counts under it, one of `StatTiles`; `detail` puts it in context. What is
 * longer than the tile is written smaller, and a number that is too long for that too in short.
 */
export function StatTile({
  label,
  value,
  before,
  detail,
  alert,
  link,
  "data-testid": testId,
}: {
  label: ReactNode;
  /** A number (short where its digits do not fit), a text of its own, or a mark in its place. */
  value: ReactNode | bigint;
  /** Stands before the number: a coin, "+". */
  before?: ReactNode;
  detail?: ReactNode;
  /** It asks for attention. */
  alert?: boolean;
  /** The page with what it counts. */
  link?: LinkProps;
  "data-testid"?: string;
}) {
  const { i18n } = useTranslation();
  const counts = typeof value === "number" || typeof value === "bigint";
  const written = counts ? formatNumber(i18n.language, value) : value;
  const box = cn(
    "relative flex min-w-0 flex-col-reverse justify-end rounded-2xl border-2 bg-surface px-3 py-2.5",
    alert ? "border-danger" : "border-line",
    link && "transition-colors hover:bg-surface-2",
  );
  return (
    <div className={box} data-testid="stat-tile">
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
      <FitText
        as="dd"
        smallest={14}
        short={
          counts ? (
            <>
              {before}
              {compactNumber(i18n.language, value)}
            </>
          ) : undefined
        }
        said={counts ? `${typeof before === "string" ? before : ""}${written}` : undefined}
        className="min-h-7 text-xl leading-7 font-black tabular-nums"
        data-testid={testId}
      >
        {before}
        {written}
      </FitText>
    </div>
  );
}
