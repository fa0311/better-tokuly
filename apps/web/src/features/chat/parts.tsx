import { useMediaQuery } from "#/lib/media-query";

/** Wide enough for the two-pane layout (the `md` breakpoint). */
export function useWide(): boolean {
  return useMediaQuery("(min-width: 768px)");
}
