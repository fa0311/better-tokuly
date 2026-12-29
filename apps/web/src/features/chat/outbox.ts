import { onlineManager, type QueryClient, useQueryClient } from "@tanstack/react-query";
import { media } from "@tokuly/api";
import {
  capabilitiesOf,
  capabilitiesQuery,
  type Delivery,
  Outbox,
  type OutboxItems,
  type Queued,
} from "@tokuly/core/chat";
import type { HeldUpload } from "@tokuly/core/media";
import type { SealedFile } from "@tokuly/secret-talk/client";
import { useEffect } from "react";
import { create as createStore } from "zustand";
import { loadDraft, saveDraft } from "#/lib/drafts";
import { loadNow } from "#/lib/load-module";
import { holdPage } from "#/lib/page-held";
import { realtime } from "#/lib/realtime";
import { AssetFailedError, abandonUpload, uploadAndProcess, uploadFile } from "#/lib/upload";
import { conversationClient, messageClient, povClient } from "./api";
import { type OutgoingFile, PURPOSE, releaseFiles } from "./attachments";
import { fetchConversation } from "./conversations";
import { errorMessage } from "./errors";
import { storeCreated } from "./messages";

/**
 * Messages on their way to the server (`Outbox` of `@tokuly/core/chat`, which has the rules), as the web
 * holds them: in memory, with files the browser reads. A closed tab sends nothing any more, so the browser
 * asks before (`useAsksOverUnsent`).
 */
export type Outgoing = Queued<OutgoingFile>;

export const useOutbox = createStore<{ items: OutboxItems<Outgoing> }>(() => ({ items: {} }));

/** While a message is here only, the page does not reload by itself. */
let held: (() => void) | undefined;
useOutbox.subscribe(({ items }) => {
  if (Object.values(items).some((list) => list.length > 0)) held ??= holdPage();
  else {
    held?.();
    held = undefined;
  }
});

const NONE: Outgoing[] = [];

/** The messages of a conversation still on their way. */
export function useOutgoing(conversationId: string): Outgoing[] {
  return useOutbox((state) => state.items[conversationId] ?? NONE);
}

