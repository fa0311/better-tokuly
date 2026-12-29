import { hasEnded } from "@tokuly/core/notifications/ended";
import * as Notifications from "expo-notifications";
import * as TaskManager from "expo-task-manager";
import { Platform } from "react-native";

/**
 * The device's side of notifications (`expo-notifications`, the OS's own
 * push services: FCM on Android, APNs on iOS — no Expo push service): the
 * permission, the device token, Android's channels, the icon badge, and
 * what a tap on a notification carries.
 */

export type PushPermission = "granted" | "denied" | "undetermined";

function permissionOf(status: Notifications.NotificationPermissionsStatus): PushPermission {
  if (status.granted) return "granted";
  // iOS: provisional ("delivered quietly") counts as allowed.
  if (status.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL) return "granted";
  return status.canAskAgain ? "undetermined" : "denied";
}

export async function readPushPermission(): Promise<PushPermission> {
  return permissionOf(await Notifications.getPermissionsAsync());
}

/** Asks the OS (Android 13+, iOS); answers at once when it was decided before. */
export async function askPushPermission(): Promise<PushPermission> {
  return permissionOf(
    await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowBadge: true, allowSound: true },
    }),
  );
}

/** The token the OS push service knows this install by. Throws when the build has no push set up. */
export async function devicePushToken(): Promise<{ platform: "ios" | "android"; token: string }> {
  const { type, data } = await Notifications.getDevicePushTokenAsync();
  if (type !== "ios" && type !== "android") throw new Error(`no native push on ${type}`);
  return { platform: type, token: String(data) };
}

/** Called when the OS hands out a new token (it may rotate one at any time). */
export function onPushTokenChange(listener: () => void): () => void {
  const subscription = Notifications.addPushTokenListener(() => listener());
  return () => subscription.remove();
}

/**
 * Throws the device token away: the push service stops delivering to it,
 * whoever registered it. The last resort when the server could not be told
 * that an account left this device.
 */
export async function dropDevicePushToken(): Promise<void> {
  await Notifications.unregisterForNotificationsAsync();
}

/** Takes the notifications of an account that left off the screen, and its count off the icon. */
export async function clearPresented(): Promise<void> {
  await Notifications.dismissAllNotificationsAsync();
  await Notifications.setBadgeCountAsync(0);
}

export async function setIconBadge(count: number): Promise<void> {
  await Notifications.setBadgeCountAsync(Math.max(0, count));
}

/**
 * Android shows a notification in the channel the server names: one per
 * notification category. Channels keep the device's lock-screen rule
 * (PRIVATE: content hidden on a secure lock screen when the person chose
 * that in the system settings); how much the payload carries at all is the
 * account's preview setting, applied by the server.
 */
export async function prepareChannels(names: Record<string, string>): Promise<void> {
  if (Platform.OS !== "android") return;
  await Promise.all(
    Object.entries(names).map(([id, name]) =>
      Notifications.setNotificationChannelAsync(id, {
        name,
        importance:
          id === "chat"
            ? Notifications.AndroidImportance.HIGH
            : Notifications.AndroidImportance.DEFAULT,
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
        showBadge: true,
      }),
    ),
  );
}

/** What the server put beside a notification to route a tap (`path`, `notification_id`). */
export interface PushTap {
  key: string;
  /** The notification's kind (`community.reply`): some kinds' paths lead elsewhere in the app. */
  kind: string;
  path: string;
  notificationId: string;
}

function tapOf(response: Notifications.NotificationResponse): PushTap {
  const content = response.notification.request.content;
  // FCM puts the data block in `data`; APNs keeps the routing keys at the top of the payload, which iOS also hands over as `data`.
  const data = (content.data ?? {}) as Record<string, unknown>;
  return {
    key: response.notification.request.identifier,
    kind: typeof data.kind === "string" ? data.kind : "",
    path: typeof data.path === "string" ? data.path : "",
    notificationId: typeof data.notification_id === "string" ? data.notification_id : "",
  };
}

/** Taps on notifications: the one that opened the app (if any), then each new one. */
export function onPushTap(listener: (tap: PushTap) => void): () => void {
  const opened = Notifications.getLastNotificationResponse();
  if (opened) listener(tapOf(opened));
  const subscription = Notifications.addNotificationResponseReceivedListener((response) =>
    listener(tapOf(response)),
  );
  return () => subscription.remove();
}

/** Forgets the tap that opened the app, so a later start (another account) does not follow it again. */
export function forgetOpeningTap(): void {
  Notifications.clearLastNotificationResponse();
}

