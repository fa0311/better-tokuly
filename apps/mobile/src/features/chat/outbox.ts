import { onlineManager, type QueryClient, useQueryClient } from "@tanstack/react-query";
import { chat, type common, create, media } from "@tokuly/api";
import {
  ATTACHMENT_ASSET_KIND,
  ATTACHMENT_PURPOSE,
  type AttachmentKind,
  type OutgoingMessage,
  type OutgoingPlace,
  type PendingState,
  placeOf,
  previewMessage as preview,
  readConversation,
  SEND_TRIES,
  SendQueue,
  sendChangesViewer,
  sendMayPass,
  sendRetryDelay,
  storeCreated,
  storeUpdated,
} from "@tokuly/core/chat";
import { randomUUID } from "expo-crypto";
import { useEffect } from "react";
import { AppState } from "react-native";
import { create as createStore } from "zustand";
import { type Account, currentAccount, isActive } from "#/features/session/account";
import { errorMessage } from "#/lib/errors";
import { realtime } from "#/lib/realtime";
import { type LocalFile, uploadAndProcess, uploadFile } from "#/lib/upload";
import { chatSync, fetchConversation, messageClient } from "./data";

/** A picture, a video, a voice message or a file waiting to go out with a message. */
export interface OutgoingFile extends LocalFile {
  kind: AttachmentKind;
  width?: number;
  height?: number;
  durationSeconds?: number;
  /** Bytes, when the chooser said. */
  size?: number;
  /** Set once the bytes are on the server, so a retry does not send them again. */
  assetId?: string;
}

/**
 * A message on its way to the server. It is drawn in the conversation the
 * moment it is sent and lives here until the server has it. One the server
 * refused waits with "retry" until the person decides; one that got no
 * answer (no network, a server that is away) is sent again by itself.
 */
export interface Outgoing extends OutgoingMessage {
  files: OutgoingFile[];
  /** Who wrote it: its files and the message itself go to that account's server, or nowhere. */
  account: Account | null;
  /** It got no answer and waits to be sent again by itself (`resendWaiting`); drawn as sending. */
  waiting?: boolean;
  /** How often it was sent again by itself while the network was there. */
  tries?: number;
}

export const useOutbox = createStore<{ items: Record<string, Outgoing[]> }>(() => ({ items: {} }));

const NONE: Outgoing[] = [];

export function useOutgoing(conversationId: string): Outgoing[] {
  return useOutbox((state) => state.items[conversationId] ?? NONE);
}

function find(conversationId: string, clientId: string): Outgoing | undefined {
  return useOutbox.getState().items[conversationId]?.find((item) => item.clientId === clientId);
}

function edit(conversationId: string, change: (items: Outgoing[]) => Outgoing[]): void {
  useOutbox.setState((state) => ({
    items: { ...state.items, [conversationId]: change(state.items[conversationId] ?? []) },
  }));
}

function patch(conversationId: string, clientId: string, change: Partial<Outgoing>): void {
  edit(conversationId, (items) =>
    items.map((item) => (item.clientId === clientId ? { ...item, ...change } : item)),
  );
}

/** Drops an outgoing message once the stored one is known (the event can beat the response). */
export function settle(conversationId: string, clientId: string): void {
  edit(conversationId, (items) => items.filter((item) => item.clientId !== clientId));
}

/** The attachment a file will become, as far as the app can tell, to draw it before it is sent. */
export function localAttachment(file: OutgoingFile): media.Attachment {
  const playable = file.kind === "video" || file.kind === "audio";
  return create(media.AttachmentSchema, {
    assetId: file.assetId ?? "",
    kind: ATTACHMENT_ASSET_KIND[file.kind],
    url: file.uri,
    contentType: file.type,
    sizeBytes: BigInt(file.size ?? 0),
    fileName: file.name,
    image:
      file.kind === "image"
        ? { url: file.uri, width: file.width ?? 0, height: file.height ?? 0 }
        : undefined,
    video: playable
      ? {
          durationSeconds: file.durationSeconds ?? 0,
          width: file.width ?? 0,
          height: file.height ?? 0,
          mp4Url: file.kind === "video" ? file.uri : "",
          hasAudio: true,
        }
      : undefined,
    status: media.AssetStatus.READY,
  });
}

/** How a message being sent is drawn: as the message it will become. */
export function previewMessage(
  item: Outgoing,
  me: common.UserSummary,
): { message: chat.Message; state: PendingState } {
  return preview(item, item.files.map(localAttachment), me);
}

const queue = new SendQueue();

async function upload(item: Outgoing): Promise<string[]> {
  const loaded = new Array<number>(item.files.length).fill(0);
  const report = () =>
    patch(item.conversationId, item.clientId, {
      progress: loaded.reduce((sum, part) => sum + part, 0) / Math.max(1, loaded.length),
    });
  return Promise.all(
    item.files.map(async (file, index) => {
      if (file.assetId) return file.assetId;
      const options = {
        api: item.account?.api,
        purpose: ATTACHMENT_PURPOSE[file.kind],
        onProgress: (fraction: number) => {
          loaded[index] = fraction;
          report();
        },
      };
      // A video may be sent while it is still being transcoded; everything else must be ready.
      const asset =
        file.kind === "video"
          ? await uploadFile(file, options)
          : await uploadAndProcess(file, options);
      const current = find(item.conversationId, item.clientId);
      if (current)
        patch(item.conversationId, item.clientId, {
          files: current.files.map((held, at) =>
            at === index ? { ...held, assetId: asset.id } : held,
          ),
        });
      return asset.id;
    }),
  );
}

