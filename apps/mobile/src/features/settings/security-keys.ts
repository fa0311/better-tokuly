export const securityKeys = {
  sessions: ["identity", "sessions"] as const,
  passkeys: ["identity", "passkeys"] as const,
  /** Whether this build of the app can make passkeys. */
  makesPasskeys: ["identity", "makes-passkeys"] as const,
  /** The security log, its latest entries and all of it. */
  events: ["identity", "security-events"] as const,
};
