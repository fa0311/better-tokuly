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
  previewMessage as preview,
  type Queued,
  storeCreated,
} from "@tokuly/core/chat";
import { AssetFailedError } from "@tokuly/core/errors";
import { fromKeptText, toKeptText } from "@tokuly/core/query";
import {
  payloadOf,
  SEALED_TYPE,
  type SealedFile,
  uploadSealed,
  uploadsOf,
  type Waiting,
} from "@tokuly/secret-talk/client";
import { waitingFile } from "@tokuly/secret-talk/drawn";
import { randomUUID } from "expo-crypto";
import { useEffect } from "react";
import { AppState } from "react-native";
import { create as createStore } from "zustand";
import { type LocalFile, newUpload, type UploadState, uploadFile } from "#/features/media/upload";
import { type Account, currentAccount, isActive } from "#/features/session/account";
import { readKeptOutbox, writeKeptOutbox } from "#/features/session/kept";
import { errorMessage } from "#/lib/errors";
import { realtime } from "#/lib/realtime";
import {
  forgetFiles,
  forgetMessageFolders,
  forgetPicked,
  keepFile,
  keptFile,
  messageFolder,
} from "#/platform/transfer";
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
  /** The copy that outlives this run of the app, in the message's own folder. */
  kept?: string;
  /** How far its upload came: a retry goes on from there. */
  upload?: UploadState;
  /** Set once the server has it. */
  assetId?: string;
  /** In a secret talk instead: the file encrypted, on the disk, and how far its upload came. */
  sealed?: SealedFile<DiskFile>;
  /** An earlier run picked it: only the encrypted one is left, and its bubble shows it by this name. */
  shownAs?: string;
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
    assetId: file.assetId ?? file.shownAs ?? "",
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
        file.upload ?? newUpload({ ...file, uri: file.kept ?? file.uri }),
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

/** Cleans a file of a secret talk and encrypts it, on this phone. */
async function seal({ account }: Outgoing, file: OutgoingFile, limit: number) {
  const { prepareFile } = await import("./secret/prepare");
  const prepared = await prepareFile(file);
  try {
    return await secretTalks.sealFile(account.userId, prepared, limit);
  } finally {
    prepared.content.discard?.();
  }
}

const secretLimits = ({ api }: Account) =>
  capabilitiesQuery(() => api.service(chat.ConversationService));

/**
 * The files of a secret talk's message, one after the other: each is cleaned, encrypted and uploaded,
 * so the server never has what opens it. A retry goes on from what is there: an encrypted file is not
 * encrypted again, and its upload continues where it broke off. `done` gets each once it is encrypted.
 */
async function uploadFiles(
  queryClient: QueryClient,
  item: Outgoing,
  { keep, report, wanted }: Delivery<OutgoingFile>,
  done: SealedFile<DiskFile>[],
): Promise<void> {
  if (item.files.length === 0) return;
  // Without a network it fails, like everything else asked here: the message waits.
  const capabilities = await queryClient.fetchQuery({
    ...secretLimits(item.account),
    networkMode: "always",
  });
  const limit = capabilitiesOf(capabilities).maxSecretFileBytes;
  const { FileTooLarge } = await import("@tokuly/secret-talk/files");
  for (const [index, file] of item.files.entries()) {
    // Discarded, or the account left, meanwhile.
    if (!wanted()) break;
    const sealed = file.sealed ?? (await seal(item, file, limit));
    if (!file.sealed) keep(index, { sealed });
    done.push(sealed);
    // Encrypted before this phone knew the limit.
    if (sealed.file.part.size > limit) throw new FileTooLarge(limit);
    await uploadSealed(
      sealed,
      ({ uri, size }, { held, save, onProgress }) => {
        const file = { uri, name: "file", contentType: SEALED_TYPE, size };
        return uploadFile(
          item.account,
          media.AssetPurpose.CHAT_SECRET,
          { ...file, ...held },
          {
            until: "ready",
            save: (upload) => {
              save(upload);
              noteSecret(item);
            },
            onProgress,
            signal: new AbortController().signal,
          },
        );
      },
      (fraction) => report(index, fraction),
    );
  }
}

/**
 * What a message carries is put where it outlives this run of the app. The files of an ordinary talk
 * are copied to a folder of the message's own. A message of a secret talk, its words too, goes into
 * the store this phone keeps that talk in, its files encrypted as they will be uploaded: nothing of it
 * is anywhere else. One that cannot be kept (a full disk) is sent all the same, from what was picked.
 */
async function hold(
  queryClient: QueryClient,
  item: Outgoing,
  delivery: Delivery<OutgoingFile>,
): Promise<void> {
  if (item.secret) return holdSecret(queryClient, item, delivery);
  if (item.files.length === 0) return;
  const folder = messageFolder(item.account.sessionId, item.clientId);
  const copies = await Promise.allSettled(
    item.files.map(({ uri, name }, index) => keepFile(folder, uri, `${index}-${name}`)),
  );
  // Discarded while they were copied, or one could not be.
  if (!delivery.wanted() || copies.some(({ status }) => status === "rejected"))
    return forgetFiles(folder);
  for (const [index, copy] of copies.entries())
    if (copy.status === "fulfilled") delivery.keep(index, { kept: copy.value.uri });
}

