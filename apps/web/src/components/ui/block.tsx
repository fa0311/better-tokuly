import type { ReactNode } from "react";
import { cn } from "#/lib/cn";

const LEVELS = {
  1: { tag: "h2", look: "text-2xl leading-snug" },
  2: { tag: "h2", look: "text-lg leading-snug" },
  3: { tag: "h3", look: "text-base leading-snug" },
  4: { tag: "h3", look: "text-sm text-ink-soft" },
} as const;

/**
 * A heading inside a page, whose own name is the `PageHeader`'s. By level: 1 is the name of the one thing
 * the page shows, 2 a block of the page, 3 a card or a part of a block, 4 a group of rows (`Section` has it).
 */
export function Heading({
  level = 2,
  icon,
  lead,
  action,
  oneLine,
  children,
  className,
  ...element
}: {
  level?: keyof typeof LEVELS;
  icon?: ReactNode;
  /** A line under it: what the block is about. */
  lead?: ReactNode;
  /** At its end: a link to more, a control, a count. */
  action?: ReactNode;
  /** Cut short instead of wrapped (a name somebody gave). */
  oneLine?: boolean;
  children: ReactNode;
  className?: string;
  id?: string;
  "data-testid"?: string;
}) {
  const { tag: Tag, look } = LEVELS[level];
  const heading = (
    <Tag
      {...element}
      className={cn(
        "min-w-0 max-w-full font-black break-words",
        look,
        icon && "flex items-center gap-2 [&>svg]:size-5 [&>svg]:shrink-0",
        oneLine && "truncate",
        !lead && !action && className,
      )}
    >
      {icon}
      {icon ? <span className={cn("min-w-0", oneLine && "truncate")}>{children}</span> : children}
    </Tag>
  );
  if (!lead && !action) return heading;
  return (
    <div
      className={cn("flex justify-between gap-3", lead ? "items-end" : "items-center", className)}
    >
      <div className="min-w-0 flex-1">
        {heading}
        {lead && <p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{lead}</p>}
      </div>
      {action && <div className="shrink-0 text-sm font-bold text-ink-soft">{action}</div>}
    </div>
  );
}

/** A block of a page under its heading; named after it for assistive technology. `card`: a panel of its own. */
export function Block({
  title,
  level,
  icon,
  lead,
  action,
  card,
  children,
  className,
  "aria-label": label,
  ...block
}: {
  title: ReactNode;
  level?: 2 | 3;
  icon?: ReactNode;
  lead?: ReactNode;
  action?: ReactNode;
  card?: boolean;
  children: ReactNode;
  className?: string;
  id?: string;
  "aria-label"?: string;
  "data-testid"?: string;
}) {
  return (
    <section
      {...block}
      aria-label={label ?? (typeof title === "string" ? title : undefined)}
      className={cn(
        "flex flex-col gap-3",
        card && "sticker rounded-card bg-surface p-4 sm:p-5",
        className,
      )}
    >
      <Heading level={level} icon={icon} lead={lead} action={action}>
        {title}
      </Heading>
      {children}
    </section>
  );
}
