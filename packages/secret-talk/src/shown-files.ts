/**
 * The files of secret talks that are on the screen, each at an address of this device that the
 * screens can draw or play (an object URL, a file of the app). An address is made when something
 * first shows the file and let go when nothing does any more: the most recent stay, up to
 * `KEEP_BYTES`, so scrolling back does not decrypt the same previews again.
 */
import { UnreadableFile } from "./files";
import type { ExternalPart } from "./payload";
import type { FileState, SecretState } from "./state";

/** What files nothing shows may take, together. */
const KEEP_BYTES = 32 * 1024 * 1024;

/** One file of one message. */
export interface FileRef {
  conversationId: string;
  messageId: string;
  assetId: string;
}

/** A file that is being decrypted: it is one only when the stream ends well (`openFile`). */
export interface OpenedFile {
  content: ReadableStream<Uint8Array>;
  part: ExternalPart;
}

export interface ShownFilesOptions {
  /** The file as it is decrypted, from what the engine has or gets. */
  open(ref: FileRef): Promise<OpenedFile>;
  /** Puts all of a file where the screens can read it; when it breaks off, nothing of it stays. */
  address(content: ReadableStream<Uint8Array>, part: ExternalPart): Promise<string>;
  release(address: string): void;
  change(update: (state: SecretState) => Partial<SecretState>): void;
}

interface Entry {
  ref: FileRef;
  users: number;
  bytes: number;
  address?: string;
  /** Under way, or how it ended; missing after a failure that may pass. */
  loading?: Promise<string | undefined>;
  /** It did not come: that stays said, `trying`, until the next try has an answer. */
  failed?: boolean;
}

const keyOf = ({ messageId, assetId }: FileRef) => `${messageId}/${assetId}`;

export class ShownFiles {
  /** The least recently shown first. */
  private readonly entries = new Map<string, Entry>();

  constructor(private readonly options: ShownFilesOptions) {}

  /** Something shows the file from here on, until `hide`; its address, when there is one to have. */
  show(ref: FileRef): Promise<string | undefined> {
    const entry = this.entryOf(ref);
    entry.users += 1;
    return this.load(entry);
  }

  hide(ref: FileRef): void {
    const entry = this.entries.get(keyOf(ref));
    if (!entry) return;
    entry.users = Math.max(0, entry.users - 1);
    // Nobody looks at the failure any more: opened anew, the file loads.
    if (entry.users === 0) entry.failed = false;
    this.trim();
  }

  /** Tries again what failed, unless it can never be shown. */
  retry(ref: FileRef): Promise<string | undefined> {
    return this.load(this.entryOf(ref));
  }

  /** Tries again everything on the screen that failed: the connection is back. */
  retryAll(): void {
    for (const entry of this.entries.values()) if (entry.users > 0) void this.load(entry);
  }

  /** A file this device has just sent, so that its message does not wait for it. */
  async remember(ref: FileRef): Promise<void> {
    await this.load(this.entryOf(ref));
  }

  /** Messages are gone: their files are shown no more. */
  forget(messageIds: readonly string[]): void {
    for (const entry of [...this.entries.values()])
      if (messageIds.includes(entry.ref.messageId)) this.drop(entry);
  }

  /** Lets go of what nothing shows, instead of keeping it for the next look. */
  dropHidden(): void {
    this.trim(0);
  }

  close(): void {
    for (const entry of [...this.entries.values()]) this.drop(entry);
  }

  private entryOf(ref: FileRef): Entry {
    const key = keyOf(ref);
    const entry = this.entries.get(key) ?? { ref, users: 0, bytes: 0 };
    this.entries.delete(key);
    this.entries.set(key, entry);
    return entry;
  }

  private load(entry: Entry): Promise<string | undefined> {
    if (entry.loading) return entry.loading;
    this.tell(entry, entry.failed ? { state: "failed", trying: true } : { state: "loading" });
    entry.loading = this.options
      .open(entry.ref)
      .then((opened) => this.put(entry, opened))
      .catch((error) => {
        if (error instanceof UnreadableFile) this.tell(entry, { state: error.why });
        else {
          console.error("secret talk: a file could not be read", error);
          entry.loading = undefined;
          entry.failed = entry.users > 0;
          this.tell(entry, { state: "failed" });
        }
        return undefined;
      });
    return entry.loading;
  }

  private async put(entry: Entry, { content, part }: OpenedFile): Promise<string | undefined> {
    const address = await this.options.address(content, part);
    // Unsent, signed out, or shown no longer meanwhile.
    if (this.entries.get(keyOf(entry.ref)) !== entry) {
      this.options.release(address);
      return undefined;
    }
    entry.address = address;
    entry.failed = false;
    entry.bytes = part.size;
    this.tell(entry, { state: "shown", address });
    this.trim();
    return address;
  }

  private trim(keep = KEEP_BYTES): void {
    const unused = [...this.entries.values()].filter((entry) => entry.users === 0 && entry.address);
    let bytes = unused.reduce((sum, entry) => sum + entry.bytes, 0);
    for (const entry of unused) {
      if (bytes <= keep) return;
      bytes -= entry.bytes;
      this.drop(entry);
    }
  }

  private drop(entry: Entry): void {
    const key = keyOf(entry.ref);
    this.entries.delete(key);
    if (entry.address) this.options.release(entry.address);
    this.options.change((state) => {
      const { [key]: _gone, ...files } = state.files;
      return { files };
    });
  }

  private tell(entry: Entry, file: FileState): void {
    const key = keyOf(entry.ref);
    if (this.entries.get(key) !== entry) return;
    this.options.change((state) => ({ files: { ...state.files, [key]: file } }));
  }
}
