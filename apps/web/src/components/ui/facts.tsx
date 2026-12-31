import { Link, type LinkProps } from "@tanstack/react-router";
import { Children, type ReactNode } from "react";
import { cn } from "#/lib/cn";
import { FitNumber, FitText } from "./fit-text";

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

/**
 * How many of `count` tiles stand in a line that has room for `room`: all, or as many as leave no single
 * one for the last line. Where that cannot be, the last one takes its line whole.
 */
export function tilesInLine(count: number, room: number): { across: number; lastWhole: boolean } {
  if (count <= room) return { across: count || 1, lastWhole: false };
  for (let across = room; across > 1; across--)
    if (count % across !== 1) return { across, lastWhole: false };
  return { across: room, lastWhole: room > 1 };
}

/** The width at which one tile more has room: 6.5rem each, 0.5rem between them. */
const TILE_LINES = [
  "@min-[13.5rem]:[--across:var(--in-2)] @min-[13.5rem]:[--last:var(--last-2)]",
  "@min-[20.5rem]:[--across:var(--in-3)] @min-[20.5rem]:[--last:var(--last-3)]",
  "@min-[27.5rem]:[--across:var(--in-4)] @min-[27.5rem]:[--last:var(--last-4)]",
  "@min-[34.5rem]:[--across:var(--in-5)] @min-[34.5rem]:[--last:var(--last-5)]",
  "@min-[41.5rem]:[--across:var(--in-6)] @min-[41.5rem]:[--last:var(--last-6)]",
  "@min-[48.5rem]:[--across:var(--in-7)] @min-[48.5rem]:[--last:var(--last-7)]",
  "@min-[55.5rem]:[--across:var(--in-8)] @min-[55.5rem]:[--last:var(--last-8)]",
];

/** Numbers side by side, as many in a line as there is room for, and never one alone beside a gap. */
export function StatTiles({ children, className }: { children: ReactNode; className?: string }) {
  const count = Children.toArray(children).length;
  const lines = Object.fromEntries(
    TILE_LINES.flatMap((_, index) => {
      const { across, lastWhole } = tilesInLine(count, index + 2);
      return [
        [`--in-${index + 2}`, across],
        [`--last-${index + 2}`, lastWhole ? "1 / -1" : "auto"],
      ];
    }),
  );
  return (
    <div className={cn("@container", className)}>
      <dl
        style={lines}
        className={cn(
          "grid grid-cols-[repeat(var(--across),minmax(0,1fr))] gap-2 [--across:1] [--last:auto] [&>:last-child]:[grid-column:var(--last)]",
          TILE_LINES,
        )}
      >
        {children}
      </dl>
    </div>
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
  const room = {
    as: "dd",
    smallest: 14,
    className: "min-h-7 text-xl leading-7 font-black tabular-nums",
    "data-testid": testId,
  } as const;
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
      {typeof value === "number" || typeof value === "bigint" ? (
        <FitNumber {...room} value={value} before={before} />
      ) : (
        <FitText {...room}>
          {before}
          {value}
        </FitText>
      )}
    </div>
  );
}
