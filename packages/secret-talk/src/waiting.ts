/**
 * Messages on their way to the server, kept where this device keeps the talk itself: a phone's app that
 * is closed sends them when it runs again. Nothing of one is anywhere else in the clear. Its files are
 * there as they go to the server, encrypted, under the message its bubble is drawn as, so what shows a
 * file of a message shows them too. It goes in the write that keeps the message as sent, when it is
 * given up, and with the keys of a talk the person left.
 */
import { pendingId } from "@tokuly/core/chat";
import { itemOf } from "./client";
import { waitingFile } from "./drawn";
import { type SealedFile, type SealedUpload, type StoredBytes, storedSize } from "./files";
import { K } from "./keys";
import type { Plain } from "./state";
import type { SecretStore } from "./store";

/** A message on its way; `item` is the app's own, without its files. */
export interface Waiting<Item, Stored extends StoredBytes = StoredBytes> {
  conversationId: string;
  clientId: string;
  item: Item;
  files: SealedFile<Stored>[];
}

type KeptUpload = Omit<SealedUpload, "bytes">;
interface Row<Item> extends Pick<Waiting<Item>, "conversationId" | "clientId" | "item"> {
  files: { about: SealedFile["about"]; file: KeptUpload; preview?: KeptUpload }[];
}

const uploadIn = ({ bytes: _bytes, ...upload }: SealedUpload): KeptUpload => upload;

const rowOf = <Item>({ conversationId, clientId, item, files }: Waiting<Item>): Row<Item> => ({
  conversationId,
  clientId,
  item,
  files: files.map(({ about, file, preview }) => ({
    about,
    file: uploadIn(file),
    ...(preview && { preview: uploadIn(preview) }),
  })),
});

/** What its bubble says of its files, by the names they have here; nothing without files. */
export function plainOf(
  { files }: Pick<Waiting<unknown>, "files">,
  sender: string,
): Plain | undefined {
  if (files.length === 0) return undefined;
  const named = (upload: SealedUpload, name: string) => ({ ...upload, assetId: name });
  const items = files.map(({ about, file, preview }, index) =>
    itemOf({
      about,
      file: named(file, waitingFile(index)),
      ...(preview && { preview: named(preview, waitingFile(index, true)) }),
    }),
  );
  return { kind: "message", sender, seq: 0, payload: { t: "media", text: "", items } };
}

/** Keeps a message, and answers with its files as the store has them now: it took them over. */
export async function keepWaiting<Item, Stored extends StoredBytes>(
  store: SecretStore,
  waiting: Waiting<Item, Stored>,
  sender: string,
): Promise<SealedFile<Stored>[]> {
  const { conversationId, clientId, files } = waiting;
  const id = pendingId(clientId);
  const plain = plainOf(waiting, sender);
  const puts: Array<[string, unknown]> = [[K.waiting(conversationId, clientId), rowOf(waiting)]];
  if (plain) puts.push([K.plain(conversationId, id), plain]);
  for (const [index, { file, preview }] of files.entries()) {
    puts.push([K.file(conversationId, id, waitingFile(index)), file.bytes]);
    if (preview) puts.push([K.file(conversationId, id, waitingFile(index, true)), preview.bytes]);
  }
  await store.write(puts);
  const kept = await filesOf<Stored>(store, rowOf(waiting));
  if (!kept) throw new Error("the store has not the files it took");
  return kept;
}

/** Keeps how far a message is; one that is not kept (any more) stays so. */
export async function noteWaiting<Item>(store: SecretStore, waiting: Waiting<Item>): Promise<void> {
  const key = K.waiting(waiting.conversationId, waiting.clientId);
  if (await store.get(key)) await store.write([[key, rowOf(waiting)]]);
}

/** The files of a kept message; nothing when one is not there as it was put. */
async function filesOf<Stored extends StoredBytes>(
  store: SecretStore,
  { conversationId, clientId, files }: Row<unknown>,
): Promise<SealedFile<Stored>[] | undefined> {
  const kept = async (upload: KeptUpload, name: string) => {
    const bytes = await store.get<Stored>(K.file(conversationId, pendingId(clientId), name));
    const whole = bytes?.size === storedSize({ ...upload.part, url: "" });
    return whole ? { ...upload, bytes } : undefined;
  };
  const found: SealedFile<Stored>[] = [];
  for (const [index, { about, ...uploads }] of files.entries()) {
    const file = await kept(uploads.file, waitingFile(index));
    const preview = uploads.preview && (await kept(uploads.preview, waitingFile(index, true)));
    if (!file || (uploads.preview && !preview)) return undefined;
    found.push({ about, file, ...(preview && { preview }) });
  }
  return found;
}

/** Everything that waits in the account's talks. */
export async function listWaiting<Item, Stored extends StoredBytes>(
  store: SecretStore,
): Promise<Waiting<Item, Stored>[]> {
  const waiting: Waiting<Item, Stored>[] = [];
  for (const [, row] of await store.list<Row<Item>>(K.allWaiting)) {
    const files = await filesOf<Stored>(store, row);
    if (files) waiting.push({ ...row, files });
    // The app was ended between the server's answer and the write that keeps the message as sent: its
    // files were on their way to the message it is now.
    else await dropWaiting(store, row.conversationId, row.clientId);
  }
  return waiting;
}

/** The entries of a talk's messages on their way, or of one of them. */
export async function waitingEntries(
  store: SecretStore,
  conversationId: string,
  clientId = "",
): Promise<string[]> {
  const id = pendingId(clientId);
  const prefixes = clientId
    ? [K.file(conversationId, id)]
    : [K.waiting(conversationId), K.plain(conversationId, id), `file/${conversationId}/${id}`];
  const found = await Promise.all(prefixes.map((prefix) => store.keys(prefix)));
  return clientId
    ? [K.waiting(conversationId, clientId), K.plain(conversationId, id), ...found.flat()]
    : found.flat();
}

/** It is given up: nothing of it stays. */
export async function dropWaiting(
  store: SecretStore,
  conversationId: string,
  clientId: string,
): Promise<void> {
  await store.write([], await waitingEntries(store, conversationId, clientId));
}
