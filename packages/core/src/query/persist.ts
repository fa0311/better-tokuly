import type { DehydratedState, Query, QueryKey } from "@tanstack/query-core";
import { API_MAJOR } from "@tokuly/api/version";
import { goneAt, heldWithout } from "../chat/expiry";
import { friendKeys } from "../friends/keys";

/**
 * What of the query cache is kept on the device, the same in every app: which
 * queries, how much of each, for how long, and how it is written (API messages
 * hold 64-bit numbers and bytes, which JSON has no words for). Where it is
 * written (a file, IndexedDB) and when stay in each app. Each account has its
 * own copy; it is removed when the account signs out.
 *
 * A restored query is older than its `staleTime`, so it is read again as soon
 * as it is shown and the network answers; until then it is what was last seen.
 */

/** A copy older than this is not shown: a week away, the last state says little. */
export const KEPT_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/** The copy is at most this long (characters); past it the message windows go first, then all of it. */
export const KEPT_MAX_LENGTH = 3_000_000;

/** The message windows of this many conversations, the ones read last. */
export const KEPT_CONVERSATIONS = 20;

/** This many of a window's newest messages. */
export const KEPT_MESSAGES = 60;

/** Kept queries live this long in memory unwatched, or a session would write back less than it restored. */
export const KEPT_GC_MS = 24 * 60 * 60 * 1000;

/**
 * A copy of another version is dropped. What is kept are messages of the API, so its MAJOR is part
 * of it; the number after it goes up when the apps' own part changes (which queries, how written).
 */
export const KEPT_VERSION = `${API_MAJOR}.4`;

/** Restored, this list is not read again whole: it looks for what is new and refreshes what it shows (`lookForNewEntries`). */
export const looksForNewItself = (key: QueryKey): boolean => startsWith(key, "notes", "timeline");

const startsWith = (key: QueryKey, ...prefix: unknown[]) =>
  prefix.every((part, index) => key[index] === part);

const isTimeline = (key: QueryKey) => startsWith(key, "chat", "timeline");

/** What the rows kept name by an ID (`./held-once`). */
export const isHeldOnce = (key: QueryKey) => startsWith(key, "chat", "personas");

/**
 * Whether a query is kept: the chat list and its conversations, their message
 * windows and how the personas in them look, the unread counts, the friends (not what they listen to: that is about now) and their last pins, the home timeline, the
 * notification inbox, the viewer's own profile (`handle`), their settings (the
 * app starts in the look they chose), and what a new note asks for: the note rules with the
 * viewer's agreement, and their usual audience.
 */
export function isKept(key: QueryKey, viewer: { handle: string }): boolean {
  return (
    startsWith(key, "chat", "list", "inbox") ||
    startsWith(key, "chat", "conversation") ||
    isTimeline(key) ||
    isHeldOnce(key) ||
    startsWith(key, "chat", "unread") ||
    (startsWith(key, "social", "friends") && !startsWith(key, ...friendKeys.playing)) ||
    startsWith(key, "geo", "lastPins") ||
    (startsWith(key, "notes", "timeline", "home") && key.length === 3) ||
    startsWith(key, "notify", "inbox", "all") ||
    startsWith(key, "notify", "unread") ||
    startsWith(key, "notes", "rules") ||
    startsWith(key, "notes", "default-audience") ||
    startsWith(key, "identity", "settings") ||
    (viewer.handle !== "" && startsWith(key, "identity", "profile", viewer.handle))
  );
}

/**
 * The keys (prefixes) of what is kept, for `setQueryDefaults({ gcTime: KEPT_GC_MS })`: a kept
 * query nobody watches stays in memory, so that what is written is not less than what was read.
 */
export function keptPrefixes(viewer: { handle: string }): QueryKey[] {
  return [
    ["chat", "list", "inbox"],
    ["chat", "conversation"],
    ["chat", "timeline"],
    ["chat", "personas"],
    ["chat", "unread"],
    ["social", "friends"],
    ["geo", "lastPins"],
    ["notes", "timeline", "home"],
    ["notify", "inbox", "all"],
    ["notify", "unread"],
    ["notes", "rules"],
    ["notes", "default-audience"],
    ["identity", "settings"],
    ...(viewer.handle ? [["identity", "profile", viewer.handle]] : []),
  ];
}

/**
 * For `dehydrate`: kept queries that hold an answer, also when the last read again failed (without a
 * network all of them do: what was kept stays kept).
 */
export function shouldKeep(viewer: { handle: string }) {
  return (query: Query): boolean =>
    query.state.data !== undefined && isKept(query.queryKey, viewer);
}

type Kept = DehydratedState["queries"][number];

