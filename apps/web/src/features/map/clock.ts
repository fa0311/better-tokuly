import { serverNow } from "@tokuly/core/server/clock";
import { useNow } from "#/lib/use-now";

/** The server's clock, read again every `everyMs`: what is on the map was seen, and ends, by its time. */
export const useServerNow = (everyMs: number): number => serverNow(useNow(everyMs));
