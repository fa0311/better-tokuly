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
 * A file of a message, as far as this device has it: `failed` may pass (no connection), `unreadable`
 * never does (it is gone, or not what the message says).
 */
export type FileState =
  { state: "loading" | "failed" | "unreadable" } | { state: "shown"; address: string };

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
}

export const noSecrets = (): SecretState => ({ plain: {}, status: {}, devices: {}, files: {} });
