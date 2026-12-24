/**
 * Secret talks, as the rest of the chat sees them: what each one's messages
 * say on this device and how far its keys are. The cryptography
 * (`runtime.ts`, with ts-mls) loads only when a secret talk is opened or
 * changes, never with the first page.
 */
import type { chat } from "@tokuly/api";
import { create } from "zustand";
import { loadNow } from "#/lib/load-module";
import { useSessionStore } from "#/stores/session";
import type { Outgoing } from "../outbox";
import type { Plain, SyncStatus, TalkDevices } from "./engine";
import { deleteSecretDatabases } from "./idb";
import type { Payload } from "./payload";

export type { Payload, Plain, TalkDevices };

export type TalkStatus = SyncStatus | "loading" | "failed";

interface SecretState {
  /** conversation → message id → what it said. */
  plain: Record<string, Record<string, Plain>>;
  status: Record<string, TalkStatus>;
  /** conversation → the devices that read it. */
  devices: Record<string, TalkDevices>;
}

export const useSecret = create<SecretState>(() => ({ plain: {}, status: {}, devices: {} }));

const NONE: Record<string, Plain> = {};

export const useSecretPlain = (conversationId: string) =>
  useSecret((state) => state.plain[conversationId] ?? NONE);

export const useTalkStatus = (conversationId: string): TalkStatus | undefined =>
  useSecret((state) => state.status[conversationId]);

/** The devices that read a talk; `undefined` until this browser is one of them. */
export const useTalkDevices = (conversationId: string): TalkDevices | undefined =>
  useSecret((state) => state.devices[conversationId]);

type Runtime = typeof import("./runtime");
let runtime: Promise<Runtime> | undefined;

function load(): Promise<Runtime> {
  runtime ??= loadNow(() => import("./runtime")).catch((error) => {
    runtime = undefined;
    throw error;
  });
  return runtime;
}

/** The two people of a talk, as the runtime needs them. */
export function membersOf(conversation: chat.Conversation): string[] {
  return conversation.members.map((member) => member.id);
}

/** Brings a secret talk up to date (loading the cryptography the first time). */
export function syncSecretTalk(conversationId: string, members: string[], myId: string): void {
  void load()
    .then((r) => r.syncTalk(conversationId, members, myId))
    .catch((error) => {
      console.error("secret talk: could not load", error);
      useSecret.setState((state) => ({ status: { ...state.status, [conversationId]: "failed" } }));
    });
}

/**
 * A message arrived: read it, when the talk was opened in this tab. One was unsent: what it said
 * leaves this browser at once, opened or not (a browser that missed it learns when it next syncs).
 */
export function secretMessageChanged(message: chat.Message, myId: string): void {
  if (message.deleted)
    void load()
      .then((r) => r.forgetMessages(message.conversationId, [message.id], myId))
      .catch((error) => console.error("secret talk: could not drop an unsent message", error));
  else void runtime?.then((r) => r.syncAgain(message.conversationId));
}

/** The signed-in account's id, outside React. */
export function currentUserId(): string | undefined {
  const state = useSessionStore.getState().state;
  return state.status === "signedIn" ? state.me.user?.id : undefined;
}

/** Sends a payload; resolves with the stored message. */
export async function sendSecret(
  conversation: chat.Conversation,
  myId: string,
  clientId: string,
  payload: Payload,
): Promise<chat.Message> {
  return (await load()).send(conversation.id, membersOf(conversation), myId, clientId, payload);
}

/** Signing out: every account's secret-talk keys and what they read leave this browser. */
export async function forgetSecretTalks(): Promise<void> {
  useSecret.setState({ plain: {}, status: {}, devices: {} });
  const loaded = runtime;
  runtime = undefined;
  if (loaded) await (await loaded).shutdown().catch(() => {});
  await deleteSecretDatabases();
}

/** What a message of a secret talk carries: text or a stamp (its first phase), maybe as a reply. */
export function payloadOf(item: Outgoing): Payload {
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
