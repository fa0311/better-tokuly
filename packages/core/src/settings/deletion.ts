import type { Timestamp } from "@tokuly/api";

/** What whoever deletes an account is told first, in this order. */
export const DELETION_POINTS = ["grace", "everything", "handle", "elsewhere"] as const;

/** What is said once the signed-in account's was asked for, or taken back. */
export const DELETION_SAID = {
  requested: "data.deletion.requested",
  cancelled: "data.deletion.cancelled",
} as const;

/** What is said about a deletion, in the settings' words or the suspended account's. */
export type DeletionWord =
  | "title"
  | "lead"
  | "start"
  | "scheduled"
  | "scheduledBody"
  | "cancel"
  | "dialogTitle"
  | "dialogLead"
  | `points.${(typeof DELETION_POINTS)[number]}`
  | "reason"
  | "reasonPlaceholder"
  | "typeHandle"
  | "keep"
  | "confirm";

/**
 * The deletion of one account, for what shows it and asks for it: the signed-in account's in the settings, or a
 * suspended one's, which has no session and words of its own.
 */
export interface Deletion {
  handle: string;
  /** The password is asked for. */
  hasPassword: boolean;
  /** When the account is erased, once that was asked for. */
  scheduledAt: Timestamp | undefined;
  word(key: DeletionWord, values?: Record<string, string | number>): string;
  /** Whose `errors` say why the server refused. */
  errors: "settings" | "decisions";
  /** Asks for it; not `true` where another account took this one's place meanwhile, and nothing is to be said. */
  ask(given: { currentPassword: string; reason: string }): Promise<boolean | undefined>;
  /** Takes it back; as `ask`. */
  keep(): Promise<boolean | undefined>;
  /** Says what was done, where the page itself does not. */
  say?(done: keyof typeof DELETION_SAID): void;
}
