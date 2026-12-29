import type { ReactNode } from "react";
import { Heading } from "#/components/ui/block";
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
  children,
}: {
  title: ReactNode;
  /** Path of the page one level up, when it is not the page before it. */
  back?: string;
  /** Search parameters for the back link (filters to return to). */
  backSearch?: object;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Page
      title={title}
      width="full"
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
        <header className="flex min-h-11 flex-wrap items-center gap-x-2 border-b-2 border-line px-4 py-2">
          <Heading level={4} className="flex-auto">
            {title}
          </Heading>
          {aside}
        </header>
      )}
      {children}
    </section>
  );
}
