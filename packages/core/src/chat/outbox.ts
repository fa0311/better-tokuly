import type { QueryClient } from "@tanstack/query-core";
import type { chat } from "@tokuly/api";
import type { ClientSource } from "../query";
import { patchConversation, readConversation } from "./conversation-cache";
import { storeUpdated } from "./message-cache";
import { isSecret } from "./model";
import {
  type OutgoingMessage,
  placeOf,
  pollOf,
  SEND_TRIES,
  SendQueue,
  sendChangesViewer,
  sendMayPass,
  sendRetryDelay,
} from "./outgoing";
import { afterPosting } from "./posting";

/**
 * Messages on their way to the server. One appears in its conversation the moment it is sent and lives
 * here until the server has it. One the server refused waits with "retry" until the person decides; one
 * that got no answer (no network, a server that is away) is sent again by itself. The order they go out
 * in, what becomes of each and what the conversation holds afterwards are here; each app keeps the items
 * in a store of its own and brings how a file is uploaded (`OutboxHost`).
 */

/** A message on its way, with the files it carries as the app holds them. */
export interface Queued<File> extends OutgoingMessage {
  files: File[];
}

/** What a person sends: the rest of an outgoing message is the outbox's. */
export type Draft<File> = Pick<OutgoingMessage, "text"> &
  Partial<
    Pick<
      Queued<File>,
      "stamp" | "files" | "location" | "poll" | "replyTo" | "povRequestId" | "viewOnce" | "asGroup"
    >
  >;

function isSecretHere(queryClient: QueryClient, conversationId: string): boolean {
  const conversation = readConversation(queryClient, conversationId);
  return conversation !== undefined && isSecret(conversation);
}

/** A message as it enters the outbox. */
const queued = <File>(
  queryClient: QueryClient,
  conversationId: string,
  clientId: string,
  draft: Draft<File>,
): Queued<File> => ({
  clientId,
  conversationId,
  createdAt: Date.now(),
  text: draft.text,
  stamp: draft.stamp,
  files: draft.files ?? [],
  location: draft.location,
  poll: draft.poll,
  replyTo: draft.replyTo,
  povRequestId: draft.povRequestId,
  viewOnce: draft.viewOnce,
  asGroup: draft.asGroup,
  secret: isSecretHere(queryClient, conversationId),
  status: "sending",
  progress: 0,
});

/** conversation → messages being sent, oldest first. */
export type OutboxItems<Item> = Record<string, Item[]>;

/**
 * How a message left the outbox: the server has it (its files may still be drawn for a moment), the
 * person gave it up, or its account left with it still to send.
 */
export type Left = "sent" | "discarded" | "away";

/** What one delivery tells the outbox about the files it takes up. */
export interface Delivery<File> {
  /** Keeps what became of a file with it, so that a retry does not do it again. */
  keep(index: number, done: Partial<File>): void;
  /** How far a file is, 0..1. */
  report(index: number, fraction: number): void;
  /** Whether the message is still to be sent: not discarded, its account still the one in use. */
  wanted(): boolean;
}

export interface OutboxHost<File, Item extends Queued<File>> {
  newId(): string;
  /** What the app holds with a message it sends; nothing when nobody is signed in. */
  begin(message: Queued<File>): Item | undefined;
  /**
   * Puts what a new message carries where it outlives this run of the app; the delivery waits for it. A
   * client that keeps nothing has none.
   */
  hold?(queryClient: QueryClient, item: Item, delivery: Delivery<File>): Promise<void>;
  items(): OutboxItems<Item>;
  change(change: (items: OutboxItems<Item>) => OutboxItems<Item>): void;
  /** Whether whoever wrote it is still the account in use: it is sent as them, or not at all. */
  mine(item: Item): boolean;
  messages(item: Item): ReturnType<ClientSource<typeof chat.MessageService>>;
  povs(item: Item): ReturnType<ClientSource<typeof chat.PovService>>;
  /** Uploads the files that are not up yet and returns the assets of all, in their order. */
  upload(item: Item, delivery: Delivery<File>): Promise<string[]>;
  /** Encrypts, uploads and sends a secret talk's message; nothing when it was no longer wanted. */
  sendSealed(
    queryClient: QueryClient,
    item: Item,
    conversation: chat.Conversation,
    delivery: Delivery<File>,
  ): Promise<chat.Message | undefined>;
  /** Bytes, where they are known: a large file counts for more of the progress. */
  sizeOf(file: File): number | undefined;
  /** Stores a message the server answered with, and has what was missed before it read. */
  store(queryClient: QueryClient, message: chat.Message): void;
  readAgain(queryClient: QueryClient, conversationId: string): Promise<unknown>;
  stopTyping(conversationId: string): void;
  online(): boolean;
  errorText(error: unknown): string;
  left(item: Item, how: Left): void;
}

