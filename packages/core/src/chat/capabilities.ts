import type { chat } from "@tokuly/api";
import type { Told } from "../actions";
import type { ClientSource } from "../query";
import { chatKeys } from "./keys";
import { isSecret } from "./model";

/** What encrypting a secret talk's file adds to it (AES-GCM's tag): the server's limit is of the two. */
const SEAL_BYTES = 16;

/** What the server allows when it has not told us yet (its own defaults). */
export const DEFAULT_CAPABILITIES = {
  maxTextLength: 4000,
  maxAttachments: 10,
  /** Files in one message of a secret talk: each may have a preview, and the server counts both. */
  maxSecretFiles: 5,
  /** Bytes of one of them, before it is encrypted; 0 on a server that takes none. */
  maxSecretFileBytes: 32 * 1024 * 1024 - SEAL_BYTES,
  maxGroupMembers: 100,
  /** The same of a secret group: a phone encrypts to every device of everybody in it. */
  maxSecretGroupMembers: 20,
  editWindowSeconds: 900,
  requestMessageLimit: 3,
  maxPinnedMessages: 50,
  povAnswerSeconds: 7200,
  povReplySeconds: 86_400,
  ringSeconds: 45,
};

export type Capabilities = typeof DEFAULT_CAPABILITIES;

/** Limits and optional features of this server, as the server described them (rarely changes). */
export function capabilitiesQuery(client: ClientSource<typeof chat.ConversationService>) {
  return {
    queryKey: chatKeys.capabilities,
    queryFn: async () => (await client().getCapabilities({})).capabilities,
    staleTime: 10 * 60_000,
  };
}

/** What a server may do without. */
export type OptionalFeature = "callsEnabled" | "assistEnabled" | "secretTalkEnabled";

/**
 * Whether this server has the feature, for what offers it: `unknown` while its answer is
 * missing, also after a read that failed, so that a control keeps its place and says why it waits.
 */
export function featureOf(data: chat.Capabilities | undefined, feature: OptionalFeature): Told {
  return data ? data[feature] : "unknown";
}

/** The most members this group may have. */
export const memberLimitOf = (
  conversation: Pick<chat.Conversation, "kind">,
  { maxGroupMembers, maxSecretGroupMembers }: Capabilities,
): number => (isSecret(conversation) ? maxSecretGroupMembers : maxGroupMembers);

/**
 * The limits to work with: the server's where it set one, its defaults
 * otherwise. Whether there are calls, AI or secret talks is no limit: `featureOf` answers that.
 */
export function capabilitiesOf(data: chat.Capabilities | undefined): Capabilities {
  if (!data) return DEFAULT_CAPABILITIES;
  return {
    maxTextLength: data.maxTextLength || DEFAULT_CAPABILITIES.maxTextLength,
    maxAttachments: data.maxAttachments || DEFAULT_CAPABILITIES.maxAttachments,
    maxGroupMembers: data.maxGroupMembers || DEFAULT_CAPABILITIES.maxGroupMembers,
    maxSecretGroupMembers: data.maxSecretGroupMembers || DEFAULT_CAPABILITIES.maxSecretGroupMembers,
    editWindowSeconds: data.editWindowSeconds || DEFAULT_CAPABILITIES.editWindowSeconds,
    requestMessageLimit: data.requestMessageLimit || DEFAULT_CAPABILITIES.requestMessageLimit,
    maxPinnedMessages: data.maxPinnedMessages || DEFAULT_CAPABILITIES.maxPinnedMessages,
    povAnswerSeconds: data.povAnswerSeconds || DEFAULT_CAPABILITIES.povAnswerSeconds,
    povReplySeconds: data.povReplySeconds || DEFAULT_CAPABILITIES.povReplySeconds,
    ringSeconds: data.ringSeconds || DEFAULT_CAPABILITIES.ringSeconds,
    maxSecretFiles: Math.floor((data.maxAttachments || DEFAULT_CAPABILITIES.maxAttachments) / 2),
    maxSecretFileBytes: Math.max(0, Number(data.maxSecretAttachmentBytes) - SEAL_BYTES),
  };
}
