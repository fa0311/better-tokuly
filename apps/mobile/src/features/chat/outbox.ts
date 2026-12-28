import { onlineManager, type QueryClient, useQueryClient } from "@tanstack/react-query";
import { chat, type common, create, media } from "@tokuly/api";
import {
  ATTACHMENT_ASSET_KIND,
  ATTACHMENT_PURPOSE,
  type AttachmentKind,
  afterPosting,
  capabilitiesOf,
  capabilitiesQuery,
  isSecret,
  type OutgoingMessage,
  type OutgoingPlace,
  type OutgoingPoll,
  type PendingState,
  patchConversation,
  placeOf,
  pollOf,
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
import { AssetFailedError } from "@tokuly/core/errors";
import { fromKeptText, toKeptText } from "@tokuly/core/query";
import { payloadOf, SEALED_TYPE, type SealedFile, uploadsOf } from "@tokuly/secret-talk/client";
import { randomUUID } from "expo-crypto";
import { useEffect } from "react";
import { AppState } from "react-native";
import { create as createStore } from "zustand";
import { type LocalFile, newUpload, type UploadState, uploadFile } from "#/features/media/upload";
import { type Account, currentAccount, isActive } from "#/features/session/account";
import { readKeptOutbox, writeKeptOutbox } from "#/features/session/kept";
import { errorMessage } from "#/lib/errors";
import { realtime } from "#/lib/realtime";

import { forgetPicked } from "#/platform/transfer";
import { chatSync, fetchConversation } from "./data";
import type { DiskFile } from "./secret/disk-file";
import { secretTalks } from "./secret/talk";

/** A picture, a video, a voice message or a file waiting to go out with a message. */
export interface OutgoingFile extends LocalFile {
  kind: AttachmentKind;
  width?: number;
  height?: number;
  durationSeconds?: number;
  /** A voice message: its peaks (0-255), for the bubble shown while it is on its way. */
  waveform?: Uint8Array;
  /** Bytes, when the chooser said. */
  size?: number;
  /** How far its upload came: a retry goes on from there. */
  upload?: UploadState;
  /** Set once the server has it. */
  assetId?: string;
  /** In a secret talk instead: the file encrypted, on the disk, and how far its upload came. */
  sealed?: SealedFile<DiskFile>;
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
  account: Account;
  /** It goes into a secret talk, encrypted on this phone; it is never written to the device in the clear. */
  secret?: boolean;
  /** It got no answer and waits to be sent again by itself (`resendWaiting`); until then it can be discarded. */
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
  const item = find(conversationId, clientId);
  // What the pickers and the recorder left in the app's cache of a secret talk's files does not stay.
  if (item?.secret) for (const { uri } of item.files) forgetPicked(uri);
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
    waveform: file.waveform,
    status: media.AssetStatus.READY,
  });
}

/** How a message being sent is drawn: as the message it will become. */
export function previewMessage(
  item: Outgoing,
  me: chat.Person,
): { message: chat.Message; state: PendingState } {
  const drawn = preview(item, item.files.map(localAttachment), me, item.secret);
  return item.waiting ? { ...drawn, state: { status: "waiting" } } : drawn;
}

const queue = new SendQueue();

/** Keeps what became of an upload with its file, so that a retry does not send the bytes again. */
function keep(item: Outgoing, index: number, done: Partial<OutgoingFile>): void {
  const current = find(item.conversationId, item.clientId);
  if (current)
    patch(item.conversationId, item.clientId, {
      files: current.files.map((held, at) => (at === index ? { ...held, ...done } : held)),
    });
}

/** Tells how far a message's files are. */
function progressOf(item: Outgoing): (index: number, fraction: number) => void {
  const loaded = new Array<number>(item.files.length).fill(0);
  return (index, fraction) => {
    loaded[index] = fraction;
    patch(item.conversationId, item.clientId, {
      progress: loaded.reduce((sum, part) => sum + part, 0) / Math.max(1, loaded.length),
    });
  };
}

async function upload(item: Outgoing): Promise<string[]> {
  const report = progressOf(item);
  return Promise.all(
    item.files.map(async (file, index) => {
      if (file.assetId) return file.assetId;
      const asset = await uploadFile(
        item.account,
        ATTACHMENT_PURPOSE[file.kind],
        file.upload ?? newUpload(file),
        {
          // A video may be sent while it is still being transcoded; everything else must be ready.
          until: file.kind === "video" ? "stored" : "ready",
          save: (upload) => keep(item, index, { upload }),
          onProgress: (fraction) => report(index, fraction),
          signal: new AbortController().signal,
        },
      ).catch((error: unknown) => {
        // The server could not use what it got: a retry sends it anew.
        if (error instanceof AssetFailedError) keep(item, index, { upload: undefined });
        throw error;
      });
      keep(item, index, { assetId: asset.id });
      return asset.id;
    }),
  );
}

