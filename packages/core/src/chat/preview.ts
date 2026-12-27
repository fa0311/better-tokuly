import { chat, type common, media, toMillis } from "@tokuly/api";
import type { i18n as I18n } from "i18next";
import { byteSize } from "../format/bytes";
import { type NamedLink, textInLine } from "../link-cards";
import { isSecret, type WhyNotWrite } from "./model";
import { accountOf, personId, type Shown, type Who } from "./person";
import { chatTimes, playTime } from "./text";

/** Who a sentence is written for: "you" is them, and `who` says how they know the others. */
export interface Reader {
  myId: string;
  who: Who;
}

type AttachmentWord = "photo" | "video" | "voice" | "file";

/** What people call an attachment of this kind: a picture that moves is a photo to them too. */
function wordOf(kind: media.AssetKind): AttachmentWord {
  switch (kind) {
    case media.AssetKind.IMAGE:
    case media.AssetKind.ANIMATION:
      return "photo";
    case media.AssetKind.VIDEO:
      return "video";
    case media.AssetKind.AUDIO:
      return "voice";
    default:
      return "file";
  }
}

/**
 * Sentences built from messages, in the language of `i18n`: the list
 * preview, system notices, call outcomes.
 */
export function chatSentences(i18n: I18n) {
  const t = (key: string, options?: Record<string, unknown>) =>
    i18n.t(key, { ns: "chat", ...options });

  /** A person's name as shown in a sentence ("あなた" for the viewer). */
  function nameOf(user: Shown | undefined, myId: string): string {
    if (!user) return t("people.someone");
    if (user.id === myId) return t("people.you");
    if (user.deleted) return t("people.deleted");
    return user.displayName || `@${user.handle}`;
  }

  /** The name of somebody in a conversation, to its reader. */
  const personName = (person: chat.Person | undefined, { myId, who }: Reader): string =>
    personId(person) === myId ? t("people.you") : nameOf(who(person), myId);

  function namesOf(people: chat.Person[], reader: Reader): string {
    const names = people.map((person) => personName(person, reader));
    if (names.length <= 3) return names.join(t("people.separator"));
    return t("people.andMore", {
      names: names.slice(0, 2).join(t("people.separator")),
      count: names.length - 2,
    });
  }

  /**
   * What a group is called: its name or, where it has none, the others in it. `nameOf` is how the
   * reader's app calls somebody.
   */
  function groupTitle(
    conversation: chat.Conversation,
    myId: string,
    nameOf: (user: common.UserSummary) => string,
  ): string {
    if (conversation.name) return conversation.name;
    // The conversation brings its first few members, and how many there are.
    const names = conversation.members.flatMap((member) => {
      const user = accountOf(member);
      return user && user.id !== myId ? [nameOf(user)] : [];
    });
    if (names.length === 0)
      return t(isSecret(conversation) ? "secret.group.title" : "group.unnamed");
    const all = names.join(t("people.separator"));
    const more = conversation.memberCount - 1 - names.length;
    return more > 0 ? t("people.andMore", { names: all, count: more }) : all;
  }

  /** A notice from the server, in the language the app is shown in (or whichever it has). */
  function noticeText(text: common.LocalizedText | undefined): string {
    if (!text) return "";
    return (i18n.language.startsWith("ja") ? text.ja : text.en) || text.ja || text.en;
  }

  /** How long messages stay, in a word ("1分", "24時間", "7日"; "オフ" for 0). */
  function disappearingTimeText(seconds: number): string {
    if (seconds <= 0) return t("disappearing.off");
    if (seconds < 3600) return t("disappearing.minutes", { count: Math.round(seconds / 60) });
    // Up to a day in hours, then in days.
    const hours = Math.round(seconds / 3600);
    return hours <= 24
      ? t("disappearing.hours", { count: hours })
      : t("disappearing.days", { count: Math.round(hours / 24) });
  }

  /** How long a group makes its members wait between two messages. */
  function slowModeText(seconds: number): string {
    return seconds > 0 && seconds < 60
      ? t("anonymous.seconds", { count: seconds })
      : disappearingTimeText(seconds);
  }

  /** What stands where the text field would, for who may not write here (`whyNotWrite`). */
  function closedText(conversation: chat.Conversation, why: WhyNotWrite): string {
    if (why !== "silenced") return t(`composer.${why}`);
    const until = conversation.viewer?.silencedUntil;
    return until
      ? t("anonymous.silencedYouUntil", { time: chatTimes(i18n).dateTime(toMillis(until)) })
      : t("anonymous.silencedYou");
  }

  /** The sentence of a system message ("Aoi added Ren"). */
  function systemText(event: chat.SystemEvent | undefined, reader: Reader): string {
    if (!event) return "";
    const actor = personName(event.actor, reader);
    const targets = namesOf(event.targets, reader);
    switch (event.type) {
      case chat.SystemEventType.GROUP_CREATED:
        // A secret group has no name.
        return event.text
          ? t("system.groupCreated", { actor, name: event.text })
          : t("system.secretGroupCreated", { actor });
      case chat.SystemEventType.MEMBERS_ADDED:
        return t("system.membersAdded", { actor, targets });
      case chat.SystemEventType.JOIN_APPROVED:
        return t("system.joinApproved", { actor, targets });
      case chat.SystemEventType.MEMBER_JOINED:
        return t("system.memberJoined", { actor });
      case chat.SystemEventType.MEMBER_LEFT:
        return t("system.memberLeft", { actor });
      case chat.SystemEventType.MEMBER_REMOVED:
        return t("system.memberRemoved", { actor, targets });
      case chat.SystemEventType.GROUP_RENAMED:
        return t("system.renamed", { actor, name: event.text });
      case chat.SystemEventType.ICON_CHANGED:
        return t("system.iconChanged", { actor });
      case chat.SystemEventType.OWNER_CHANGED:
        return event.actor
          ? t("system.ownerHanded", { actor, targets })
          : t("system.ownerInherited", { targets });
      case chat.SystemEventType.ADMIN_ADDED:
        return t("system.adminAdded", { actor, targets });
      case chat.SystemEventType.ADMIN_REMOVED:
        return t("system.adminRemoved", { actor, targets });
      case chat.SystemEventType.MESSAGE_PINNED:
        return t("system.pinned", { actor });
      case chat.SystemEventType.SCREENSHOT_TAKEN:
        return t("system.screenshot", { actor });
      case chat.SystemEventType.DISAPPEARING_CHANGED: {
        if (event.disappearAfterSeconds > 0)
          return t("system.disappearingOn", {
            actor,
            time: disappearingTimeText(event.disappearAfterSeconds),
          });
        return event.actor ? t("system.disappearingOff", { actor }) : t("system.disappearingEnded");
      }
      case chat.SystemEventType.BOT_INSTRUCTIONS_CHANGED:
        return t("system.botInstructions", { actor });
      case chat.SystemEventType.NOTICE:
        return noticeText(event.notice);
      default:
        return "";
    }
  }

  /** How a call turned out, from the viewer's side ("不在着信", "通話 3:25"). */
  function callText(call: chat.CallSummary | undefined, myId: string): string {
    if (!call) return "";
    const outgoing = call.startedById === myId;
    if (call.state !== chat.CallState.ENDED)
      return call.video ? t("call.summary.ongoingVideo") : t("call.summary.ongoing");
    switch (call.endReason) {
      case chat.CallEndReason.COMPLETED:
        return t(call.video ? "call.summary.video" : "call.summary.voice", {
          duration: playTime(call.durationSeconds),
        });
      case chat.CallEndReason.MISSED:
        return outgoing ? t("call.summary.noAnswer") : t("call.summary.missed");
      case chat.CallEndReason.DECLINED:
        return outgoing ? t("call.summary.declinedByThem") : t("call.summary.declined");
      case chat.CallEndReason.CANCELLED:
        return outgoing ? t("call.summary.cancelled") : t("call.summary.missed");
      default:
        return t("call.summary.failed");
    }
  }

  /** What a media message holds: every kind there is, in the order it was sent ("📷 写真 2枚 🎬 動画"). */
  function attachmentsText(attachments: media.Attachment[]): string {
    const [only] = attachments;
    if (!only) return t("preview.media");
    if (attachments.length === 1 && only.fileName && wordOf(only.kind) === "file")
      return only.fileName;
    const counts = new Map<AttachmentWord, number>();
    for (const { kind } of attachments)
      counts.set(wordOf(kind), (counts.get(wordOf(kind)) ?? 0) + 1);
    // Each begins with its emoji, which tells where the next one starts.
    return [...counts].map(([word, count]) => kindText(word, count)).join(" ");
  }

  function kindText(word: AttachmentWord, count: number): string {
    switch (word) {
      case "photo":
        return count > 1 ? t("preview.photos", { count }) : t("preview.photo");
      case "video":
        return count > 1 ? t("preview.videos", { count }) : t("preview.video");
      case "voice":
        return t("preview.voice");
      case "file":
        return count > 1 ? t("preview.files", { count }) : t("preview.file");
    }
  }

  /**
   * What a report of a secret talk's message says of it: only the devices can read it, so the report
   * brings its words, and of a file or a stamp what it is.
   */
  function reportedText(message: Pick<chat.Message, "text" | "stamp" | "attachments">): string {
    if (message.stamp) return `[${message.stamp.name}]`;
    const files = message.attachments.map((attachment) =>
      [
        attachmentsText([attachment]),
        attachment.contentType,
        byteSize(attachment.sizeBytes, i18n.language),
      ].join(", "),
    );
    return [...files.map((file) => `[${file}]`), message.text].filter(Boolean).join(" ");
  }

  /**
   * The content of a message in one line, without saying who sent it. `link`:
   * the link to one of this instance's things in its text (`namedLink`), which
   * the line shows by its name in place of the address.
   */
  function contentText(
    message: Pick<
      chat.Message,
      | "kind"
      | "text"
      | "deleted"
      | "attachments"
      | "system"
      | "call"
      | "povReply"
      | "stamp"
      | "viewOnce"
    >,
    reader: Reader,
    link?: NamedLink,
  ): string {
    if (message.deleted) return t("preview.deleted");
    switch (message.kind) {
      case chat.MessageKind.TEXT:
        return textInLine(message.text, link);
      case chat.MessageKind.STAMP:
        return t("preview.stamp");
      case chat.MessageKind.MEDIA: {
        if (message.povReply) return t("preview.povReply");
        const what = attachmentsText(message.attachments);
        const caption = textInLine(message.text, link);
        return caption ? `${what} ${caption}` : what;
      }
      case chat.MessageKind.VIEW_ONCE:
        return message.viewOnce?.video ? t("preview.onceVideo") : t("preview.oncePhoto");
      case chat.MessageKind.LOCATION:
        return t("preview.location");
      case chat.MessageKind.HELLO:
        return t("preview.hello");
      case chat.MessageKind.SYSTEM:
        return systemText(message.system, reader);
      case chat.MessageKind.CALL:
        return callText(message.call, reader.myId);
      case chat.MessageKind.POV_REQUEST:
        return t("preview.povRequest");
      case chat.MessageKind.ENCRYPTED:
        return t("preview.encrypted");
      default:
        return "";
    }
  }

  /**
   * The preview under a conversation's name: "あなた: …" for own messages,
   * the sender's name in groups. `link` as in `contentText`.
   */
  function previewText(
    message: chat.Message | undefined,
    reader: Reader,
    group: boolean,
    link?: NamedLink,
  ): string {
    if (!message) return "";
    const content = contentText(message, reader, link);
    if (
      message.kind === chat.MessageKind.SYSTEM ||
      message.kind === chat.MessageKind.CALL ||
      !message.sender
    )
      return content;
    if (personId(message.sender) === reader.myId) return t("preview.fromYou", { content });
    return group
      ? t("preview.from", { name: personName(message.sender, reader), content })
      : content;
  }

  /** The line quoted above a reply. `link` as in `contentText`, of `reply.text`. */
  function replyText(reply: chat.ReplyReference, reader: Reader, link?: NamedLink): string {
    if (reply.unavailable) return t("reply.unavailable");
    if (reply.text) return textInLine(reply.text, link);
    switch (reply.kind) {
      case chat.MessageKind.STAMP:
        return t("preview.stamp");
      case chat.MessageKind.MEDIA:
        return t("preview.media");
      case chat.MessageKind.VIEW_ONCE:
        return t("preview.once");
      case chat.MessageKind.LOCATION:
        return t("preview.location");
      case chat.MessageKind.HELLO:
        return t("preview.hello");
      default:
        return contentText(
          {
            kind: reply.kind,
            text: reply.text,
            deleted: false,
            attachments: [],
            system: undefined,
            call: undefined,
            povReply: undefined,
            stamp: undefined,
            viewOnce: undefined,
          },
          reader,
        );
    }
  }

  /**
   * What a line calls a mini app a text links to (`name`: "" while it loads),
   * whose name comes from the mini apps and not from a link card.
   */
  function miniAppLink(url: string, name: string): NamedLink {
    return { url, label: name ? t("preview.miniApp", { name }) : t("preview.miniAppLoading") };
  }

  return {
    nameOf,
    groupTitle,
    disappearingTimeText,
    slowModeText,
    closedText,
    miniAppLink,
    systemText,
    callText,
    attachmentsText,
    reportedText,
    contentText,
    previewText,
    replyText,
  };
}
