/**
 * Secret talks, as the rest of an app's chat calls them. The cryptography (`talks.ts`, with ts-mls)
 * loads only when a secret talk is opened or changes, never with the app: this file must not import
 * it other than as types.
 */
import type { chat } from "@tokuly/api";
import { type OutgoingMessage, personId } from "@tokuly/core/chat";
import type { Payload } from "./payload";
import type { SafetyNumber } from "./safety";
import type { SafetyComparison, SecretState } from "./state";
import type { SecretTalks } from "./talks";

export interface SecretClientOptions {
  /** Loads the cryptography and makes the account's talks; asked again after a failure. */
  open(userId: string): Promise<SecretTalks>;
  /** Changes the state the screens read. */
  change(update: (state: SecretState) => Partial<SecretState>): void;
}

export class SecretClient {
  private current: { userId: string; talks: Promise<SecretTalks> } | undefined;

  constructor(private readonly options: SecretClientOptions) {}

  /** Brings a secret talk up to date; `members` are its two people. */
  sync(conversationId: string, members: string[], myId: string): void {
    void this.talks(myId)
      .then((talks) => talks.sync(conversationId, members))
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

  /** The connection is back: the talks opened since the app started read what they missed. */
  resynchronize(): void {
    void this.current?.talks.then((talks) => talks.resynchronize()).catch(() => {});
  }

  /** Sends a payload; resolves with the stored message. */
  async send(
    conversation: chat.Conversation,
    myId: string,
    clientId: string,
    payload: Payload,
  ): Promise<chat.Message> {
    const talks = await this.talks(myId);
    return talks.send(conversation.id, membersOf(conversation), clientId, payload);
  }

  /**
   * The talk's safety number, for a client whose code does not come from the server. It is handed to
   * the screen that asked and kept nowhere.
   */
  async safety(conversationId: string, myId: string): Promise<SafetyNumber | undefined> {
    return (await this.talks(myId)).safety(conversationId);
  }

  /** Compares the code of the other person's phone with this one's (`SafetyComparison`). */
  async compare(conversationId: string, myId: string, scanned: string): Promise<SafetyComparison> {
    return (await this.talks(myId)).compare(conversationId, scanned);
  }

  /** Lets go of the account's store, so it can be deleted. */
  async close(): Promise<void> {
    const held = this.current;
    this.current = undefined;
    await held?.talks.then((talks) => talks.close()).catch(() => {});
  }

  private talks(userId: string): Promise<SecretTalks> {
    if (this.current?.userId === userId) return this.current.talks;
    void this.close();
    const talks = this.options.open(userId);
    this.current = { userId, talks };
    talks.catch(() => {
      if (this.current?.talks === talks) this.current = undefined;
    });
    return talks;
  }
}

/** The two people of a talk. */
export function membersOf(conversation: chat.Conversation): string[] {
  return conversation.members.map((member) => personId(member) ?? "");
}

/** What a message of a secret talk carries: text or a stamp (its first phase), maybe as a reply. */
export function payloadOf(item: OutgoingMessage & { files: readonly unknown[] }): Payload {
  if (item.files.length > 0 || item.location || item.povRequestId)
    throw new Error("a secret talk carries text and stamps only");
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
  return { t: "text", text: item.text, ...(reply ? { reply } : {}) };
}
