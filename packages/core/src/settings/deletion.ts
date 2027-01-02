import { type Timestamp, toMillis } from "@tokuly/api";
import { NOTICEABLE_MS, serverNow } from "../server/clock";

/** What whoever deletes an account is told first, in this order. */
export const DELETION_POINTS = ["grace", "everything", "handle", "elsewhere"] as const;

/** What is said once the signed-in account's was asked for, or taken back. */
export const DELETION_SAID = {
  requested: "data.deletion.requested",
  cancelled: "data.deletion.cancelled",
} as const;

const DAY_MS = 86_400_000;

/**
 * How many days an account has left until it is erased, the one begun counted whole: 30 as soon as a deletion of
 * 30 days was asked for, 1 on the last day. By the server's clock, as far as this device was told it; a difference too
 * small to be told from the way of an answer starts no day more.
 */
export const deletionDaysLeft = (scheduledAt: Timestamp, now = serverNow()): number =>
  Math.max(0, Math.ceil((toMillis(scheduledAt) - now - NOTICEABLE_MS) / DAY_MS));

/** Whether `typed` is the handle of the account to delete: whoever deletes it types it, so that it is the one they mean. */
export const namesAccount = ({ handle }: Pick<Deletion, "handle">, typed: string): boolean =>
  typed.trim().replace(/^@/, "").toLowerCase() === handle.toLowerCase();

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