export class Outbox<File, Item extends Queued<File>> {
  private readonly queue = new SendQueue();
  private later: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly host: OutboxHost<File, Item>) {}

  find(conversationId: string, clientId: string): Item | undefined {
    return this.host.items()[conversationId]?.find((item) => item.clientId === clientId);
  }

  /** A message shows up in its conversation at once and goes to the server in the background. */
  readonly send = (queryClient: QueryClient, conversationId: string, draft: Draft<File>): void => {
    const item = this.host.begin(queued(queryClient, conversationId, this.host.newId(), draft));
    if (!item) return;
    this.add(item);
    // Before the message: whoever reads it sees it arrive, not somebody who goes on typing.
    this.host.stopTyping(item.conversationId);
    void this.deliver(queryClient, item, this.host.hold?.(queryClient, item, this.delivery(item)));
  };

  /** Puts back a message an earlier run of the app left, at its place; it goes out if it is still `sending`. */
  restore(queryClient: QueryClient, item: Item): void {
    if (this.find(item.conversationId, item.clientId)) return;
    this.add(item);
    if (item.status === "sending") void this.deliver(queryClient, item);
  }

  /** Tries a message again, with the same idempotency key. */
  readonly retry = (queryClient: QueryClient, item: Item): void => {
    this.patch(item, { status: "sending", error: undefined, waiting: false, tries: 0 });
    void this.deliver(queryClient, item);
  };

  /** Gives up on a message that is not on the server. */
  readonly discard = (item: Item): void => {
    this.remove(item.conversationId, item.clientId, "discarded");
  };

  /** The server has it (its event can beat the answer): it leaves the outbox. */
  readonly settle = (conversationId: string, clientId: string): void => {
    this.remove(conversationId, clientId, "sent");
  };

  /** Sends again what got no answer, in the order it was written. */
  readonly resendWaiting = (queryClient: QueryClient): void => {
    for (const item of Object.values(this.host.items()).flat()) {
      if (!item.waiting) continue;
      this.patch(item, { waiting: false });
      void this.deliver(queryClient, item);
    }
  };

  /** Forgets everything on its way: the account left, and none of it may be sent, or seen, by the next one. */
  readonly clear = (): void => {
    const items = Object.values(this.host.items()).flat();
    this.host.change(() => ({}));
    this.queue.clear();
    clearTimeout(this.later);
    this.later = undefined;
    for (const item of items) this.host.left(item, "away");
  };

  private add(item: Item): void {
    this.edit(item.conversationId, (items) =>
      [...items, item].sort((a, b) => a.createdAt - b.createdAt),
    );
  }

  private edit(conversationId: string, change: (items: Item[]) => Item[]): void {
    this.host.change((items) => ({
      ...items,
      [conversationId]: change(items[conversationId] ?? []),
    }));
  }

  private patch(
    { conversationId, clientId }: Pick<Item, "conversationId" | "clientId">,
    change: Partial<Queued<File>>,
  ): void {
    this.edit(conversationId, (items) =>
      items.map((item) => (item.clientId === clientId ? { ...item, ...change } : item)),
    );
  }

  private remove(conversationId: string, clientId: string, how: Left): void {
    const item = this.find(conversationId, clientId);
    if (!item) return;
    this.edit(conversationId, (items) => items.filter((held) => held.clientId !== clientId));
    this.host.left(item, how);
  }

  private delivery(item: Item): Delivery<File> {
    const sizes = item.files.map((file) => this.host.sizeOf(file));
    // A file whose size is not known counts as much as any other.
    const weights = sizes.every((size) => size !== undefined) ? sizes : sizes.map(() => 1);
    const total = weights.reduce((sum, weight) => sum + weight, 0) || 1;
    const loaded = weights.map(() => 0);
    return {
      keep: (index, done) => {
        const files = this.find(item.conversationId, item.clientId)?.files;
        if (files)
          this.patch(item, {
            files: files.map((held, at) => (at === index ? { ...held, ...done } : held)),
          });
      },
      report: (index, fraction) => {
        loaded[index] = fraction * (weights[index] ?? 0);
        const progress = loaded.reduce((sum, part) => sum + part, 0) / total;
        this.patch(item, { progress: Math.min(1, progress) });
      },
      wanted: () =>
        this.find(item.conversationId, item.clientId) !== undefined && this.host.mine(item),
    };
  }

  /**
   * Takes one message to the server: its files first, then the message. The whole of it waits its turn in
   * the conversation's queue, so what was written first arrives first, even when it carries a photo and
   * the next one is text.
   */
  private deliver(
    queryClient: QueryClient,
    { conversationId, clientId }: Pick<Item, "conversationId" | "clientId">,
    held?: Promise<void>,
  ): Promise<void> {
    // What it says when it fails is the delivery's to handle, whose turn may be long after.
    const ready = held?.then(
      () => undefined,
      (error: unknown) => ({ error }),
    );
    return this.queue.run(conversationId, async () => {
      const failed = await ready;
      const item = this.find(conversationId, clientId);
      // Discarded while it waited.
      if (!item) return;
      const delivery = this.delivery(item);
      let message: chat.Message | undefined;
      try {
        if (failed) throw failed.error;
        if (delivery.wanted()) message = await this.post(queryClient, item, delivery);
      } catch (error) {
        this.failed(queryClient, item, error);
        return;
      }
      if (!this.host.mine(item)) return this.remove(conversationId, clientId, "away");
      if (!message) return;
      // The server has it from here on: whatever goes wrong with showing it, it is not sent again.
      try {
        if (item.secret) this.host.store(queryClient, message);
        else this.stored(queryClient, conversationId, message);
      } finally {
        this.settle(conversationId, clientId);
      }
    });
  }

  /** The message as the server answered with it; nothing when it was no longer wanted once its files were up. */
  private async post(
    queryClient: QueryClient,
    item: Item,
    delivery: Delivery<File>,
  ): Promise<chat.Message | undefined> {
    const { conversationId, clientId, text } = item;
    if (item.secret) {
      // One an earlier run left may be the first this one hears of its talk.
      if (!readConversation(queryClient, conversationId))
        await this.host.readAgain(queryClient, conversationId);
      const conversation = readConversation(queryClient, conversationId);
      if (!conversation) throw new Error("the conversation is not loaded");
      return this.host.sendSealed(queryClient, item, conversation, delivery);
    }
    const attachmentAssetIds = await this.host.upload(item, delivery);
    if (!delivery.wanted()) return undefined;
    // The answer to a POV request goes through its own service: it closes the request.
    const { message } = item.povRequestId
      ? await this.host
          .povs(item)
          .answerPov({ requestId: item.povRequestId, attachmentAssetIds, clientId, text })
      : await this.host.messages(item).sendMessage({
          conversationId,
          clientId,
          text,
          attachmentAssetIds,
          stampId: item.stamp?.id ?? "",
          location: item.location ? placeOf(item.location) : undefined,
          poll: item.poll && pollOf(item.poll),
          replyToMessageId: item.replyTo?.id ?? "",
          viewOnce: item.viewOnce ?? false,
          asGroup: item.asGroup ?? false,
        });
    return message;
  }

  private stored(queryClient: QueryClient, conversationId: string, message: chat.Message): void {
    const before = readConversation(queryClient, conversationId)?.viewer;
    this.host.store(queryClient, message);
    storeUpdated(queryClient, message, false);
    patchConversation(queryClient, conversationId, (held) => afterPosting(held, message));
    if (sendChangesViewer(before))
      void this.host.readAgain(queryClient, conversationId).catch(() => {});
  }

  private failed(queryClient: QueryClient, item: Item, error: unknown): void {
    const held = this.find(item.conversationId, item.clientId);
    // Discarded while it was on its way.
    if (!held) return;
    if (!this.host.mine(item)) {
      this.remove(item.conversationId, item.clientId, "away");
      return;
    }
    // Nothing answered: it goes out again by itself, when the network is back or a little later.
    // Tries without a network are not counted: somebody may stay in a tunnel for long.
    const online = this.host.online();
    const tries = (held.tries ?? 0) + (online ? 1 : 0);
    if (sendMayPass(error) && tries <= SEND_TRIES) {
      this.patch(item, { waiting: true, tries });
      if (online) this.resendLater(queryClient, tries);
      return;
    }
    // One that failed waits for the person; the ones behind it go on.
    this.patch(item, { waiting: false, status: "failed", error: this.host.errorText(error) });
  }

  private resendLater(queryClient: QueryClient, tries: number): void {
    this.later ??= setTimeout(() => {
      this.later = undefined;
      this.resendWaiting(queryClient);
    }, sendRetryDelay(tries));
  }
}
