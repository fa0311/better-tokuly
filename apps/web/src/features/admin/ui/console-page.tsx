import type { ComponentProps, ReactNode } from "react";
import { Page } from "#/components/ui/page";
import { cn } from "#/lib/cn";

/**
 * A page of the staff console: the app's `Page` at full width — tables and
 * split views use whatever the screen offers.
 */
export function ConsolePage({
  title,
  back,
  backSearch,
  actions,
  waitFor,
  children,
}: {
  title: ReactNode;
  /** Path of the page one level up, when it is not the page before it. */
  back?: string;
  /** Search parameters for the back link (filters to return to). */
  backSearch?: object;
  actions?: ReactNode;
  waitFor?: ComponentProps<typeof Page>["waitFor"];
  children: ReactNode;
}) {
  return (
    <Page
      title={title}
      width="full"
      waitFor={waitFor}
      back={back === undefined ? undefined : { to: back, search: backSearch }}
      actions={actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    >
      {children}
    </Page>
  );
}

/** A titled block inside a console page; a region named after its title (or `label`) for assistive technology. */
export function Section({
  title,
  label,
  aside,
  children,
  className,
}: {
  title?: ReactNode /** Name of the region when there is no text title. */;
  label?: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      aria-label={label ?? (typeof title === "string" ? title : undefined)}
      className={cn("rounded-2xl border-2 border-line bg-surface", className)}
    >
      {(title || aside) && (
        <header className="flex min-h-11 items-center gap-2 border-b-2 border-line px-4 py-2">
          <h2 className="min-w-0 flex-1 truncate text-sm font-black">{title}</h2>
          {aside}
        </header>
      )}
      {children}
    </section>
  );
}

/** A label–value line for the fact sheets of cases and accounts. */
export function Fact({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-baseline gap-3 px-4 py-2 text-sm">
      <dt className="w-28 shrink-0 text-xs font-bold text-ink-faint">{label}</dt>
      <dd className="min-w-0 flex-1 break-words">{children}</dd>
    </div>
  );
}
