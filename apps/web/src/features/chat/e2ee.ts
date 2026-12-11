import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import { chat, create } from "@tokuly/api";
import type { ListPage, Timeline } from "@tokuly/core/chat";
import {
  type DeviceBundle,
  E2ee,
  type E2eeEnvelopeData,
  InMemoryKeyStore,
  type PublishedBundle,
} from "@tokuly/e2ee";
import { deviceId } from "#/lib/realtime";
import { useSessionStore } from "#/stores/session";
import { chatKeys, e2eeClient } from "./api";
import { clearAllE2eeData, IdbKeyStore } from "./e2ee-store";

/**
 * The web app's end-to-end encryption: one `E2ee` per signed-in account,
 * its private keys in IndexedDB (`e2ee-store.ts`), its public bundle on the
 * server (`E2eeService`). Messages of an `e2ee_enabled` conversation go
 * through `encryptForPeer` on the way out and `decryptMessage` on the way
 * in; the decrypted text is patched into the message caches so every
 * existing view (bubbles, quotes, list previews, copy) reads it as usual.
 */

/** Top up one-time prekeys when fewer than this many remain server-side. */
const PREKEY_FLOOR = 20;
const PREKEY_BATCH = 100;

interface Runtime {
  e2ee: E2ee;
  userId: string;
  /** Publishes the device bundle once; resolves after the first upload. */
  published: Promise<void>;
}

let runtime: { userId: string; value: Promise<Runtime> } | undefined;

function signedInUserId(): string {
  const state = useSessionStore.getState().state;
  const userId = state.status === "signedIn" ? state.me.user?.id : undefined;
  if (!userId) throw new Error("e2ee: no signed-in account");
  return userId;
}

function toDeviceBundle(bundle: chat.E2eeDeviceBundle): DeviceBundle {
  return {
    deviceId: bundle.deviceId,
    identityKey: bundle.identityKey,
    identitySignKey: bundle.identitySignKey,
    registrationId: bundle.registrationId,
    signedPrekeyId: bundle.signedPrekeyId,
    signedPrekeyKey: bundle.signedPrekeyKey,
    signedPrekeySignature: bundle.signedPrekeySignature,
    oneTimePrekey: bundle.oneTimePrekey && {
      id: bundle.oneTimePrekey.id,
      key: bundle.oneTimePrekey.key,
    },
  };
}

function toUploadRequest(bundle: PublishedBundle): chat.UploadKeyBundleRequest {
  return create(chat.UploadKeyBundleRequestSchema, {
    deviceId: bundle.deviceId,
    identityKey: bundle.identityKey,
    identitySignKey: bundle.identitySignKey,
    registrationId: bundle.registrationId,
    signedPrekeyId: bundle.signedPrekeyId,
    signedPrekeyKey: bundle.signedPrekeyKey,
    signedPrekeySignature: bundle.signedPrekeySignature,
    oneTimePrekeys: bundle.oneTimePrekeys.map((preKey) =>
      create(chat.E2eeOneTimePrekeySchema, { id: preKey.id, key: preKey.key }),
    ),
  });
}

function toEnvelopeData(envelope: chat.E2eeEnvelope): E2eeEnvelopeData {
  return {
    version: 1,
    senderDeviceId: envelope.senderDeviceId,
    senderUserId: envelope.senderUserId,
    ciphertexts: envelope.ciphertexts.map((copy) => ({
      deviceId: copy.deviceId,
      type: copy.messageType === chat.E2eeMessageType.PREKEY ? "prekey" : "whisper",
      ciphertext: copy.ciphertext,
    })),
  };
}

function toEnvelopeProto(data: E2eeEnvelopeData): chat.E2eeEnvelope {
  return create(chat.E2eeEnvelopeSchema, {
    version: data.version,
    senderDeviceId: data.senderDeviceId,
    senderUserId: data.senderUserId,
    ciphertexts: data.ciphertexts.map((copy) =>
      create(chat.E2eeCiphertextSchema, {
        deviceId: copy.deviceId,
        messageType:
          copy.type === "prekey" ? chat.E2eeMessageType.PREKEY : chat.E2eeMessageType.WHISPER,
        ciphertext: copy.ciphertext,
      }),
    ),
  });
}

async function buildRuntime(userId: string): Promise<Runtime> {
  const store = typeof indexedDB === "undefined" ? new InMemoryKeyStore() : new IdbKeyStore(userId);
  const device = deviceId();
  const e2ee = await E2ee.create({
    store,
    userId,
    deviceId: device,
    fetchBundles: async (target) => {
      const response = await e2eeClient().getKeyBundle({ userId: target });
      return response.devices.map(toDeviceBundle);
    },
  });
  const published = (async () => {
    try {
      const counts = await e2eeClient().getPreKeyCount({});
      const mine = counts.devices.find((entry) => entry.deviceId === device);
      if (!mine || mine.remaining < PREKEY_FLOOR) {
        const bundle = await e2ee.publishKeyBundle(PREKEY_BATCH);
        await e2eeClient().uploadKeyBundle(toUploadRequest(bundle));
      }
    } catch (error) {
      // A failed publish is retried on the next call; sending still works
      // once a bundle is up (the peer's side fails loudly without one).
      console.warn("e2ee: key bundle publish failed", error);
    }
  })();
  return { e2ee, userId, published };
}

