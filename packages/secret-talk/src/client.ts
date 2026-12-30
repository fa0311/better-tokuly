/**
 * Secret talks, as the rest of an app's chat calls them. The cryptography (`talks.ts`, with ts-mls)
 * loads only when a secret talk is opened or changes, never with the app: this file must not import
 * it other than as types.
 */
import type { chat } from "@tokuly/api";
import { isGroup, type OutgoingMessage, personId } from "@tokuly/core/chat";
import { AssetFailedError } from "@tokuly/core/errors";
import type { HeldUpload } from "@tokuly/core/media";
import type { Opened, People, When } from "./engine";
import type { DecryptedFile } from "./evidence";
import type { PreparedFile, SealedFile, SealedUpload, StoredBytes } from "./files";
import type { ExternalPart, MediaItem, Payload } from "./payload";
import type { SafetyNumber } from "./safety";
import type { FileRef } from "./shown-files";
import type { SafetyComparison, SecretState } from "./state";
import type { SecretTalks } from "./talks";
import type { Waiting } from "./waiting";

export type { ExternalPart, FileRef, MediaItem, PreparedFile, SealedFile, SealedUpload, Waiting };

export interface SecretClientOptions<Stored extends StoredBytes = StoredBytes> {
  /** Loads the cryptography and makes the account's talks; asked again after a failure. */
  open(userId: string): Promise<SecretTalks<Stored>>;
  /** Reads what the account's groups are called (`namesIn`), without the cryptography. */
  names(userId: string): Promise<Record<string, string>>;
  /** Changes the state the screens read. */
  change(update: (state: SecretState) => Partial<SecretState>): void;
}

export class SecretClient<Stored extends StoredBytes = StoredBytes> {
  private current: { userId: string; talks: Promise<SecretTalks<Stored>> } | undefined;
  /** The names being read, or read: the store is open for them meanwhile. */
  private named: { userId: string; done: Promise<void> } | undefined;

  constructor(private readonly options: SecretClientOptions<Stored>) {}

  /**
   * Brings a secret talk up to date; `people` as `peopleOf` says them. `inTurn` where every device of
   * the talk was told of the same change, so that one of them brings the group in line.
   */
  sync(conversationId: string, people: People, myId: string, when: When = "now"): void {
    void this.talks(myId)
      .then((talks) => talks.sync(conversationId, people, when))
      .catch((error) => {
        console.error("secret talk: could not load", error);
        this.options.change((state) => ({
          status: { ...state.status, [conversationId]: "failed" },
        }));
      });
  }

  /**
   * A message arrived: read it, when the talk was opened since the app started. One was unsent: what
   * it said leaves this device at once, opened or not (a device that missed it learns when it next
   * syncs).
   */
  messageChanged(message: chat.Message, myId: string): void {
    if (message.deleted)
      void this.talks(myId)
        .then((talks) => talks.forget(message.conversationId, [message.id]))
        .catch((error) => console.error("secret talk: could not drop an unsent message", error));
    else
      void this.current?.talks
        .then((talks) => talks.syncAgain(message.conversationId))
        .catch(() => {});
  }

  /** The person left the talk or was removed: its keys leave this device, opened or not. */
  left(conversationId: string, myId: string): void {
    void this.talks(myId)
      .then((talks) => talks.left(conversationId))
      .catch((error) => console.error("secret talk: could not drop the keys", error));
  }

  /** The connection is back: the talks opened since the app started read what they missed. */
  resynchronize(): void {
    void this.current?.talks.then((talks) => talks.resynchronize()).catch(() => {});
  }

  /**
   * Reads what the account's groups are called, once: a list shows them before any talk is opened.
   * What a talk says meanwhile is newer.
   */
  readNames(myId: string): void {
    if (this.named?.userId === myId) return;
    const open = this.current?.userId === myId ? this.current.talks : undefined;
    const read = open ? open.then((talks) => talks.names()) : this.options.names(myId);
    const named = { userId: myId, done: Promise.resolve() };
    this.named = named;
    named.done = read
      .catch((error): Record<string, string> => {
        console.error("secret talk: could not read the names", error);
        return {};
      })
      .then((names) => {
        if (this.named === named)
          this.options.change((state) => ({
            names: { ...names, ...state.names },
            namesRead: true,
          }));
      });
  }

