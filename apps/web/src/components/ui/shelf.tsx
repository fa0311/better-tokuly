import { Children, type ReactNode, useRef } from "react";
import { Heading } from "#/components/ui/block";
import { Held } from "#/components/ui/held";
import { useRailEdges } from "#/components/ui/scroller";

/**
 * A block of a page whose things stand side by side and scroll sideways; nothing when there are none (the app's
 * `Shelf`). Its cards have a width of their own and `shrink-0`. `loading`: while it is not known whether there are any,
 * what is under it waits (`Held`).
 */
export function Shelf({
  title,
  icon,
  level,
  action,
  loading,
  className,
  testId,
  children,
}: {
  title: string;
  icon?: ReactNode;
  level?: 2 | 3 | 4;
  /** The way to all of them, beside the title. */
  action?: ReactNode;
  loading?: boolean;
  className?: string;
  testId?: string;
  children: ReactNode;
}) {
  if (loading) return <Held />;
  if (Children.count(children) === 0) return null;
  return (
    <section aria-label={title} className={className} data-testid={testId}>
      <Heading oneLine level={level} icon={icon} action={action} className="mb-2">
        {title}
      </Heading>
      <Rail>{children}</Rail>
    </section>
  );
}

function Rail({ children }: { children: ReactNode }) {
  const rail = useRef<HTMLDivElement>(null);
  useRailEdges(rail, String(Children.count(children)));
  return (
    <div ref={rail} className="rail-fade scrollbar-none -mx-4 flex gap-4 overflow-x-auto px-4 pb-1">
      {children}
    </div>
  );
}