function deliver(
  queryClient: QueryClient,
  conversationId: string,
  clientId: string,
): Promise<void> {
  return queue.run(conversationId, async () => {
    const item = find(conversationId, clientId);
    if (!item) return; // Discarded while it waited.
    try {
      const assetIds = await upload(item);
      if (!find(conversationId, clientId)) return; // Discarded while its files went up.
      // Another account took over while the files went up: nothing is sent in its name.
      if (item.account && !isActive(item.account)) return settle(conversationId, clientId);
      const client = item.account ? item.account.api.service(chat.MessageService) : messageClient();
      const { message } = await client.sendMessage({
        conversationId,
        clientId,
        text: item.text,
        attachmentAssetIds: assetIds,
        stampId: item.stamp?.id ?? "",
        location: item.location ? placeOf(item.location) : undefined,
        replyToMessageId: item.replyTo?.id ?? "",
      });
      if (!message) return;
      const viewer = readConversation(queryClient, conversationId)?.viewer;
      const stored = storeCreated(queryClient, message);
      if (stored.missed) void chatSync.pager.catchUp(queryClient, conversationId).catch(() => {});
      storeUpdated(queryClient, message, false);
      settle(conversationId, clientId);
      if (sendChangesViewer(viewer))
        void fetchConversation(queryClient, conversationId).catch(() => {});
    } catch (error) {
      const held = find(conversationId, clientId);
      if (!held) return; // Discarded, or the account left, while it was on its way.
      // Nothing answered: it goes out again by itself, when the network is back or a little
      // later. Offline tries are not counted: the phone may stay in a tunnel for long.
      const online = onlineManager.isOnline();
      const tries = (held.tries ?? 0) + (online ? 1 : 0);
      if (sendMayPass(error) && tries <= SEND_TRIES) {
        patch(conversationId, clientId, { waiting: true, tries });
        if (online) resendLater(queryClient, tries);
        return;
      }
      // A message that failed waits for the person; the ones behind it go on.
      patch(conversationId, clientId, {
        waiting: false,
        status: "failed",
        error: errorMessage(error, { namespace: "chat" }),
      });
    }
  });
}

/** Sends a message: it shows up at once and goes to the server in the background. */
export function send(
  queryClient: QueryClient,
  conversationId: string,
  draft: {
    text: string;
    files?: OutgoingFile[];
    stamp?: common.StampRef;
    location?: OutgoingPlace;
    replyTo?: chat.Message;
  },
): void {
  const item: Outgoing = {
    clientId: randomUUID(),
    conversationId,
    createdAt: Date.now(),
    text: draft.text,
    files: draft.files ?? [],
    stamp: draft.stamp,
    location: draft.location,
    replyTo: draft.replyTo,
    account: currentAccount(),
    status: "sending",
    progress: 0,
  };
  edit(conversationId, (items) => [...items, item]);
  realtime().sendTyping(conversationId, false);
  void deliver(queryClient, conversationId, item.clientId);
}

/** Tries a failed message again, with the same idempotency key. */
export function retry(queryClient: QueryClient, item: Outgoing): void {
  patch(item.conversationId, item.clientId, {
    status: "sending",
    error: undefined,
    waiting: false,
    tries: 0,
  });
  void deliver(queryClient, item.conversationId, item.clientId);
}

export function discard(item: Outgoing): void {
  settle(item.conversationId, item.clientId);
}

let later: ReturnType<typeof setTimeout> | undefined;

function resendLater(queryClient: QueryClient, tries: number): void {
  later ??= setTimeout(() => {
    later = undefined;
    resendWaiting(queryClient);
  }, sendRetryDelay(tries));
}

/** Sends again what got no answer, in the order it was written. */
export function resendWaiting(queryClient: QueryClient): void {
  for (const items of Object.values(useOutbox.getState().items))
    for (const item of items) {
      if (!item.waiting) continue;
      patch(item.conversationId, item.clientId, { waiting: false });
      void deliver(queryClient, item.conversationId, item.clientId);
    }
}

/**
 * While someone is signed in: what got no answer goes out again when the network is back and
 * when the app comes back to the front, without anyone tapping "retry".
 */
export function useOutboxResend(): void {
  const queryClient = useQueryClient();
  useEffect(() => {
    const offOnline = onlineManager.subscribe((online) => {
      if (online) resendWaiting(queryClient);
    });
    const appState = AppState.addEventListener("change", (state) => {
      if (state === "active" && onlineManager.isOnline()) resendWaiting(queryClient);
    });
    return () => {
      offOnline();
      appState.remove();
    };
  }, [queryClient]);
}

/** Forgets everything on its way: the account left, and none of it may be sent, or seen, by the next one. */
export function clearOutbox(): void {
  useOutbox.setState({ items: {} });
  queue.clear();
  if (later) clearTimeout(later);
  later = undefined;
}
