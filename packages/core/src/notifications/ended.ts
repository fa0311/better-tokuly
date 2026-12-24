/**
 * Whether a notification that is on the screen tells of something that is gone
 * by now (a message that disappeared): its push said until when
 * (`shown_until`, seconds; a string from FCM). An entry of its own
 * (`@tokuly/core/notifications/ended`): the web's service worker reads it too.
 */
export function hasEnded(data: unknown, nowMs: number): boolean {
  const until = Number((data as { shown_until?: unknown } | null | undefined)?.shown_until);
  return Number.isFinite(until) && until > 0 && until * 1000 <= nowMs;
}
