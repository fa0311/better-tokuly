import { Code, ConnectError } from "@connectrpc/connect";
import { ERROR_REASON_HEADER, errorReason } from "./errors.js";
import { type VersionMismatch, versionMismatch } from "./version.js";

/**
 * Whether the server still takes this client's version of the API. The first call it refuses for
 * the version, or the realtime connection (`RealtimeClient.onVersionMismatch`), closes the gate:
 * every later call fails here with the same reason and none goes out, since each would be refused.
 * An app shows it in one place (`subscribe`). All the `Api`s an app has for one server share one.
 */
export class VersionGate {
  private refused: VersionMismatch | undefined;
  private readonly listeners = new Set<() => void>();

  /** Which side has to be updated; `undefined` while the two talk. */
  get mismatch(): VersionMismatch | undefined {
    return this.refused;
  }

  /** Calls `listener` when `mismatch` changes; the function it returns stops that. */
  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  close(mismatch: VersionMismatch): void {
    this.set(mismatch);
  }

  /** Lets calls go out again: the person asks whether the server was updated meanwhile. */
  open(): void {
    this.set(undefined);
  }

  /** Closes it when `error` is a refusal for the version. */
  notice(error: unknown): void {
    const mismatch = versionMismatch(errorReason(error));
    if (mismatch) this.close(mismatch);
  }

  /** Throws what the server would answer while it is closed. */
  check(): void {
    if (this.refused)
      throw new ConnectError("another version of the API", Code.FailedPrecondition, {
        [ERROR_REASON_HEADER]: this.refused,
      });
  }

  private set(mismatch: VersionMismatch | undefined): void {
    if (this.refused === mismatch) return;
    this.refused = mismatch;
    for (const listener of [...this.listeners]) listener();
  }
}