async function holdSecret(
  queryClient: QueryClient,
  item: Outgoing,
  { keep, wanted }: Delivery<OutgoingFile>,
): Promise<void> {
  const known = queryClient.getQueryData<chat.Capabilities>(secretLimits(item.account).queryKey);
  const limit = known ? capabilitiesOf(known).maxSecretFileBytes : Number.POSITIVE_INFINITY;
  const { account } = item;
  const files: SealedFile<DiskFile>[] = [];
  try {
    for (const file of item.files) files.push(await seal(item, file, limit));
    const kept = await secretTalks
      .keepWaiting(account.userId, { ...waitingOf(item), files })
      .catch((error: unknown) => {
        console.error("secret talk: could not keep a message on its way", error);
      });
    if (kept) for (const [index, sealed] of kept.entries()) keep(index, { sealed });
    // Given up meanwhile. An account that only left finds it when it is back.
    if (kept && !wanted() && isActive(account)) dropSecret(item);
    if (kept) files.length = 0;
  } finally {
    // The store has them now, or nobody.
    dropSealed(files);
  }
}

/** A secret talk's message as its store keeps it. */
function waitingOf(item: Outgoing): Waiting<KeptMessage, DiskFile> {
  const {
    account: _account,
    waiting: _waiting,
    tries: _tries,
    progress: _progress,
    ...rest
  } = item;
  return {
    conversationId: item.conversationId,
    clientId: item.clientId,
    item: { ...rest, files: item.files.map(({ sealed: _sealed, ...file }) => file) },
    files: item.files.flatMap(({ sealed }) => (sealed ? [sealed] : [])),
  };
}

/** Its store learns how far a message is. */
function noteSecret({ conversationId, clientId }: Outgoing): void {
  const item = outbox.find(conversationId, clientId);
  if (!item || item.files.some(({ sealed }) => !sealed)) return;
  void secretTalks.noteWaiting(item.account.userId, waitingOf(item)).catch(() => {});
}

