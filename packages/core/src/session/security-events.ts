/** Every kind the server writes; `security-events.test.ts` keeps the list and the words complete. */
export const EVENT_EMOJI: Record<string, string> = {
  SIGN_UP: "🎉",
  SIGN_IN: "🚪",
  ACCOUNT_SWITCHED: "🚪",
  WEB_SIGN_IN_FROM_APP: "🌐",
  SIGN_IN_FAILED: "⚠️",
  SIGN_OUT: "👋",
  PASSWORD_CHANGED: "🔑",
  PASSWORD_RESET: "🔑",
  EMAIL_CHANGED: "✉️",
  EMAIL_CHANGE_REVERTED: "✉️",
  PASSKEY_ADDED: "🗝️",
  PASSKEY_REMOVED: "🗝️",
  TOTP_ENABLED: "🛡️",
  TOTP_DISABLED: "🛡️",
  RECOVERY_CODE_USED: "🧯",
  RECOVERY_CODES_REVOKED: "🧯",
  SESSION_REVOKED: "📴",
  DEVICE_LOGIN_APPROVED: "📲",
  DEVICE_LOGIN_DENIED: "🚫",
  DELETION_REQUESTED: "🗑️",
  DELETION_CANCELLED: "↩️",
  REFRESH_TOKEN_REUSE: "🚨",
  APP_AUTHORIZED: "🔗",
  APP_ACCESS_REVOKED: "✂️",
  APP_SECRET_ROTATED: "🔄",
  API_TOKEN_CREATED: "🎫",
  API_TOKEN_REVOKED: "🎫",
  BOT_TOKEN_CREATED: "🤖",
  BOT_TRANSFER_ACCEPTED: "🤖",
  ACCOUNT_MOVED: "🚚",
  ACCOUNT_MOVE_UNDONE: "↩️",
};

const SUSPICIOUS = new Set(["SIGN_IN_FAILED", "REFRESH_TOKEN_REUSE"]);

/** The emoji of a security log entry, by its kind; its words are `settings:security.log.types.<TYPE>`. */
export function securityEventEmoji(type: string): string {
  return EVENT_EMOJI[type] ?? "📝";
}

/** Whether the entry is worth a second look: someone else may be at the account. */
export function isSuspiciousEvent(type: string): boolean {
  return SUSPICIOUS.has(type);
}
