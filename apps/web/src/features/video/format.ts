import { lightFormat } from "date-fns";

/** Clocks, counts and ages are `@tokuly/core/video`. */
export {
  formatAge,
  formatClock,
  formatCount,
  formatWatchTime,
  parseClock,
  parseTimeParam,
  videoIdFromInput,
} from "@tokuly/core/video";

/** The value a `<input type="datetime-local">` shows for a moment in local time. */
export function toLocalInput(date: Date): string {
  return lightFormat(date, "yyyy-MM-dd'T'HH:mm");
}
