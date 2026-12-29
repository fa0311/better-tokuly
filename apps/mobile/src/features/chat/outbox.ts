import { onlineManager, type QueryClient, useQueryClient } from "@tanstack/react-query";
import { chat, create, media } from "@tokuly/api";
import {
  ATTACHMENT_ASSET_KIND,
  ATTACHMENT_PURPOSE,
  type AttachmentKind,
  capabilitiesOf,
  capabilitiesQuery,
  type Delivery,
  Outbox,
  type OutboxItems,
  type OutgoingMessage,
  previewMessage as preview,
  type Queued,
  storeCreated,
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

/** A message on its way (`Outbox` of `@tokuly/core/chat`, which has the rules). */
export interface Outgoing extends Queued<OutgoingFile> {
  /** Who wrote it: its files and the message itself go to that account's server, or nowhere. */
  account: Account;
}

export const useOutbox = createStore<{ items: OutboxItems<Outgoing> }>(() => ({ items: {} }));

const NONE: Outgoing[] = [];

export function useOutgoing(conversationId: string): Outgoing[] {
  return useOutbox((state) => state.items[conversationId] ?? NONE);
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
export const previewMessage = (item: Outgoing, me: chat.Person) =>
  preview(item, item.files.map(localAttachment), me);

async function upload(item: Outgoing, { keep, report }: Delivery<OutgoingFile>): Promise<string[]> {
  return Promise.all(
    item.files.map(async (file, index) => {
      if (file.assetId) {
        report(index, 1);
        return file.assetId;
      }
      const asset = await uploadFile(
        item.account,
        ATTACHMENT_PURPOSE[file.kind],
        file.upload ?? newUpload(file),
        {
          // A video may be sent while it is still being transcoded; everything else must be ready.
          until: file.kind === "video" ? "stored" : "ready",
          save: (upload) => keep(index, { upload }),
          onProgress: (fraction) => report(index, fraction),
          signal: new AbortController().signal,
        },
      ).catch((error: unknown) => {
        // The server could not use what it got: a retry sends it anew.
        if (error instanceof AssetFailedError) keep(index, { upload: undefined });
        throw error;
      });
      keep(index, { assetId: asset.id });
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
  { keep, report, wanted }: Delivery<OutgoingFile>,
  done: SealedFile<DiskFile>[],
): Promise<void> {
  if (item.files.length === 0) return;
  const { api, userId } = item.account;
  const [{ prepareFile }, capabilities] = await Promise.all([
    import("./secret/prepare"),
    queryClient.fetchQuery(capabilitiesQuery(() => api.service(chat.ConversationService))),
  ]);
  for (const [index, file] of item.files.entries()) {
    // Discarded, or the account left, meanwhile.
    if (!wanted()) break;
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
      keep(index, { sealed });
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

const outbox = new Outbox<OutgoingFile, Outgoing>({
  newId: randomUUID,
  begin: (message) => {
    const account = currentAccount();
    return account ? { ...message, account } : undefined;
  },
  items: () => useOutbox.getState().items,
  change: (change) => useOutbox.setState(({ items }) => ({ items: change(items) })),
  mine: ({ account }) => isActive(account),
  messages: ({ account }) => account.api.service(chat.MessageService),
  povs: ({ account }) => account.api.service(chat.PovService),
  upload,
  sendSealed: async (queryClient, item, conversation, delivery) => {
    const files: SealedFile<DiskFile>[] = [];
    try {
      await uploadSealed(queryClient, item, delivery, files);
      if (!delivery.wanted()) return undefined;
      const payload = payloadOf(item, files);
      return await secretTalks.send(
        conversation,
        item.account.userId,
        item.clientId,
        payload,
        files,
      );
    } finally {
      // Discarded, or the account left, while they went up: nobody else knows of these.
      if (!delivery.wanted()) dropSealed(files);
    }
  },
  sizeOf: ({ size }) => size,
  store: (queryClient, message) => {
    const { missed } = storeCreated(queryClient, message);
    if (missed) void chatSync.pager.catchUp(queryClient, message.conversationId).catch(() => {});
  },
  readAgain: fetchConversation,
  stopTyping: (conversationId) => realtime().sendTyping(conversationId, false),
  online: () => onlineManager.isOnline(),
  errorText: (error) => errorMessage(error, { namespace: "chat" }),
  left: (item) => {
    // Sent (what this phone keeps of them was moved away), discarded, or the account left.
    dropSealed(item.files.flatMap(({ sealed }) => (sealed ? [sealed] : [])));
    // What the pickers and the recorder left in the app's cache of a secret talk's files does not stay.
    if (item.secret) for (const { uri } of item.files) forgetPicked(uri);
  },
});

export const { send, retry, discard, settle, resendWaiting } = outbox;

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
    const fresh = held.status === "sending" && now - held.createdAt < KEPT_SENDS_ITSELF_MS;
    outbox.restore(queryClient, {
      ...held,
      files: [],
      account,
      status: fresh ? "sending" : "failed",
      progress: 0,
    });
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
  outbox.clear();
}
