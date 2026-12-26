import type { Plain, SafetyComparison, SyncStatus, TalkDevice, TalkDevices } from "./engine";

export type { Plain, SafetyComparison, TalkDevice, TalkDevices };

export type TalkStatus = SyncStatus | "loading" | "failed";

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
}

export const noSecrets = (): SecretState => ({ plain: {}, status: {}, devices: {} });