/** The answer alone, without how the last read again went. */
function answered(query: Kept): Kept {
  if (query.state.status === "success" && query.state.fetchStatus === "idle") return query;
  return {
    ...query,
    state: {
      ...query.state,
      status: "success",
      fetchStatus: "idle",
      error: null,
      fetchFailureCount: 0,
      fetchFailureReason: null,
    },
  };
}

/** The first page of a paged query; the newest messages of a window; anything else as it is. */
function shortened(query: Kept): Kept {
  const data = query.state.data as
    | { pages?: unknown[]; pageParams?: unknown[]; messages?: unknown[]; hasOlder?: boolean }
    | null
    | undefined;
  if (!data || typeof data !== "object") return query;
  if (Array.isArray(data.pages) && Array.isArray(data.pageParams)) {
    if (data.pages.length <= 1) return query;
    return {
      ...query,
      state: {
        ...query.state,
        data: { ...data, pages: data.pages.slice(0, 1), pageParams: data.pageParams.slice(0, 1) },
      },
    };
  }
  if (isTimeline(query.queryKey) && Array.isArray(data.messages)) {
    if (data.messages.length <= KEPT_MESSAGES) return query;
    // The cursor to older messages pointed before the ones dropped, so it goes: the window gets
    // another when it is read again (`MessagePager.first`), and pages back from there.
    return {
      ...query,
      state: {
        ...query.state,
        data: {
          ...data,
          messages: data.messages.slice(-KEPT_MESSAGES),
          olderCursor: "",
          hasOlder: true,
        },
      },
    };
  }
  return query;
}

/** What is written of a dehydrated cache: the windows read last, every query shortened. */
export function keptState(state: DehydratedState): DehydratedState {
  const windows = state.queries
    .filter((query) => isTimeline(query.queryKey))
    .sort((a, b) => b.state.dataUpdatedAt - a.state.dataUpdatedAt)
    .slice(0, KEPT_CONVERSATIONS);
  return {
    mutations: [],
    queries: state.queries
      .filter((query) => !isTimeline(query.queryKey) || windows.includes(query))
      .map(answered)
      .map(shortened),
  };
}

/** The copy as it is written: `timestamp` is when, `buster` which version wrote it. */
export interface KeptClient {
  timestamp: number;
  buster: string;
  clientState: DehydratedState;
}

const BIG = "$big";
const BYTES = "$bytes";

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function fromBase64(text: string): Uint8Array {
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

/** JSON that also carries what API messages hold: 64-bit numbers and bytes. Read with `fromKeptText`. */
export function toKeptText(value: unknown): string {
  return JSON.stringify(value, (_key, part: unknown) => {
    if (typeof part === "bigint") return { [BIG]: part.toString() };
    if (part instanceof Uint8Array) return { [BYTES]: toBase64(part) };
    return part;
  });
}

/** What `toKeptText` wrote, or `undefined` when the text is not that (cut off, empty). */
export function fromKeptText(text: string): unknown {
  try {
    return JSON.parse(text, (_key, part: unknown) => {
      if (part && typeof part === "object") {
        const tagged = part as Record<string, unknown>;
        if (typeof tagged[BIG] === "string") return BigInt(tagged[BIG]);
        if (typeof tagged[BYTES] === "string") return fromBase64(tagged[BYTES]);
      }
      return part;
    });
  } catch {
    return undefined;
  }
}

const write = (client: KeptClient) => toKeptText(client);

/**
 * The copy as text, within `KEPT_MAX_LENGTH`: too long, the message windows are left out;
 * still too long, nothing is written (`undefined`).
 */
export function encodeKept(client: KeptClient): string | undefined {
  const state = keptState(client.clientState);
  const whole = write({ ...client, clientState: state });
  if (whole.length <= KEPT_MAX_LENGTH) return whole;
  const without = write({
    ...client,
    clientState: {
      ...state,
      queries: state.queries.filter((query) => !isTimeline(query.queryKey)),
    },
  });
  return without.length <= KEPT_MAX_LENGTH ? without : undefined;
}

/**
 * The copy read back, or `undefined` when it is not one (cut off, another version, too old).
 * Messages that disappeared since it was written are not in it.
 */
export function decodeKept(text: string, now = Date.now()): KeptClient | undefined {
  const client = fromKeptText(text) as KeptClient | undefined;
  if (!client || typeof client !== "object") return undefined;
  if (client.buster !== KEPT_VERSION || !Array.isArray(client.clientState?.queries))
    return undefined;
  if (typeof client.timestamp !== "number" || now - client.timestamp > KEPT_MAX_AGE_MS)
    return undefined;
  const gone = goneAt(now);
  const queries = client.clientState.queries.map((query) => {
    const data = heldWithout(query.queryKey, query.state.data, gone);
    return data === query.state.data ? query : { ...query, state: { ...query.state, data } };
  });
  return { ...client, clientState: { ...client.clientState, queries } };
}