/**
 * The files of a secret talk's message, one after the other: each is cleaned, encrypted and uploaded,
 * so the server never has what opens it. A retry goes on from what is there: an encrypted file is not
 * encrypted again, and its upload continues where it broke off. `done` gets each once it is encrypted.
 */
async function uploadSealed(
  queryClient: QueryClient,
  item: Outgoing,
  done: SealedFile<DiskFile>[],
): Promise<void> {
  if (item.files.length === 0) return;
  const { api, userId } = item.account;
  const [{ prepareFile }, capabilities] = await Promise.all([
    import("./secret/prepare"),
    queryClient.fetchQuery(capabilitiesQuery(() => api.service(chat.ConversationService))),
  ]);
  const report = progressOf(item);
  for (const [index, file] of item.files.entries()) {
    // Discarded, or the account left, meanwhile.
    if (!find(item.conversationId, item.clientId) || !isActive(item.account)) break;
    let { sealed } = file;
    if (!sealed) {
      const prepared = await prepareFile(file);
      try {
        sealed = await secretTalks.sealFile(
          userId,
          prepared,
          capabilitiesOf(capabilities).maxSecretFileBytes,
        );
      } finally {
        prepared.content.discard?.();
      }
      keep(item, index, { sealed });
    }
    done.push(sealed);
    for (const upload of uploadsOf(sealed)) {
      if (upload.assetId) continue;
      const { bytes } = upload;
      const start = { uri: bytes.uri, name: "file", contentType: SEALED_TYPE, size: bytes.size };
      const asset = await uploadFile(
        item.account,
        media.AssetPurpose.CHAT_SECRET,
        bytes.upload ?? start,
        {
          until: "ready",
          save: (state) => {
            bytes.upload = state;
          },
          // The preview goes first and is small: the bar is the file's.
          onProgress: (fraction) => upload === sealed.file && report(index, fraction),
          signal: new AbortController().signal,
        },
      ).catch((error: unknown) => {
        // The server could not use what it got: a retry sends it anew.
        if (error instanceof AssetFailedError) bytes.upload = undefined;
        throw error;
      });
      upload.assetId = asset.id;
    }
    report(index, 1);
  }
}

/** The encrypted files on this phone go with the message they were made for. */
function dropSealed(files: readonly SealedFile<DiskFile>[]): void {
  for (const { bytes } of files.flatMap(uploadsOf)) bytes.discard();
}

const sealedOf = (item: Outgoing | undefined) =>
  item?.files.flatMap(({ sealed }) => (sealed ? [sealed] : [])) ?? [];

