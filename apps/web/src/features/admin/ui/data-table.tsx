import type { MouseEvent, ReactNode, RefObject } from "react";
import { Fragment, useLayoutEffect, useRef } from "react";
import { Fact, Facts } from "#/components/ui/facts";
import { cn } from "#/lib/cn";
import { useIsWide } from "./hooks";

export interface Column<T> {
  key: string;
  header: string;
  cell(row: T): ReactNode;
  /** Width and alignment of the column (table layout only). */
  className?: string;
  /**
   * Where the value goes in the card a row becomes on narrow screens:
   * `title` is the headline, `bare` joins the chips under it without a label,
   * `corner` stands at the end of the title's line (what opens the row),
   * `hidden` drops it. Anything else is a labelled line.
   */
  card?: "title" | "bare" | "corner" | "hidden";
}

interface DataTableProps<T> {
  /** What the table lists, for assistive technology. */
  label: string;
  columns: Column<T>[];
  rows: T[];
  rowKey(row: T): string;
  /** Makes whole rows clickable (their title cell should still hold a real link). */
  onRowClick?(row: T): void;
  /** Details shown under a row; return nothing for rows that are collapsed. */
  expanded?(row: T): ReactNode;
}

/** Clicks on controls inside a row belong to the control, not to the row. */
function fromControl(event: MouseEvent): boolean {
  return Boolean(
    (event.target as HTMLElement).closest(
      "a, button, input, select, textarea, label, [role='switch']",
    ),
  );
}

/**
 * Says on the table's box whether the table is wider than it (`data-wider`). Such a box scrolls sideways, and
 * with that it is what the header would stick to: only a table that fits keeps its header at the top of the page.
 */
function useWider(box: RefObject<HTMLElement | null>): void {
  useLayoutEffect(() => {
    const element = box.current;
    const table = element?.firstElementChild;
    if (!element || !table) return;
    const tell = () =>
      element.toggleAttribute("data-wider", table.scrollWidth > element.clientWidth + 1);
    tell();
    const observer = new ResizeObserver(tell);
    observer.observe(element);
    observer.observe(table);
    return () => observer.disconnect();
  }, [box]);
}

/**
 * The console's list of records: a table with a sticky header on wide
 * screens, a stack of cards on narrow ones. In the table the names give way (`UserCell`), and one that is
 * still wider than the page scrolls in its own box. Exactly one of the two is in the
 * document at a time.
 */
export function DataTable<T>(props: DataTableProps<T>) {
  return useIsWide() ? <WideTable {...props} /> : <CardList {...props} />;
}

function WideTable<T>({ label, columns, rows, rowKey, onRowClick, expanded }: DataTableProps<T>) {
  const box = useRef<HTMLDivElement>(null);
  useWider(box);
  return (
    <div
      ref={box}
      className="group/table overflow-clip rounded-2xl border-2 border-line bg-surface data-wider:overflow-x-auto"
    >
      <table aria-label={label} className="w-full border-separate border-spacing-0 text-sm">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                className={cn(
                  "sticky top-(--sticky-head) z-10 border-b-2 group-data-wider/table:static border-line bg-surface-2 px-3 py-2.5 text-left text-xs font-black whitespace-nowrap text-ink-soft",
                  column.className,
                )}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const details = expanded?.(row);
            return (
              <Fragment key={rowKey(row)}>
                <tr
                  onClick={
                    onRowClick ? (event) => !fromControl(event) && onRowClick(row) : undefined
                  }
                  className={cn("group/row", onRowClick && "cursor-pointer hover:bg-surface-2/60")}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn(
                        "border-b border-line px-3 py-2.5 align-middle group-last/row:border-b-0",
                        details && "border-b-0",
                        column.className,
                      )}
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
                {details && (
                  <tr>
                    <td
                      colSpan={columns.length}
                      className="border-b border-line bg-surface-2/50 px-3 py-3"
                    >
                      {details}
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function CardList<T>({ label, columns, rows, rowKey, onRowClick, expanded }: DataTableProps<T>) {
  const title = columns.filter((column) => column.card === "title");
  const corner = columns.filter((column) => column.card === "corner");
  const bare = columns.filter((column) => column.card === "bare");
  const labelled = columns.filter((column) => column.card === undefined);
  return (
    <ul aria-label={label} className="flex flex-col gap-2">
      {rows.map((row) => {
        const details = expanded?.(row);
        return (
          <li key={rowKey(row)} className="rounded-2xl border-2 border-line bg-surface text-sm">
            {/* The click is a convenience target; the title holds the real link. */}
            <div
              onClick={onRowClick ? (event) => !fromControl(event) && onRowClick(row) : undefined}
              className={cn("flex flex-col gap-2 p-3", onRowClick && "cursor-pointer")}
            >
              <div className="flex items-start gap-2">
                <div className="flex min-w-0 flex-1 flex-col gap-2 font-bold">
                  {title.map((column) => (
                    <div key={column.key} className="min-w-0">
                      {column.cell(row)}
                    </div>
                  ))}
                </div>
                {corner.map((column) => (
                  <div key={column.key} className="shrink-0">
                    {column.cell(row)}
                  </div>
                ))}
              </div>
              {bare.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {bare.map((column) => (
                    <Fragment key={column.key}>{column.cell(row)}</Fragment>
                  ))}
                </div>
              )}
              {labelled.length > 0 && (
                <Facts>
                  {labelled.map((column) => (
                    <Fact key={column.key} label={column.header}>
                      {column.cell(row)}
                    </Fact>
                  ))}
                </Facts>
              )}
            </div>
            {details && <div className="border-t-2 border-line bg-surface-2/50 p-3">{details}</div>}
          </li>
        );
      })}
    </ul>
  );
}
