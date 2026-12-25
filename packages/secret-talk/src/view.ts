/**
 * A secret talk's messages as the screens draw them. The timeline holds what
 * the server has (ciphertext); this turns each message into the text or stamp
 * it says on this device, folds edits and reactions (sent as messages of their
 * own) into the messages they change, and leaves a placeholder where this
 * device cannot read. Nothing decrypted goes into the query cache.
 */
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { chat, common, create, toMillis } from "@tokuly/api";
import { bigEmojiCount, personId } from "@tokuly/core/chat";
import type { Plain, TalkDevices } from "./engine";
import type { TalkStatus } from "./state";

export interface SecretWords {
  unreadable: string;
  before: string;
  decrypting: string;
  /** A device of this person joined or left the talk. */
  device(change: "joined" | "left", person: chat.Person | undefined): string;
}

/** Stamp pictures are shown only from where this app's own pictures come from. */
function safeUrl(url: string, origins: readonly string[]): string {
  try {
    return origins.includes(new URL(url).origin) ? url : "";
  } catch {
    return "";
  }
}

interface Folded {
  edits: Map<string, string>;
  reactions: Map<string, Map<string, Set<string>>>;
}

/** Edits (by the sender of the message only) and reactions, in the order they were sent. */
function fold(plain: Record<string, Plain>): Folded {
  const edits = new Map<string, string>();
  const reactions = new Map<string, Map<string, Set<string>>>();
  const changes = Object.values(plain)
    .flatMap((entry) => (entry.kind === "message" ? [entry] : []))
    .filter((entry) => entry.payload.t === "edit" || entry.payload.t === "react")
    .sort((a, b) => a.seq - b.seq);
  for (const change of changes) {
    const payload = change.payload;
    if (payload.t === "edit") {
      const target = plain[payload.target];
      if (
        target?.kind === "message" &&
        target.sender === change.sender &&
        target.payload.t === "text"
      )
        edits.set(payload.target, payload.text);
    } else if (payload.t === "react") {
      const byEmoji = reactions.get(payload.target) ?? new Map<string, Set<string>>();
      const users = byEmoji.get(payload.emoji) ?? new Set<string>();
      if (payload.add) users.add(change.sender);
      else users.delete(change.sender);
      byEmoji.set(payload.emoji, users);
      reactions.set(payload.target, byEmoji);
    }
  }
  return { edits, reactions };
}

export interface ShowOptions {
  plain: Record<string, Plain>;
  status: TalkStatus | undefined;
  myId: string;
  /** Who is who, for replies. */
  people: readonly chat.Person[];
  words: SecretWords;
  /** Origins stamp pictures may come from. */
  origins: readonly string[];
  devices: TalkDevices | undefined;
  /** Whether there are messages before and after these. */
  hasOlder: boolean;
  hasNewer: boolean;
}

