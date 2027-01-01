import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { Link, type LinkProps } from "@tanstack/react-router";
import { type ReactNode, useRef } from "react";
import {
  keepPagePlace,
  revealTabbedView,
  useOpenInRail,
  useRailEdges,
} from "#/components/ui/scroller";
import { cn } from "#/lib/cn";

export interface TabItem<T extends string> {
  value: T;
  label: string;
  /** A mark before the label. */
  icon?: ReactNode;
  /** A small count on the tab's corner: it takes no room, so it comes and goes without moving a tab. */
  badge?: number;
  /** How much the view holds, written after the label. */
  count?: string;
  /** The view's own address: the tab is a link, which can be opened beside this page. */
  link?: LinkProps;
}

/**
 * A pill-shaped segmented control for switching views within a page: Base UI
 * `Tabs` (WAI-ARIA tabs: the arrow keys move between them, Enter or Space
 * chooses). The view each tab shows is the page's own, not a tab panel; a
 * tab leaves the page where it is (`keepPagePlace`; under a stuck header the
 * new view starts at its top, `revealTabbedView`). When the tabs do not fit,
 * the rail scrolls sideways, its edges fade where there is more, and the open
 * tab is in view. Tabs with a `link` are links to their views and need no `onChange`.
 */
export function Tabs<T extends string>({
  items,
  value,
  onChange,
  label,
  className,
}: {
  items: TabItem<T>[];
  value: T;
  onChange?(value: T): void;
  /** What is chosen, where the page around it does not say so. */
  label?: string;
  className?: string;
}) {
  const list = useRef<HTMLDivElement>(null);
  // More tabs than fit a phone scroll sideways: the open one is in view, however it was opened.
  useOpenInRail(list, '[aria-selected="true"]', value);
  useRailEdges(list, items.map((item) => item.value).join());
  return (
    <BaseTabs.Root
      value={value}
      // Only a person's choice: Base UI also reports the tab it falls back to by itself.
      onValueChange={(next, details) => {
        if (details.reason !== "none") return;
        if (list.current) {
          revealTabbedView(list.current);
          keepPagePlace(list.current);
        }
        onChange?.(next as T);
      }}
      // No box of its own: the list lays out in the page as the tablist always has.
      className="contents"
    >
      <BaseTabs.List
        ref={list}
        aria-label={label}
        className={cn(
          "scrollbar-none rail-fade inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-surface-2 p-1",
          className,
        )}
      >
        {items.map((item) => (
          <BaseTabs.Tab
            key={item.value}
            value={item.value}
            nativeButton={!item.link}
            render={
              // Only the tab that is this very address counts as the current page.
              item.link && <Link {...item.link} activeOptions={{ exact: true }} />
            }
            className={cn(
              // The chosen tab's outline has its room on every tab.
              "group relative flex h-9 shrink-0 items-center gap-1.5 rounded-full border-2 border-transparent px-4 text-sm font-bold whitespace-nowrap text-ink-soft transition-colors outline-none hover:text-ink",
              "focus-visible:ring-[3px] focus-visible:ring-brand/40",
              "data-[active]:sticker-sm data-[active]:bg-surface data-[active]:text-ink",
            )}
          >
            {item.icon}
            {item.label}
            {item.count !== undefined && (
              <span className="text-xs text-ink-faint tabular-nums group-data-[active]:text-ink-soft">
                {item.count}
              </span>
            )}
            {item.badge ? (
              <span className="absolute -top-1 -right-0.5 min-w-4 rounded-full bg-pink px-1 text-center text-[10px] leading-4 font-black text-[#17122b] tabular-nums">
                {item.badge}
              </span>
            ) : null}
          </BaseTabs.Tab>
        ))}
      </BaseTabs.List>
    </BaseTabs.Root>
  );
}