/**
 * How a notification that arrives while the app is open is shown: with a banner and its sound,
 * less what `how` says the app does itself (the conversation it is about is open, a toast says it).
 */
export function showWhileOpen(
  how: (push: {
    kind: string;
    path: string;
    notificationId: string;
  }) => Promise<{ banner: boolean; sound: boolean }>,
): void {
  Notifications.setNotificationHandler({
    handleNotification: async (notification) => {
      const data = (notification.request.content.data ?? {}) as Record<string, unknown>;
      const text = (value: unknown) => (typeof value === "string" ? value : "");
      const { banner, sound } =
        TAKE_DOWN in data
          ? { banner: false, sound: false }
          : await how({
              kind: text(data.kind),
              path: text(data.path),
              notificationId: text(data.notification_id),
            });
      return {
        shouldShowBanner: banner,
        shouldShowList: banner,
        shouldPlaySound: sound,
        shouldSetBadge: !(TAKE_DOWN in data),
      };
    },
  });
}

export interface LocalReminder {
  title: string;
  body: string;
  /** Where a tap leads, like a push's `path`. */
  path: string;
  /** Android channel: one of the notification categories. */
  channel: string;
}

/**
 * Shows `reminder` in `seconds` unless cancelled first; a reminder with the
 * same `id` replaces the one before it. Only when notifications are allowed:
 * a reminder never asks for the permission.
 */
export async function scheduleReminder(
  id: string,
  reminder: LocalReminder,
  seconds: number,
): Promise<void> {
  if ((await readPushPermission()) !== "granted") return;
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title: reminder.title, body: reminder.body, data: { path: reminder.path } },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.max(1, Math.round(seconds)),
      channelId: reminder.channel,
    },
  });
}

/** Takes back a reminder, scheduled or already shown. */
export async function cancelReminder(id: string): Promise<void> {
  await Promise.all([
    Notifications.cancelScheduledNotificationAsync(id),
    Notifications.dismissNotificationAsync(id),
  ]);
}

/** How a push of the server's that only takes a notification down names itself in its data. */
const TAKE_DOWN = "take_down";

/**
 * Follows a push that takes a notification down (Android: the server names it
 * by the tag it was shown under). One shown after the push was sent is a newer
 * one in the same place, and stays.
 */
export async function onTakeDownPush(data: Record<string, unknown>): Promise<void> {
  const tag = data[TAKE_DOWN];
  if (typeof tag !== "string" || !tag) return;
  const sentAt = Number(data.sent_at) * 1000;
  for (const { date, request } of await Notifications.getPresentedNotificationsAsync()) {
    // The system's own (shown while the app was not open) are named by an address with the tag in it.
    const named = request.identifier === tag || tagOf(request.identifier) === tag;
    if (named && !(date > sentAt)) await Notifications.dismissNotificationAsync(request.identifier);
  }
}

function tagOf(identifier: string): string | null {
  const [, query] = identifier.split("?");
  return query === undefined ? null : new URLSearchParams(query).get("tag");
}

/** Takes down what tells of something that is gone by now, where the notification says when that is. */
export async function dismissEnded(nowMs: number): Promise<void> {
  for (const { request } of await Notifications.getPresentedNotificationsAsync())
    if (hasEnded(request.content.data, nowMs))
      await Notifications.dismissNotificationAsync(request.identifier);
}

/** Shows `notice` now; one with the same `id` replaces it. */
export async function showNotice(id: string, notice: LocalReminder): Promise<void> {
  if ((await readPushPermission()) !== "granted") return;
  await Notifications.scheduleNotificationAsync({
    identifier: id,
    content: { title: notice.title, body: notice.body, data: { path: notice.path } },
    trigger: { channelId: notice.channel },
  });
}

const PUSH_TASK = "tokuly-push";

/**
 * Follows the pushes that take a notification down, and runs `handler` with the
 * data of every push that reaches the app's code: a data-only message, which
 * Android hands over even while the app is closed
 * (it starts the app's JavaScript without a screen for it). Defined when the
 * bundle loads, before anything else needs to run.
 */
export function defineBackgroundPushTask(
  handler: (data: Record<string, unknown>) => Promise<void>,
): void {
  TaskManager.defineTask<Notifications.NotificationTaskPayload>(PUSH_TASK, async ({ data }) => {
    // A tap on a notification's action also comes here; those are not pushes.
    if (!data || "actionIdentifier" in data) return;
    await Promise.all([onTakeDownPush(data.data), handler(data.data)]);
  });
  void Notifications.registerTaskAsync(PUSH_TASK).catch(() => {});
}