function deliver(
  queryClient: QueryClient,
  conversationId: string,
  clientId: string,
): Promise<void> {
  return queue.run(conversationId, async () => {
    const item = find(conversationId, clientId);
    if (!item) return; // Discarded while it waited.
    // The queue is emptied when its account leaves; whatever outlived that is nobody's to send.
    if (!isActive(item.account)) return settle(conversationId, clientId);
    const sealed: SealedFile<DiskFile>[] = [];
    try {
      if (item.secret) {
        const conversation = readConversation(queryClient, conversationId);
        if (!conversation) throw new Error("the conversation is not loaded");
        const { userId } = item.account;
        await uploadSealed(queryClient, item, sealed);
        if (!find(conversationId, clientId)) return; // Discarded while its files went up.
        if (!isActive(item.account)) return settle(conversationId, clientId);
        const message = await secretTalks.send(
          conversation,
          userId,
          clientId,
          payloadOf(item, sealed),
          sealed,
        );
        if (!isActive(item.account)) return;
        storeCreated(queryClient, message);
        settle(conversationId, clientId);
        return;
      }
      const assetIds = await upload(item);
      if (!find(conversationId, clientId)) return; // Discarded while its files went up.
      // Another account took over while the files went up: nothing is sent in its name.
      if (!isActive(item.account)) return settle(conversationId, clientId);
      const { api } = item.account;
      // The answer to a POV request goes through its own service: it closes the request.
      const { message } = item.povRequestId
        ? await api.service(chat.PovService).answerPov({
            requestId: item.povRequestId,
            attachmentAssetIds: assetIds,
            clientId,
            text: item.text,
          })
        : await api.service(chat.MessageService).sendMessage({
            conversationId,
            clientId,
            text: item.text,
            attachmentAssetIds: assetIds,
            stampId: item.stamp?.id ?? "",
            location: item.location ? placeOf(item.location) : undefined,
            poll: item.poll && pollOf(item.poll),
            replyToMessageId: item.replyTo?.id ?? "",
            viewOnce: item.viewOnce ?? false,
            asGroup: item.asGroup ?? false,
          });
      if (!message) return;
      const viewer = readConversation(queryClient, conversationId)?.viewer;
      const stored = storeCreated(queryClient, message);
      if (stored.missed) void chatSync.pager.catchUp(queryClient, conversationId).catch(() => {});
      storeUpdated(queryClient, message, false);
      patchConversation(queryClient, conversationId, (held) => afterPosting(held, message));
      settle(conversationId, clientId);
      if (sendChangesViewer(viewer))
        void fetchConversation(queryClient, conversationId).catch(() => {});
    } catch (error) {
      const held = find(conversationId, clientId);
      if (!held) return; // Discarded, or the account left, while it was on its way.
      if (!isActive(item.account)) return settle(conversationId, clientId);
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
    } finally {
      // Sent (what this phone keeps of them was moved away), discarded, or the account left.
      if (!find(conversationId, clientId)) dropSealed(sealed);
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
    poll?: OutgoingPoll;
    replyTo?: chat.Message;
    /** The POV request this answers. */
    povRequestId?: string;
    /** Each person opens its one photo or video once. */
    viewOnce?: boolean;
    /** Posted as the anonymous group itself. */
    asGroup?: boolean;
  },
): void {
  const account = currentAccount();
  if (!account) return;
  const conversation = readConversation(queryClient, conversationId);
  const item: Outgoing = {
    clientId: randomUUID(),
    conversationId,
    createdAt: Date.now(),
    text: draft.text,
    files: draft.files ?? [],
    stamp: draft.stamp,
    location: draft.location,
    poll: draft.poll,
    replyTo: draft.replyTo,
    povRequestId: draft.povRequestId,
    viewOnce: draft.viewOnce,
    asGroup: draft.asGroup,
    account,
    secret: conversation !== undefined && isSecret(conversation),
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
  dropSealed(sealedOf(find(item.conversationId, item.clientId)));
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

/** Kept text older than this comes back waiting for the person: sent by itself it would surprise. */
const KEPT_SENDS_ITSELF_MS = 60 * 60 * 1000;

/** The session whose outbox is written to the device, while its screens are up. */
let keptFor: string | null = null;

/** What of an outbox the device keeps: text, a stamp, a place. A file may be gone by the next run. */
function keptText(sessionId: string): string | null {
  const items = Object.values(useOutbox.getState().items)
    .flat()
    .filter(
      (item) => item.account.sessionId === sessionId && item.files.length === 0 && !item.secret,
    )
    .map(
      ({ account: _account, waiting: _waiting, tries: _tries, progress: _progress, ...item }) =>
        item,
    );
  return items.length > 0 ? toKeptText({ version: 1, items }) : null;
}

/** Puts back what the device kept of `account`'s outbox and sends it; older text waits for the person. */
async function restoreOutbox(queryClient: QueryClient, account: Account): Promise<void> {
  const text = await readKeptOutbox(account.sessionId);
  const kept = text
    ? (fromKeptText(text) as { version?: number; items?: OutgoingMessage[] })
    : null;
  if (keptFor !== account.sessionId || kept?.version !== 1 || !Array.isArray(kept.items)) return;
  const now = Date.now();
  for (const held of kept.items) {
    if (typeof held?.clientId !== "string" || typeof held.conversationId !== "string") continue;
    if (find(held.conversationId, held.clientId)) continue;
    const fresh = held.status === "sending" && now - held.createdAt < KEPT_SENDS_ITSELF_MS;
    const item: Outgoing = {
      ...held,
      files: [],
      account,
      status: fresh ? "sending" : "failed",
      progress: 0,
    };
    edit(item.conversationId, (items) =>
      [...items, item].sort((a, b) => a.createdAt - b.createdAt),
    );
    if (fresh) void deliver(queryClient, item.conversationId, item.clientId);
  }
}

/**
 * While someone is signed in: what got no answer goes out again when the network is back and
 * when the app comes back to the front, without anyone tapping "retry"; and text on its way is
 * on the device, so that closing the app does not lose it.
 */
export function useOutboxResend(): void {
  const queryClient = useQueryClient();
  useEffect(() => {
    const account = currentAccount();
    if (!account) return;
    keptFor = account.sessionId;
    let written: string | null | undefined;
    const write = () => {
      if (keptFor !== account.sessionId) return;
      const text = keptText(account.sessionId);
      if (text !== written) writeKeptOutbox(account.sessionId, text);
      written = text;
    };
    let offStore = () => {};
    void restoreOutbox(queryClient, account).then(() => {
      if (keptFor !== account.sessionId) return;
      offStore = useOutbox.subscribe(write);
    });
    return () => {
      offStore();
      if (keptFor === account.sessionId) keptFor = null;
    };
  }, [queryClient]);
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
  // First: an outbox emptied for the next account is not what the device keeps of this one.
  keptFor = null;
  const left = Object.values(useOutbox.getState().items).flat();
  useOutbox.setState({ items: {} });
  queue.clear();
  if (later) clearTimeout(later);
  later = undefined;
  dropSealed(left.flatMap(sealedOf));
}
