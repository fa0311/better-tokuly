import { askPermission, usePermission } from "#/components/permission";
import i18n from "#/lib/i18n";
import { permissionState } from "#/platform/permissions";
import { readSecure, writeSecure } from "#/platform/secure-storage";

/**
 * Whether the timer's reminder (`session.ts`, `remindBeforeIdle`) can reach
 * the person: it is a local notification, so it needs the OS's permission.
 * Allowing it here registers nothing for push: that stays the account's own
 * choice in the notification settings.
 */

/** Set once the person was asked on this device: "later" is an answer too. */
export const ASKED_KEY = "school.reminders.asked";

/**
 * Before the first start on this device: says why (`askPermission`), then shows the OS prompt.
 * Asks once, and only while the OS can still ask; never rejects (declining, or failing to ask,
 * still starts the timer).
 */
export async function askForReminders(idleSeconds: number): Promise<void> {
  const permission = await permissionState("notifications").catch(() => "denied" as const);
  if (permission !== "ask") return;
  try {
    if (await readSecure(ASKED_KEY)) return;
    await writeSecure(ASKED_KEY, "1");
  } catch {
    // A phone that cannot note the answer would be asked at every start: the timer starts without asking.
    return;
  }
  await askPermission("notifications", reminderWords(idleSeconds)).catch(() => false);
}

function reminderWords(idleSeconds: number) {
  return {
    title: i18n.t("mobile:school.reminderAsk.title"),
    reason: i18n.t("mobile:school.reminderAsk.body", {
      count: Math.round(idleSeconds / 60),
      minutes: Math.round(idleSeconds / 60),
    }),
  };
}

/**
 * The permission as it is now (read again whenever the app comes back: it may have been changed
 * in the settings), and `turnOn`: the explanation and the prompt, or the system settings.
 */
export function useReminderPermission(idleSeconds: number) {
  const { state, ask } = usePermission("notifications", reminderWords(idleSeconds));
  return { permission: state === "checking" ? undefined : state, turnOn: ask };
}
