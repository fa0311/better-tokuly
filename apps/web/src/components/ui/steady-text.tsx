import { cn } from "#/lib/cn";

/**
 * A text that changes while it is on screen, in the room of the longest one it may become, so that
 * nothing below moves with it (`docs/develop/ui.md`). The others are generated content: in no
 * search, no screen reader and no test.
 */
export function SteadyText({
  children,
  others,
  className,
}: {
  children: string;
  /** Every other text it may carry. */
  others: readonly string[];
  className?: string;
}) {
  return (
    <span className={cn("grid", className)}>
      <span className="col-start-1 row-start-1">{children}</span>
      {others
        .filter((text) => text !== children)
        .map((text) => (
          <span
            key={text}
            aria-hidden
            data-label={text}
            className="invisible col-start-1 row-start-1 before:content-[attr(data-label)]"
          />
        ))}
    </span>
  );
}
