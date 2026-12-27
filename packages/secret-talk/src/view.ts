/**
 * A secret talk's messages as the screens draw them. The timeline holds what
 * the server has (ciphertext); this turns each message into the text or stamp
 * or files it says on this device, folds edits and reactions (sent as messages of their
 * own) into the messages they change, and leaves a placeholder where this
 * device cannot read. Nothing decrypted goes into the query cache.
 */
import { base64Decode } from "@bufbuild/protobuf/wire";
import { timestampFromMs } from "@bufbuild/protobuf/wkt";
import { chat, common, create, media, toMillis } from "@tokuly/api";
import { ATTACHMENT_ASSET_KIND, bigEmojiCount, personId } from "@tokuly/core/chat";
import type { Plain, TalkDevices } from "./engine";
import type { MediaItem, Payload } from "./payload";
import type { TalkStatus } from "./state";

export interface SecretWords {
  unreadable: string;
  before: string;
  decrypting: string;
  /** What a message with files holds, in a word, for a reply to it. */
  attachments(attachments: media.Attachment[]): string;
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

/**
 * A file as the screens know attachments. It has no address: the one it is shown at comes and goes
 * (`SecretState.files`), but the room it takes is known from the start.
 */
function attachmentOf({ kind, file, width, height, duration, waveform }: MediaItem) {
  const size = { width: width ?? 0, height: height ?? 0 };
  return create(media.AttachmentSchema, {
    assetId: file.url,
    kind: ATTACHMENT_ASSET_KIND[kind],
    contentType: file.contentType,
    sizeBytes: BigInt(file.size),
    fileName: file.filename,
    image: kind === "image" ? size : undefined,
    video:
      kind === "video" || kind === "audio"
        ? { ...size, durationSeconds: duration ?? 0, hasAudio: true }
        : undefined,
    waveform: waveform ? base64Decode(waveform) : new Uint8Array(),
    status: media.AssetStatus.READY,
  });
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
        (target.payload.t === "text" || target.payload.t === "media")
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

/** The payloads that are messages, as the kinds the screens draw. */
const KIND_OF: Partial<Record<Payload["t"], chat.MessageKind>> = {
  text: chat.MessageKind.TEXT,
  stamp: chat.MessageKind.STAMP,
  media: chat.MessageKind.MEDIA,
};

export interface ShowOptions {
  plain: Record<string, Plain>;
  status: TalkStatus | undefined;
  myId: string;
  /** The members, as far as they are known: who is who, for replies and the lines about devices. */
  people: readonly chat.Person[];
  words: SecretWords;
  /** Origins stamp pictures may come from. */
  origins: readonly string[];
  devices: TalkDevices | undefined;
  /** Whether there are messages before and after these. */
  hasOlder: boolean;
  hasNewer: boolean;
  /** Messages up to this `seq` were held back long enough (`HELD_BACK_MS`): they show, read or not. */
  waitedFor: bigint;
}

/**
 * How long a message that arrived is held back until it is read. Its placeholder is one line and what
 * it says may be a picture, so showing both moves everything above twice. It is the time an opening
 * conversation waits for what it lacks (`OPENS_BEHIND_MS`): nobody is waiting for a message they do
 * not know of, but one that takes longer is said to be there.
 */
export const HELD_BACK_MS = 1_500;

/**
 * The messages that arrived in an open talk and are still being read: nothing newer from another
 * device was. (What this device sent it knows at once, maybe before what came just ahead of it.)
 */
export function arriving(
  messages: readonly chat.Message[],
  { plain, status, myId, hasNewer }: Pick<ShowOptions, "plain" | "status" | "myId" | "hasNewer">,
): chat.Message[] {
  if (status !== "ready" || hasNewer) return [];
  const isMine = (said: Plain) => said.kind === "message" && said.sender === myId;
  const lastRead = messages.findLastIndex(({ id }) => {
    const said = plain[id];
    return said && !isMine(said);
  });
  return messages
    .slice(lastRead + 1)
    .filter(
      ({ id, encrypted, deleted }) =>
        encrypted && !encrypted.control && !deleted && plain[id] === undefined,
    );
}

/** The talk's messages as they read on this device; one that is `arriving` comes once it is read. */
export function showSecret(
  messages: readonly chat.Message[],
  options: ShowOptions,
): chat.Message[] {
  const { plain, myId } = options;
  const { edits, reactions } = fold(plain);
  const byId = new Map(messages.map((message) => [message.id, message]));
  // Who is gone from the talk is among its members no more; what is said there still names them.
  const people = new Map(
    [
      ...messages.flatMap(({ sender, system }) => [
        sender,
        system?.actor,
        ...(system?.targets ?? []),
      ]),
      ...options.people,
    ].map((person) => [personId(person), person]),
  );
  const person = (id: string) => people.get(id);

  const replyTo = (target: string | undefined): chat.ReplyReference | undefined => {
    if (!target) return undefined;
    const said = plain[target];
    const stored = byId.get(target);
    if (said?.kind !== "message" || stored?.deleted)
      return create(chat.ReplyReferenceSchema, { messageId: target, unavailable: true });
    const payload = said.payload;
    const words =
      payload.t === "text" || payload.t === "media" ? (edits.get(target) ?? payload.text) : "";
    return create(chat.ReplyReferenceSchema, {
      messageId: target,
      seq: BigInt(said.seq),
      sender: person(said.sender),
      kind: KIND_OF[payload.t] ?? chat.MessageKind.TEXT,
      text:
        payload.t === "media" && !words
          ? options.words.attachments(payload.items.map(attachmentOf))
          : words.slice(0, 120),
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

  const heldBack = new Set(
    arriving(messages, options).filter((message) => message.seq > options.waitedFor),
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
    if (heldBack.has(message)) continue;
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
    if (
      said?.kind === "message" &&
      (said.payload.t === "text" || said.payload.t === "stamp" || said.payload.t === "media")
    ) {
      const payload = said.payload;
      const edited = payload.t === "stamp" ? undefined : edits.get(message.id);
      shown.push({
        ...message,
        kind: KIND_OF[payload.t] ?? chat.MessageKind.TEXT,
        text: payload.t === "stamp" ? "" : (edited ?? payload.text),
        attachments: payload.t === "media" ? payload.items.map(attachmentOf) : [],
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
          : options.status === "ready" && (options.hasNewer || message.seq < lastRead)
            ? options.words.before
            : options.words.decrypting;
    shown.push({ ...message, kind: chat.MessageKind.ENCRYPTED, text });
  }
  if (!options.hasNewer) tellUntil(Number.POSITIVE_INFINITY, undefined);
  return shown;
}