function dropSecret({ account, conversationId, clientId }: Outgoing): void {
  void secretTalks.dropWaiting(account.userId, conversationId, clientId).catch((error: unknown) => {
    console.error("secret talk: could not drop a message on its way", error);
  });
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
  hold,
  items: () => useOutbox.getState().items,
  change: (change) => useOutbox.setState(({ items }) => ({ items: change(items) })),
  mine: ({ account }) => isActive(account),
  messages: ({ account }) => account.api.service(chat.MessageService),
  povs: ({ account }) => account.api.service(chat.PovService),
  upload,
  sendSealed: async (queryClient, item, conversation, delivery) => {
    const files: SealedFile<DiskFile>[] = [];
    try {
      await uploadFiles(queryClient, item, delivery, files);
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
  left: (item, how) => {
    // Those its store took over (`holdSecret`) are that one's.
    dropSealed(item.files.flatMap(({ sealed }) => (sealed ? [sealed] : [])));
    // What the pickers and the recorder left in the app's cache of a secret talk's files does not stay.
    if (item.secret) for (const { uri } of item.files) forgetPicked(uri);
    // An account that only left finds the rest when it is back.
    if (how === "away") return;
    if (!item.secret) forgetFiles(messageFolder(item.account.sessionId, item.clientId));
    else if (how === "discarded") dropSecret(item);
  },
});

export const { send, retry, discard, settle, resendWaiting } = outbox;

/** Kept text older than this comes back waiting for the person: sent by itself it would surprise. */
const KEPT_SENDS_ITSELF_MS = 60 * 60 * 1000;

/** The session whose outbox is written to the device, while its screens are up. */
let keptFor: string | null = null;

/** A message as the device keeps it: without what belongs to one run of the app. */
type KeptMessage = Omit<Outgoing, "account" | "waiting" | "tries" | "progress">;

interface KeptOutbox {
  version: 1;
  items: KeptMessage[];
  /** Something waits in a secret talk too; all of it is in that talk's own store (`holdSecret`). */
  secret?: boolean;
}

/** Messages of the session that are still to be sent. */
const itemsOf = (sessionId: string) =>
  Object.values(useOutbox.getState().items)
    .flat()
    .filter((item) => item.account.sessionId === sessionId);

/**
 * What of an outbox the device keeps in the clear: the ordinary talks' messages, one with files once
 * those are copied. `unread`: what an earlier run left in the secret talks was not read yet.
 */
function keptText(sessionId: string, unread: boolean): string | null {
  const all = itemsOf(sessionId);
  const items = all
    .filter((item) => !item.secret && item.files.every(({ kept }) => kept))
    .map(
      ({ account: _account, waiting: _waiting, tries: _tries, progress: _progress, ...item }) =>
        item,
    );
  const secret = unread || all.some((item) => item.secret);
  if (items.length === 0 && !secret) return null;
  return toKeptText({ version: 1, items, ...(secret && { secret }) } satisfies KeptOutbox);
}

/** Puts back a message an earlier run left: it is sent, or, when it is old, waits for the person. */
function putBack(
  queryClient: QueryClient,
  account: Account,
  held: KeptMessage,
  filesOf: (fresh: boolean) => OutgoingFile[],
): void {
  // Written in this run, while the earlier one's were read.
  if (outbox.find(held.conversationId, held.clientId)) return;
  const fresh = held.status === "sending" && Date.now() - held.createdAt < KEPT_SENDS_ITSELF_MS;
  outbox.restore(queryClient, {
    ...held,
    files: filesOf(fresh),
    account,
    status: fresh ? "sending" : "failed",
    progress: 0,
  });
}

/** Puts back what the device kept of `account`'s outbox; whether something waits in its secret talks too. */
async function restoreOutbox(queryClient: QueryClient, account: Account): Promise<boolean> {
  const text = await readKeptOutbox(account.sessionId);
  const kept = text ? (fromKeptText(text) as Partial<KeptOutbox> | null) : null;
  if (keptFor !== account.sessionId) return false;
  const items = kept?.version === 1 && Array.isArray(kept.items) ? kept.items : [];
  for (const held of items) {
    if (typeof held?.clientId !== "string" || typeof held.conversationId !== "string") continue;
    const folder = messageFolder(account.sessionId, held.clientId);
    putBack(queryClient, account, held, (fresh) =>
      (held.files ?? []).map((file) => {
        const uri = keptFile(folder, file.kept ?? file.uri);
        const { upload, assetId, ...rest } = file;
        // The server does not keep for long what no message took.
        const done = fresh && { assetId, upload: upload && { ...upload, uri } };
        return { ...rest, uri, kept: uri, ...done };
      }),
    );
  }
  // Those of a message that was sent, or given up, as the app ended.
  const waiting = new Set(
    itemsOf(account.sessionId).map(({ clientId }) => messageFolder(account.sessionId, clientId)),
  );
  forgetMessageFolders(
    (name) => name.startsWith(messageFolder(account.sessionId)) && !waiting.has(name),
  );
  return kept?.secret === true;
}

/** Puts back what waits in the account's secret talks. */
async function restoreSecret(queryClient: QueryClient, account: Account): Promise<void> {
  const waiting = await secretTalks.waiting<KeptMessage>(account.userId);
  if (keptFor !== account.sessionId) return;
  for (const { item, files } of waiting)
    putBack(queryClient, account, item, (fresh) =>
      item.files.map(({ uri, ...file }, index) => {
        // The app was ended before it could clear what was picked.
        forgetPicked(uri);
        const sealed = files[index];
        if (sealed && !fresh)
          for (const upload of uploadsOf(sealed)) {
            upload.held = undefined;
            upload.assetId = undefined;
          }
        return { ...file, uri: "", sealed, shownAs: waitingFile(index) };
      }),
    );
}

/** The files of messages of sessions that are no longer on this phone go (`#/seams/lifecycle`). */
export function forgetMessageFiles(held: ReadonlySet<string>): void {
  // Whoever signed in since `held` was asked for is held too.
  const current = currentAccount()?.sessionId;
  const sessions = [...held, ...(current ? [current] : [])].map((id) => messageFolder(id));
  forgetMessageFolders((name) => !sessions.some((session) => name.startsWith(session)));
}

/** The stores of the secret talks learn which messages wait for the person now, and which go out again. */
function noteStatus(items: OutboxItems<Outgoing>, before: OutboxItems<Outgoing>): void {
  if (items === before) return;
  for (const item of Object.values(items).flat()) {
    if (!item.secret) continue;
    const was = before[item.conversationId]?.find(({ clientId }) => clientId === item.clientId);
    if (was && was.status !== item.status) noteSecret(item);
  }
}

/**
 * While someone is signed in: what got no answer goes out again when the network is back and
 * when the app comes back to the front, without anyone tapping "retry"; and what is on its way is
 * on the device, so that closing the app does not lose it.
 */
export function useOutboxResend(): void {
  const queryClient = useQueryClient();
  useEffect(() => {
    const account = currentAccount();
    if (!account) return;
    keptFor = account.sessionId;
    let written: string | null | undefined;
    let unread = false;
    const write = () => {
      if (keptFor !== account.sessionId) return;
      const text = keptText(account.sessionId, unread);
      if (text !== written) writeKeptOutbox(account.sessionId, text);
      written = text;
    };
    let offStore = () => {};
    const start = async () => {
      unread = await restoreOutbox(queryClient, account);
      if (keptFor !== account.sessionId) return;
      offStore = useOutbox.subscribe(({ items }, before) => {
        write();
        if (keptFor === account.sessionId) noteStatus(items, before.items);
      });
      write();
      if (!unread) return;
      await restoreSecret(queryClient, account);
      unread = false;
      write();
    };
    void start().catch((error: unknown) => {
      // The next start reads them again.
      console.error("chat: could not read the messages on their way", error);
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
