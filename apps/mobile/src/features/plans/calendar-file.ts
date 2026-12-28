import type { plans } from "@tokuly/api";
import { type IcsEvent, planIcsEvent } from "@tokuly/core/plans";
import { icsText } from "@tokuly/core/plans/ics";
import { randomUUID } from "expo-crypto";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

type Runtime = { crypto?: { randomUUID?: () => string } };

/**
 * ical-generator gives every event a random id first (`crypto.randomUUID()`), which Hermes lacks:
 * expo-crypto's stands in for the one synchronous call, and the global is put back after it, so
 * no other library finds a Web Crypto that is not there.
 */
function withRandomUUID<T>(run: () => T): T {
  const runtime = globalThis as Runtime;
  const before = runtime.crypto;
  if (before?.randomUUID) return run();
  runtime.crypto = { ...before, randomUUID };
  try {
    return run();
  } finally {
    if (before === undefined) delete runtime.crypto;
    else runtime.crypto = before;
  }
}

/**
 * Hands a plan to the system's share sheet as the web's `.ics` calendar file: a calendar app
 * imports it, or it is saved or sent on. `url` is the plan's page.
 */
export async function sharePlanCalendar(plan: plans.Plan, url: string): Promise<void> {
  // Named after the plan, as the web's download is.
  await shareCalendar(plan.title || "plan", [planIcsEvent(plan, url)]);
}

/** [`sharePlanCalendar`] for any events, in a file named `title`. */
export async function shareCalendar(title: string, events: IcsEvent[]): Promise<void> {
  // The characters a file name cannot hold go.
  const name = title.replace(/[\\/:*?"<>|]/g, "_");
  const file = new File(Paths.cache, `${name}.ics`);
  if (file.exists) file.delete();
  file.create();
  file.write(withRandomUUID(() => icsText(events)));
  await Sharing.shareAsync(file.uri, {
    mimeType: "text/calendar",
    UTI: "com.apple.ical.ics",
    dialogTitle: title,
  });
}
