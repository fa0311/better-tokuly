import type { notify } from "@tokuly/api";
import { localized } from "../quest/text";

/**
 * The entry a realtime event brings, in the language the app is shown in: it goes among entries
 * the app asked for, and the server words those in the app's language and a push in the account's.
 */
export function entryReceived(
  event: notify.NotificationReceived,
  language: string,
): notify.Notification | undefined {
  const { notification, title, body } = event;
  if (!notification) return undefined;
  return {
    ...notification,
    title: localized(title, language) || notification.title,
    body: localized(body, language) || notification.body,
  };
}
