import {
  Code,
  ConnectError,
  chat,
  common,
  create,
  errorReason,
  versionMismatch,
} from "@tokuly/api";
import type { PollDraft } from "../polls";

/**
 * Messages on their way to the server, as far as every app handles them the
 * same: the order they go out in and whether sending changed the conversation. What they carry (files,
 * photos) and how it is uploaded stay in each app.
 */

/** A place sent as a message. */
export interface OutgoingPlace {
  lat: number;
  lng: number;
  name: string;
  address: string;
}

/** A poll sent as a message. */
export type OutgoingPoll = Pick<PollDraft, "choices" | "multiple" | "seconds">;

/** A message on its way, without what it carries. */
export interface OutgoingMessage {
  /** The idempotency key: retries with it can never send twice. */
  clientId: string;
  conversationId: string;
  createdAt: number;
  text: string;
  stamp?: common.StampRef;
  location?: OutgoingPlace;
  /** A poll; what it asks is the text. */
  poll?: OutgoingPoll;
  /** The message this one answers. */
  replyTo?: chat.Message;
  /** Set when this is the answer to a POV request (sent through PovService). */
  povRequestId?: string;
  /** Each person opens its one photo or video once. */
  viewOnce?: boolean;
  /** Posted as the anonymous group itself. */
  asGroup?: boolean;
  /** It goes into a secret talk, encrypted on the device; it is never written there in the clear. */
  secret?: boolean;
  status: "sending" | "failed";
  /** It got no answer and waits to be sent again by itself; until then it can be discarded. */
  waiting?: boolean;
  /** How often it was sent again by itself while the network was there. */
  tries?: number;
  /** Upload progress, 0..1. */
  progress: number;
  error?: string;
}

/**
 * What a talk's row in the list says of its messages on their way: one waits for the person, or one waits for the
 * network. Nothing of one on its first way, which is there in a moment.
 */
export const unsentIn = (
  items: readonly Pick<OutgoingMessage, "status" | "waiting" | "tries">[],
): "failed" | "waiting" | undefined => {
  if (items.some(({ status }) => status === "failed")) return "failed";
  // Tried again, it still waits: the row does not change with every try.
  return items.some(({ waiting, tries }) => waiting || tries) ? "waiting" : undefined;
};

/** The ID a message on its way is drawn with. */
export const pendingId = (clientId: string) => `pending:${clientId}`;

/** A poll as the API takes it with a message. */
export const pollOf = ({ choices, multiple, seconds }: OutgoingPoll): common.PollInput =>
  create(common.PollInputSchema, { choices, multiple, durationSeconds: BigInt(seconds) });

/** A place as the API carries it in a message. */
export function placeOf(place: OutgoingPlace): chat.LocationShare {
  return create(chat.LocationShareSchema, {
    position: { lat: place.lat, lng: place.lng },
    name: place.name,
    address: place.address,
  });
}

const segmenter =
  typeof Intl !== "undefined" && "Segmenter" in Intl
    ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
    : undefined;
const EMOJI = /^(\p{Extended_Pictographic}|\p{Regional_Indicator}{2}|[#*0-9]️?⃣)/u;

/** 1-3 when the text is nothing but that many emoji (drawn large), like the server counts them. */
export function bigEmojiCount(text: string): number {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length > 64 || !segmenter) return 0;
  let count = 0;
  for (const { segment } of segmenter.segment(trimmed)) {
    if (/^\s+$/.test(segment)) continue;
    if (!EMOJI.test(segment)) return 0;
    if (++count > 3) return 0;
  }
  return count;
}

/** One conversation's deliveries run one after the other, in the order they were written. */
export class SendQueue {
  private readonly tails = new Map<string, Promise<void>>();

  /** Runs `work` once everything queued before it in the conversation is done (or failed). */
  run(conversationId: string, work: () => Promise<void>): Promise<void> {
    const next = (this.tails.get(conversationId) ?? Promise.resolve()).then(work, work);
    this.tails.set(conversationId, next);
    return next;
  }

  clear(): void {
    this.tails.clear();
  }
}

/** While somebody writes, that they do is said again this often (whoever reads it drops it after 6 s). */
const TYPING_EVERY_MS = 3_000;

/** Tells a conversation that somebody is typing in it, and that they stopped; `tell` says it to the server. */
export class TypingSignal {
  private saidAt = 0;

  constructor(private readonly tell: (typing: boolean) => void) {}

  /** The field holds `text` now. */
  typed(text: string): void {
    if (!text.trim()) this.stop();
    else if (Date.now() - this.saidAt > TYPING_EVERY_MS) {
      this.saidAt = Date.now();
      this.tell(true);
    }
  }

  /** What was typed is sent: the outbox tells that (`Outbox.send`), before the message goes. */
  sent(): void {
    this.saidAt = 0;
  }

  /** The field was emptied or left. */
  stop(): void {
    if (this.saidAt === 0) return;
    this.saidAt = 0;
    this.tell(false);
  }
}

/** The server's answers to a send that the same message will get again: it waits for the person. */
const REFUSALS = new Set([
  Code.NotFound,
  Code.PermissionDenied,
  Code.Unauthenticated,
  Code.InvalidArgument,
  Code.FailedPrecondition,
  Code.AlreadyExists,
  Code.Unimplemented,
  Code.ResourceExhausted,
  Code.OutOfRange,
]);

/**
 * Whether a send that failed may go through later by itself: the network was away or the server
 * could not answer or is of another version of the API (it goes once either is updated), as opposed to the server refusing the message. Such a message is tried again
 * (its idempotency key keeps it from arriving twice); a refused one waits with "retry".
 */
export function sendMayPass(error: unknown): boolean {
  if (error instanceof ConnectError)
    return !REFUSALS.has(error.code) || versionMismatch(errorReason(error)) !== undefined;
  // What fetch and the uploads throw when nothing answered.
  return error instanceof TypeError || (error instanceof Error && error.name === "NetworkError");
}

/** The longest an outgoing message is tried again by itself while the network is there. */
export const SEND_TRIES = 5;

/** How long after its `tries`-th failure a message is tried again: 2 s, doubling, a minute at most. */
export function sendRetryDelay(tries: number): number {
  return Math.min(1000 * 2 ** Math.max(1, tries), 60_000);
}

/**
 * Whether sending a message changed the viewer's side of the conversation
 * (`viewer` as it was before): writing in a message request answers it, and
 * a request of one's own counts down. The conversation is read again then.
 */
export function sendChangesViewer(viewer: chat.ViewerState | undefined): boolean {
  return (
    !viewer || viewer.requestState !== chat.RequestState.ACCEPTED || viewer.requestMessagesLeft >= 0
  );
}
