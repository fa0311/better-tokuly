import type { ReactNode } from "react";

/**
 * The dashboard's charts: plain SVG, one hue. Every bar sits in a row with
 * its name and its figure, so the list is its own table view and nothing
 * depends on colour or on hovering.
 */

export interface BarDatum {
  key: string;
  label: string;
  value: number;
  /** The figure printed at the end of the row. */
  display: string;
  /** Detail for the hover tooltip (a share, a caveat). */
  detail?: string;
}

const BAR_HEIGHT = 10;
const BAR_RADIUS = 4;

/**
 * A horizontal bar: square at the baseline (left), rounded at the data end.
 * With `track` it is a meter — the unfilled part is a lighter step of the
 * same hue and stands for the whole the value is measured against.
 */
function Bar({ fraction, track }: { fraction: number; track?: boolean }) {
  const percent = Math.max(0, Math.min(1, fraction)) * 100;
  return (
    <svg className="block w-full" height={BAR_HEIGHT} aria-hidden>
      {track && (
        <rect width="100%" height={BAR_HEIGHT} rx={BAR_RADIUS} className="fill-brand-soft" />
      )}
      {percent > 0 && (
        <g className="fill-brand transition-[fill] group-hover/bar:fill-brand-strong">
          <rect width={`${percent}%`} height={BAR_HEIGHT} rx={BAR_RADIUS} />
          {/* Squares off the rounding at the baseline; a meter keeps its track's rounding. */}
          {!track && (
            <rect height={BAR_HEIGHT} style={{ width: `min(${percent}%, ${BAR_RADIUS}px)` }} />
          )}
        </g>
      )}
    </svg>
  );
}

/**
 * Ranked bars (`max` omitted: the longest bar spans the width) or a meter
 * list (`max` given: each bar is measured against that whole). The rows share
 * their columns, so every bar starts and ends at the same place.
 */
export function BarList({
  label,
  data,
  max,
  empty,
}: {
  label: string;
  data: BarDatum[];
  max?: number;
  empty?: ReactNode;
}) {
  const scale = max ?? Math.max(0, ...data.map((datum) => datum.value));
  if (data.length === 0) return empty ?? null;
  return (
    <ul aria-label={label} className="grid grid-cols-[fit-content(9rem)_minmax(2rem,1fr)_auto]">
      {data.map((datum) => (
        <li
          key={datum.key}
          title={datum.detail}
          className="group/bar col-span-3 grid grid-cols-subgrid items-center gap-3 rounded-lg px-4 py-1.5 text-sm hover:bg-surface-2"
        >
          <span className="wrap-break-word text-ink-soft">{datum.label}</span>
          <Bar fraction={scale > 0 ? datum.value / scale : 0} track={max !== undefined} />
          <span className="min-w-12 text-right font-bold whitespace-nowrap tabular-nums">
            {datum.display}
          </span>
        </li>
      ))}
    </ul>
  );
}
