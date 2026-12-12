import type { IcsEvent } from "@tokuly/core/plans";
import { loadNow } from "#/lib/load-module";

export type { IcsEvent } from "@tokuly/core/plans";

/**
 * The text of an `.ics` calendar holding `events` (`@tokuly/core/plans/ics`). It loads when a
 * calendar is downloaded, not with the page.
 */
export async function buildIcs(events: IcsEvent[], now: Date = new Date()): Promise<string> {
  const { icsText } = await loadNow(() => import("@tokuly/core/plans/ics"));
  return icsText(events, now);
}

/** Hands the person a calendar file to keep or open in their calendar app. */
export function downloadIcs(filename: string, text: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: "text/calendar;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
