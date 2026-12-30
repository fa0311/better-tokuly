import type { ReactNode } from "react";
import { cn } from "#/lib/cn";

export function Spinner({ className }: { className?: string }) {
  return (
    <svg
      className={cn("size-5 animate-spin", className)}
      viewBox="0 0 24 24"
      fill="none"
      role="status"
      aria-label="loading"
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** The words of a small button, which stay its name and keep their room; while `trying` the spinner is over them. */
export function TryingOver({ trying, children }: { trying: boolean; children: ReactNode }) {
  return (
    <span className="relative inline-grid place-items-center">
      <span className={cn(trying && "opacity-0")}>{children}</span>
      {trying && (
        <span aria-hidden className="absolute inset-0 grid place-items-center">
          <Spinner className="size-4" />
        </span>
      )}
    </span>
  );
}

/**
 * Centered spinner for a whole pane that is loading: what stands under it in a page is held back
 * with it (`Held`).
 */
export function PaneSpinner() {
  return (
    <div data-held="" className="grid h-full min-h-40 place-items-center text-ink-faint">
      <Spinner className="size-7" />
    </div>
  );
}