/** The runtime of the signed-in account, rebuilt when the account changes. */
function e2eeRuntime(): Promise<Runtime> {
  const userId = signedInUserId();
  if (runtime?.userId !== userId) {
    runtime = { userId, value: buildRuntime(userId) };
  }
  return runtime.value;
}

/**
 * Makes sure this device has a published key bundle (creating the identity
 * on first use). Called when the chat area mounts; safe to call often —
 * the publish itself happens once per runtime and tops up only when the
 * server-side one-time prekeys run low.
 */
export async function ensureE2eeReady(): Promise<void> {
  const rt = await e2eeRuntime();
  await rt.published;
}

/** Turns on E2EE for a direct conversation (both sides need a bundle up). */
export async function enableRoomE2ee(conversationId: string): Promise<chat.EnableRoomE2eeResponse> {
  await ensureE2eeReady();
  return e2eeClient().enableRoomE2ee({ conversationId });
}

/**
 * Seals `text` for every device of the DM's other member plus this account's
 * own other devices, as the `SendMessageRequest.e2ee` payload.
 */
export async function encryptForPeer(peerUserId: string, text: string): Promise<chat.E2eeEnvelope> {
  const rt = await e2eeRuntime();
  await rt.published;
  const data = await rt.e2ee.encryptForPeer(peerUserId, new TextEncoder().encode(text));
  return toEnvelopeProto(data);
}

/** Opens a received envelope; `null` when it is not for this device or undecryptable. */
export async function decryptMessage(message: chat.Message): Promise<string | null> {
  const envelope = message.e2ee;
  if (envelope?.version !== 1) return null;
  try {
    const rt = await e2eeRuntime();
    const plain = await rt.e2ee.decryptFromPeer(toEnvelopeData(envelope));
    return plain ? new TextDecoder().decode(plain) : null;
  } catch (error) {
    console.warn("e2ee: decrypt failed", error);
    return null;
  }
}

// ───────────────────────── decrypted text in the caches ────────────────────

function needsDecrypt(message: chat.Message): boolean {
  return Boolean(message.e2ee) && !message.deleted && message.text.length === 0;
}

/**
 * Fills `text` of the encrypted messages of a freshly fetched page, before
 * the page is cached — every view then reads the plaintext as usual. A
 * message that does not open keeps an empty text (the lock still shows).
 */
export async function decryptPage(messages: chat.Message[]): Promise<void> {
  await Promise.all(
    messages.map(async (message) => {
      if (!needsDecrypt(message)) return;
      const text = await decryptMessage(message);
      if (text !== null) message.text = text;
    }),
  );
}

/** A message with its plaintext filled in (for cache patches). */
function withText(message: chat.Message, text: string): chat.Message {
  return create(chat.MessageSchema, { ...message, text });
}

function patchTimeline(
  queryClient: QueryClient,
  conversationId: string,
  messageId: string,
  text: string,
): void {
  queryClient.setQueryData<Timeline>(chatKeys.timeline(conversationId), (timeline) =>
    timeline
      ? {
          ...timeline,
          messages: timeline.messages.map((message) =>
            message.id === messageId ? withText(message, text) : message,
          ),
        }
      : timeline,
  );
}

function patchConversationCaches(
  queryClient: QueryClient,
  conversationId: string,
  messageId: string,
  text: string,
): void {
  const patch = (conversation: chat.Conversation): chat.Conversation =>
    conversation.lastMessage?.id === messageId
      ? create(chat.ConversationSchema, {
          ...conversation,
          lastMessage: withText(conversation.lastMessage, text),
        })
      : conversation;
  queryClient.setQueryData<chat.Conversation>(
    chatKeys.conversation(conversationId),
    (conversation) => (conversation ? patch(conversation) : conversation),
  );
  queryClient.setQueriesData<InfiniteData<ListPage>>({ queryKey: chatKeys.lists }, (data) =>
    data
      ? {
          ...data,
          pages: data.pages.map((page) => ({
            ...page,
            conversations: page.conversations.map(patch),
          })),
        }
      : data,
  );
}

/** Writes known plaintext into every cache holding the message (own sends). */
export function patchMessageText(
  queryClient: QueryClient,
  conversationId: string,
  messageId: string,
  text: string,
): void {
  patchTimeline(queryClient, conversationId, messageId, text);
  patchConversationCaches(queryClient, conversationId, messageId, text);
}

const attempts = new Map<string, Promise<string | null>>();

/**
 * Decrypts a message that just arrived (a realtime event, an own send's
 * echo) and patches the caches when it opens. Failures are not cached, so
 * the next event or page load tries again.
 */
export function decryptAndStore(queryClient: QueryClient, message: chat.Message): void {
  if (!needsDecrypt(message)) return;
  let attempt = attempts.get(message.id);
  if (!attempt) {
    attempt = decryptMessage(message);
    attempts.set(message.id, attempt);
  }
  void attempt.then((text) => {
    // Opened or not, this attempt is spent: a later event or page load tries again.
    attempts.delete(message.id);
    if (text === null) return;
    patchTimeline(queryClient, message.conversationId, message.id, text);
    patchConversationCaches(queryClient, message.conversationId, message.id, text);
  });
}

/** Forgets the runtime and wipes every account's stored keys (sign-out). */
export function resetE2ee(): void {
  runtime = undefined;
  void clearAllE2eeData();
}