  /** Gives a group another name; the owner and admins may. */
  async rename(conversationId: string, myId: string, name: string): Promise<void> {
    await (await this.talks(myId)).rename(conversationId, name);
  }

  /** Sends a payload; resolves with the stored message. */
  async send(
    conversation: chat.Conversation,
    myId: string,
    clientId: string,
    payload: Payload,
    files: readonly SealedFile[] = [],
  ): Promise<chat.Message> {
    const talks = await this.talks(myId);
    return talks.send(conversation.id, peopleOf(conversation), clientId, payload, files);
  }

  /**
   * Encrypts a file and its preview, to be uploaded (`uploadsOf`); `limit` is the most a file may
   * have (`maxSecretFileBytes`).
   */
  async sealFile(myId: string, file: PreparedFile, limit: number): Promise<SealedFile<Stored>> {
    return (await this.talks(myId)).sealFile(file, limit);
  }

  /** Keeps a message on its way in the account's store (`./waiting`); answers with its files, which that has now. */
  async keepWaiting<Item>(
    myId: string,
    waiting: Waiting<Item, Stored>,
  ): Promise<SealedFile<Stored>[]> {
    return (await this.talks(myId)).keepWaiting(waiting);
  }

  /** Keeps how far a message on its way is. */
  async noteWaiting<Item>(myId: string, waiting: Waiting<Item, Stored>): Promise<void> {
    await (await this.talks(myId)).noteWaiting(waiting);
  }

  /** The messages an earlier run of the app left on their way. */
  async waiting<Item>(myId: string): Promise<Waiting<Item, Stored>[]> {
    return (await this.talks(myId)).waiting<Item>();
  }

  /** A message on its way is given up: nothing of it stays. */
  async dropWaiting(myId: string, conversationId: string, clientId: string): Promise<void> {
    await (await this.talks(myId)).dropWaiting(conversationId, clientId);
  }

  /** A file of a message is on the screen until `hideFile`: `SecretState.files` says how far it is. */
  async showFile(ref: FileRef, myId: string): Promise<string | undefined> {
    return (await this.talks(myId)).showFile(ref);
  }

  hideFile(ref: FileRef): void {
    void this.current?.talks.then((talks) => talks.hideFile(ref)).catch(() => {});
  }

  /** Tries again a file that failed for now. */
  async retryFile(ref: FileRef, myId: string): Promise<string | undefined> {
    return (await this.talks(myId)).retryFile(ref);
  }

  /** What a message and its edits say, for a report of it (`evidenceOf`). */
  async opened(conversationId: string, messageId: string, myId: string): Promise<Opened[]> {
    return (await this.talks(myId)).opened(conversationId, messageId);
  }

  /** A file of a message, decrypted (`evidenceOf`); none when it is gone or is not what the message says. */
  async readFile(ref: FileRef, myId: string): Promise<DecryptedFile<Stored> | undefined> {
    return (await this.talks(myId)).readFile(ref);
  }

  /**
   * The safety number with another person of the talk, for a client whose code does not come from the server. It is handed to
   * the screen that asked and kept nowhere.
   */
  async safety(
    conversationId: string,
    myId: string,
    person: string,
  ): Promise<SafetyNumber | undefined> {
    return (await this.talks(myId)).safety(conversationId, person);
  }

  /** Compares the code of another member's phone with this one's (`SafetyComparison`). */
  async compare(conversationId: string, myId: string, scanned: string): Promise<SafetyComparison> {
    return (await this.talks(myId)).compare(conversationId, scanned);
  }

  /** Lets go of the account's store, so it can be deleted. */
  async close(): Promise<void> {
    const [held, named] = [this.current, this.named];
    this.current = undefined;
    this.named = undefined;
    await named?.done;
    await held?.talks.then((talks) => talks.close()).catch(() => {});
  }

