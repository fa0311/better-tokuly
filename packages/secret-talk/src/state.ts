import { chat } from "@tokuly/api";
import type {
  Compared,
  Plain,
  SafetyComparison,
  SyncStatus,
  TalkDevice,
  TalkDevices,
} from "./engine";

export type { Compared, Plain, SafetyComparison, TalkDevice, TalkDevices };

export type TalkStatus = SyncStatus | "loading" | "failed";

/**
 * A file of a message, as far as this device has it: `failed` may pass (no connection), `gone` and
 * `damaged` (not what the message says) never do.
 */
export type FileState =
  | { state: "loading" | "gone" | "damaged" }
  | { state: "failed"; trying?: boolean }
  | { state: "shown"; address: string };

/**
 * What the screens of an app read of the secret talks. It holds what messages say, so it stays in
 * memory: no query cache, no kept file.
 */
export interface SecretState {
  /** conversation → message id → what it said. */
  plain: Record<string, Record<string, Plain>>;
  status: Record<string, TalkStatus>;
  /** conversation → the devices that read it; missing until this device is one of them. */
  devices: Record<string, TalkDevices>;
  /** `<message id>/<upload id>` → the file, while something shows it. */
  files: Record<string, FileState>;
  /** conversation → what a group is called, as far as this device knows. */
  names: Record<string, string>;
  /** The names this device keeps were read: one that is not in `names` is not known here. */
  namesRead: boolean;
}

export const noSecrets = (): SecretState => ({
  plain: {},
  status: {},
  devices: {},
  files: {},
  names: {},
  namesRead: false,
});

/**
 * A secret group with the name this device knows for it, as an ordinary one has its own; any other
 * conversation as it is. `unknown` is called for a secret group without one.
 */
export function calledIn(
  names: SecretState["names"],
  conversation: chat.Conversation,
  unknown?: () => void,
): chat.Conversation {
  if (conversation.kind !== chat.ConversationKind.SECRET_GROUP) return conversation;
  const name = names[conversation.id];
  if (name === undefined) unknown?.();
  return name === undefined ? conversation : { ...conversation, name };
}