async function upload(item: Outgoing, { keep, report }: Delivery<OutgoingFile>): Promise<string[]> {
  return Promise.all(
    item.files.map(async (file, index) => {
      if (file.assetId) {
        report(index, 1);
        return file.assetId;
      }
      const options = {
        purpose: PURPOSE[file.kind],
        onProgress: (fraction: number) => report(index, fraction),
        held: file.held,
        save: (held: HeldUpload) => keep(index, { held }),
      };
      // A recording is a nameless blob; the upload wants a file name.
      const named =
        file.file instanceof File
          ? file.file
          : new File([file.file], file.name, { type: file.file.type });
      // A video may be sent while it is still being transcoded; everything else must be ready.
      const send = file.kind === "video" ? uploadFile : uploadAndProcess;
      const asset = await send(named, options).catch((error: unknown) => {
        // The server could not use what it got: a retry sends it anew.
        if (error instanceof AssetFailedError) keep(index, { held: undefined });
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
 * encrypted again, and its upload continues where it broke off.
 */
async function uploadFiles(
  queryClient: QueryClient,
  talk: typeof import("./secret/talk"),
  item: Outgoing,
  myId: string,
  { keep, report, wanted }: Delivery<OutgoingFile>,
): Promise<SealedFile<Blob>[]> {
  if (item.files.length === 0) return [];
  const [{ prepareFile }, capabilities] = await Promise.all([
    loadNow(() => import("./secret/prepare")),
    // Without a network it fails, like everything else asked here: the message waits.
    queryClient.fetchQuery({
      ...capabilitiesQuery(conversationClient),
      networkMode: "always",
    }),
  ]);
  const done: SealedFile<Blob>[] = [];
  for (const [index, file] of item.files.entries()) {
    // Discarded meanwhile.
    if (!wanted()) break;
    const sealed =
      file.sealed ??
      (await talk.secretTalks.sealFile(
        myId,
        await prepareFile(file),
        capabilitiesOf(capabilities).maxSecretFileBytes,
      ));
    keep(index, { sealed });
    await talk.uploadSealed(
      sealed,
      (bytes, how) => uploadAndProcess(bytes, { purpose: media.AssetPurpose.CHAT_SECRET, ...how }),
      (fraction) => report(index, fraction),
    );
    done.push(sealed);
  }
  return done;
}

const outbox = new Outbox<OutgoingFile, Outgoing>({
  newId: () => crypto.randomUUID(),
  begin: (message) => message,
  items: () => useOutbox.getState().items,
  change: (change) => useOutbox.setState(({ items }) => ({ items: change(items) })),
  // One account at a time: what it leaves is cleared with it.
  mine: () => true,
  messages: messageClient,
  povs: povClient,
  upload,
  sendSealed: async (queryClient, item, conversation, delivery) => {
    const talk = await loadNow(() => import("./secret/talk"));
    const myId = talk.currentUserId();
    if (!myId) throw new Error("signed out");
    const files = await uploadFiles(queryClient, talk, item, myId, delivery);
    if (!delivery.wanted()) return undefined;
    const payload = talk.payloadOf(item, files);
    return talk.secretTalks.send(conversation, myId, item.clientId, payload, files);
  },
  sizeOf: ({ file }) => file.size,
  store: storeCreated,
  readAgain: fetchConversation,
  stopTyping: (conversationId) => realtime().sendTyping(conversationId, false),
  online: () => onlineManager.isOnline(),
  errorText: errorMessage,
  left: ({ files }, how) => {
    if (how !== "sent")
      for (const { held, sealed } of files)
        for (const each of [held, sealed?.preview?.held, sealed?.file.held]) abandonUpload(each);
    // The stored message's pictures replace the local previews; give them a moment to load first.
    if (how === "sent") setTimeout(() => releaseFiles(files), 30_000);
    else releaseFiles(files);
  },
});

export const { send, retry, discard, settle, resendWaiting, clear: clearOutbox } = outbox;

/**
 * What closing the tab stops, of a conversation's messages: all but one the browser still delivers by itself
 * (`outliving` of `@tokuly/api`), a small one on its first way. Those behind it have not left yet.
 */
export const stoppedByClosing = (items: readonly Outgoing[]): Outgoing[] => {
  const [first] = items.filter(({ status }) => status === "sending");
  const leaves =
    first && !first.waiting && !first.tries && !first.secret && first.files.length === 0;
  return leaves ? items.filter((item) => item !== first) : [...items];
};

/**
 * While something is unsent, closing the tab asks. Closed all the same, the words of the ordinary talks are
 * in their fields the next time, as what was typed and not sent is; nothing of a secret talk is written down.
 */
export function useAsksOverUnsent(userId: string): void {
  useEffect(() => {
    const stopped = () =>
      Object.entries(useOutbox.getState().items)
        .map(([id, items]) => [id, stoppedByClosing(items)] as const)
        .filter(([, items]) => items.length > 0);
    /** What each field had before the words were put there. */
    let before = new Map<string, string>();
    const ask = (event: BeforeUnloadEvent) => {
      if (stopped().length > 0) event.preventDefault();
    };
    const keepWords = () => {
      before = new Map();
      for (const [conversationId, items] of stopped()) {
        const words = items
          .filter(({ secret, poll, text }) => !secret && !poll && text.trim())
          .map(({ text }) => text);
        if (words.length === 0) continue;
        const draft = loadDraft(userId, conversationId);
        before.set(conversationId, draft);
        saveDraft(userId, conversationId, [...words, ...(draft ? [draft] : [])].join("\n"));
      }
    };
    // The browser kept the page as it was: the messages are on their way there.
    const back = ({ persisted }: PageTransitionEvent) => {
      if (persisted)
        for (const [conversationId, draft] of before) saveDraft(userId, conversationId, draft);
    };
    // The browser takes a page back at once only while nothing asks before it is left.
    let asking = false;
    const follow = () => {
      const should = stopped().length > 0;
      if (should === asking) return;
      asking = should;
      if (should) window.addEventListener("beforeunload", ask);
      else window.removeEventListener("beforeunload", ask);
    };
    follow();
    const offStore = useOutbox.subscribe(follow);
    window.addEventListener("pagehide", keepWords);
    window.addEventListener("pageshow", back);
    return () => {
      offStore();
      window.removeEventListener("beforeunload", ask);
      window.removeEventListener("pagehide", keepWords);
      window.removeEventListener("pageshow", back);
    };
  }, [userId]);
}

/** While someone is signed in: what got no answer goes out again when the network, or the person, is back. */
export function useOutboxResend(): void {
  const queryClient = useQueryClient();
  useEffect(() => {
    const again = () => {
      if (onlineManager.isOnline() && document.visibilityState === "visible")
        resendWaiting(queryClient);
    };
    const offOnline = onlineManager.subscribe((online) => {
      if (online) resendWaiting(queryClient);
    });
    document.addEventListener("visibilitychange", again);
    return () => {
      offOnline();
      document.removeEventListener("visibilitychange", again);
    };
  }, [queryClient]);
}