  private talks(userId: string): Promise<SecretTalks<Stored>> {
    if (this.current?.userId === userId) return this.current.talks;
    const named = this.named?.userId === userId ? this.named : undefined;
    void this.close();
    this.named = named;
    // One at a time has the store open.
    const talks = named
      ? named.done.then(() => this.options.open(userId))
      : this.options.open(userId);
    this.current = { userId, talks };
    talks.catch(() => {
      if (this.current?.talks === talks) this.current = undefined;
    });
    return talks;
  }
}

/** Whose devices a talk is for: its two people, or whoever is in the group. */
export function peopleOf(conversation: chat.Conversation): People {
  if (isGroup(conversation)) return undefined;
  return conversation.members.map((member) => personId(member) ?? "");
}

/** What an encrypted upload is declared as, whatever it holds. */
export const SEALED_TYPE = "application/octet-stream";

/** What of a file goes to the server: its preview first, which is small. */
export const uploadsOf = <Stored extends StoredBytes>({
  file,
  preview,
}: SealedFile<Stored>): SealedUpload<Stored>[] => (preview ? [preview, file] : [file]);

/** How a client sends one encrypted file, going on from `held`; it says how far it came with `save`. */
export type SendSealed<Stored extends StoredBytes> = (
  bytes: Stored,
  how: {
    held: HeldUpload | undefined;
    save(held: HeldUpload): void;
    onProgress(fraction: number): void;
  },
) => Promise<{ id: string }>;

/**
 * Uploads what of an encrypted file is not on the server yet. A try that breaks off leaves how far it
 * came with the file, and the next one goes on from there; what the server could not use is sent anew.
 */
export async function uploadSealed<Stored extends StoredBytes>(
  sealed: SealedFile<Stored>,
  send: SendSealed<Stored>,
  report: (fraction: number) => void,
): Promise<void> {
  for (const upload of uploadsOf(sealed)) {
    if (upload.assetId) continue;
    try {
      const { id } = await send(upload.bytes, {
        held: upload.held,
        save: (held) => {
          upload.held = held;
        },
        // The preview goes first and is small: the bar is the file's.
        onProgress: (fraction) => upload === sealed.file && report(fraction),
      });
      upload.assetId = id;
    } catch (error) {
      if (error instanceof AssetFailedError) upload.held = undefined;
      throw error;
    }
  }
  report(1);
}

/** What a message says of a file, once the server has all of it. */
export function itemOf({ about, file, preview }: SealedFile): MediaItem {
  const placed = ({ part, assetId }: SealedUpload) => {
    if (!assetId) throw new Error("the file is not uploaded");
    return { ...part, url: assetId };
  };
  return { ...about, file: placed(file), ...(preview && { preview: placed(preview) }) };
}

/**
 * What a message of a secret talk carries: text, a stamp, or files with maybe a caption; maybe as a
 * reply. `sealed` are its files, encrypted and uploaded.
 */
export function payloadOf(
  item: OutgoingMessage & { files: readonly unknown[] },
  sealed: readonly SealedFile[] = [],
): Payload {
  if (item.files.length !== sealed.length || item.location || item.povRequestId || item.viewOnce)
    throw new Error("a secret talk does not carry this");
  const reply = item.replyTo?.id;
  if (item.stamp)
    return {
      t: "stamp",
      stamp: {
        id: item.stamp.id,
        packId: item.stamp.packId,
        name: item.stamp.name,
        imageUrl: item.stamp.imageUrl,
        animationUrl: item.stamp.animationUrl,
        format: item.stamp.format,
        width: item.stamp.width,
        height: item.stamp.height,
      },
      ...(reply ? { reply } : {}),
    };
  if (sealed.length > 0)
    return {
      t: "media",
      text: item.text,
      items: sealed.map(itemOf),
      ...(reply ? { reply } : {}),
    };
  return { t: "text", text: item.text, ...(reply ? { reply } : {}) };
}
