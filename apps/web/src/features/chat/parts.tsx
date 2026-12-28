import type { ReactNode } from "react";
import { cn } from "#/lib/cn";
import { useMediaQuery } from "#/lib/media-query";

/** Small building blocks shared by the chat screens. */

/** Heading of a group of rows. */
export function SectionTitle({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <h2 className={cn("px-3 pt-3 pb-1 text-xs font-black text-ink-faint", className)}>
      {children}
    </h2>
  );
}

/** Wide enough for the two-pane layout (the `md` breakpoint). */
export function useWide(): boolean {
  return useMediaQuery("(min-width: 768px)");
}

/** A pointer that can hover: quick actions appear next to the message instead of in a sheet. */
export function useHover(): boolean {
  return useMediaQuery("(hover: hover) and (pointer: fine)");
}
