import type { TFunction } from "i18next";
import { confirm } from "#/components/confirm";

/**
 * Asks whether a report of something on another server should reach that
 * server's moderators too (`forwardToRemote`); dismissing it answers no.
 */
export function askToForward(t: TFunction<"federation">): Promise<boolean> {
  return confirm({
    title: t("report.forwardTitle"),
    description: t("report.forwardBody"),
    confirmLabel: t("report.forward"),
    cancelLabel: t("report.onlyHere"),
  });
}