/** The talk's messages as they read on this device. */
export function showSecret(
  messages: readonly chat.Message[],
  options: ShowOptions,
): chat.Message[] {
  const { plain, myId } = options;
  const { edits, reactions } = fold(plain);
  const byId = new Map(messages.map((message) => [message.id, message]));
  const person = (id: string) => options.people.find((p) => personId(p) === id);

  const replyTo = (target: string | undefined): chat.ReplyReference | undefined => {
    if (!target) return undefined;
    const said = plain[target];
    const stored = byId.get(target);
    if (said?.kind !== "message" || stored?.deleted)
      return create(chat.ReplyReferenceSchema, { messageId: target, unavailable: true });
    const payload = said.payload;
    return create(chat.ReplyReferenceSchema, {
      messageId: target,
      seq: BigInt(said.seq),
      sender: person(said.sender),
      kind: payload.t === "stamp" ? chat.MessageKind.STAMP : chat.MessageKind.TEXT,
      text: payload.t === "text" ? (edits.get(target) ?? payload.text).slice(0, 120) : "",
      thumbnailUrl: payload.t === "stamp" ? safeUrl(payload.stamp.imageUrl, options.origins) : "",
    });
  };

  const counts = (id: string): chat.ReactionCount[] =>
    [...(reactions.get(id) ?? new Map<string, Set<string>>()).entries()]
      .filter(([, users]) => users.size > 0)
      .map(([emoji, users]) =>
        create(chat.ReactionCountSchema, {
          emoji,
          count: users.size,
          reactedByMe: users.has(myId),
        }),
      );

  // Messages after the last one read are still being read; those before it came before this device.
  const lastRead = messages.reduce(
    (last, message) => (plain[message.id] && message.seq > last ? message.seq : last),
    -1n,
  );
  const shown: chat.Message[] = [];
  // A device's coming or going stands before the first message of the epoch it began. One from before
  // the loaded messages waits until those are.
  const changes = [...(options.devices?.changes ?? [])];
  let epoch = options.hasOlder ? undefined : -1;
  // Dated when this browser saw it, within the times of the messages around it (it may have been away
  // meanwhile), so the line stays under its day when the next message comes.
  let previousAt = 0;
  const seenAt = (at: number, next: chat.Message | undefined) =>
    timestampFromMs(Math.max(previousAt, next ? Math.min(at, toMillis(next.createdAt)) : at));
  const tellUntil = (until: number, next: chat.Message | undefined) => {
    while (changes[0] && changes[0].epoch <= until) {
      const change = changes.shift();
      if (!change || epoch === undefined || change.epoch <= epoch) continue;
      shown.push(
        create(chat.MessageSchema, {
          id: `device-${change.change}-${change.epoch}-${change.deviceId}`,
          kind: chat.MessageKind.SYSTEM,
          text: options.words.device(change.change, person(change.userId)),
          createdAt: seenAt(change.at, next),
        }),
      );
    }
    epoch = until;
  };
  for (const message of messages) {
    const encrypted = message.encrypted;
    if (encrypted) tellUntil(Number(encrypted.epoch), message);
    previousAt = toMillis(message.createdAt);
    if (!encrypted) {
      shown.push(message);
      continue;
    }
    if (encrypted.control) continue;
    if (message.deleted) {
      shown.push(message);
      continue;
    }
    const said = plain[message.id];
    if (said?.kind === "message" && (said.payload.t === "text" || said.payload.t === "stamp")) {
      const payload = said.payload;
      const edited = payload.t === "text" ? edits.get(message.id) : undefined;
      shown.push({
        ...message,
        kind: payload.t === "text" ? chat.MessageKind.TEXT : chat.MessageKind.STAMP,
        text: payload.t === "text" ? (edited ?? payload.text) : "",
        bigEmojiCount: payload.t === "text" ? bigEmojiCount(edited ?? payload.text) : 0,
        editedAt: edited !== undefined ? message.createdAt : undefined,
        stamp:
          payload.t === "stamp"
            ? create(common.StampRefSchema, {
                id: payload.stamp.id,
                packId: payload.stamp.packId,
                name: payload.stamp.name,
                imageUrl: safeUrl(payload.stamp.imageUrl, options.origins),
                animationUrl: safeUrl(payload.stamp.animationUrl, options.origins),
                format: payload.stamp.format,
                width: payload.stamp.width,
                height: payload.stamp.height,
              })
            : undefined,
        replyTo: replyTo(payload.reply),
        reactions: counts(message.id),
      });
      continue;
    }
    const text =
      said?.kind === "unreadable"
        ? said.why === "before"
          ? options.words.before
          : options.words.unreadable
        : options.status === "failed"
          ? options.words.unreadable
          : options.status === "ready" && message.seq < lastRead
            ? options.words.before
            : options.words.decrypting;
    shown.push({ ...message, kind: chat.MessageKind.ENCRYPTED, text });
  }
  if (!options.hasNewer) tellUntil(Number.POSITIVE_INFINITY, undefined);
  return shown;
}
