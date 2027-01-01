import { useQueryClient } from "@tanstack/react-query";
import { chat, toMillis } from "@tokuly/api";
import {
  besideOf,
  isAnswer,
  isBeingWritten,
  isBubble,
  isVisual,
  type PendingState,
  personId,
  type Reader,
  tokenizeMessage,
} from "@tokuly/core/chat";
import { ownLinkAlone } from "@tokuly/core/link-cards";
import { isOwnLink, ownLinkPath } from "@tokuly/core/links";
import { Image } from "expo-image";
import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import {
  CornerUpRight,
  Megaphone,
  Phone,
  PhoneMissed,
  PhoneOff,
  Pin,
  RotateCw,
  Square,
  Video,
} from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { type LineMenuContent, MessageLine } from "#/components/message";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { LinkCard, TextLinkCard } from "#/features/engagement/link-card";
import { SiteCard } from "#/features/engagement/site-card";
import { openPath } from "#/features/history/open";
import {
  MiniAppCard,
  miniAppAlone,
  miniAppLinkOf,
  openMiniApp,
  PostedMiniAppCard,
  TextMiniAppCard,
} from "#/features/miniapps/card";
import { SentStamp } from "#/features/stamps/sent-stamp";
import { SERVER_URL } from "#/lib/config";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { absolute } from "./attachment-parts";
import { Attachments } from "./attachments";
import { useStopAnswer } from "./bot";
import { useCallAgain } from "./calls/call-again";
import { joinCall, useActiveCallId } from "./calls/session";
import { useFeature, useWho } from "./data";
import { useNamedLink } from "./named-link";
import { PlaceCard } from "./place-card";
import { MessagePoll } from "./poll";
import { PovReplyFooter, PovRequestCard } from "./pov";
import { callText, clock, contentText, replyText, systemText } from "./text";
import { OnceCard, type OnceOpener } from "./view-once";
import { WritingDots } from "./writing-dots";

const STAMP_SIZE = 140;

/**
 * The text of a message: links open in the in-app browser (a mini app's in
 * its own screen), mentions stand out, custom emoji are drawn.
 */
function MessageText({
  message,
  mine,
  big = false,
  asks = false,
}: {
  message: chat.Message;
  mine: boolean;
  /** Nothing but a few emoji, which stand without a bubble. */
  big?: boolean;
  /** It is the question of the message's poll: as every poll's card has it. */
  asks?: boolean;
}) {
  const tokens = tokenizeMessage(message, useWho(message.conversationId));
  const withEmoji = useEmojiText();
  return (
    // Not `selectable`: the system's text selection would take the long press that opens the menu
    // (which has "copy").
    <Text
      style={{ writingDirection: "auto", textAlign: "auto" }}
      className={`${asks ? "text-sm font-black" : big ? (message.bigEmojiCount === 1 ? "text-6xl" : "text-5xl") : "text-base"} ${mine ? "text-on-brand" : "text-ink"}`}
    >
      {tokens.map((token, index) =>
        token.type === "link" ? (
          <Text
            key={index}
            className="underline"
            onPress={() => {
              const miniApp = miniAppLinkOf(token.href);
              if (miniApp)
                openMiniApp(miniApp, { kind: "conversation", id: message.conversationId });
              // An address of this server is a screen of the app, not a page in a browser.
              else if (isOwnLink(token.href, SERVER_URL)) openPath(ownLinkPath(token.href));
              else void WebBrowser.openBrowserAsync(token.href);
            }}
          >
            {token.text}
          </Text>
        ) : token.type === "text" ? (
          withEmoji(token.text, asks ? 16 : big ? 44 : 20)
        ) : (
          <Text
            key={index}
            onPress={token.type === "mention" ? () => router.push(`/u/${token.handle}`) : undefined}
            className={`font-bold ${mine ? "bg-brand-strong" : "bg-brand-soft text-brand-strong"}`}
          >
            {token.text}
          </Text>
        ),
      )}
    </Text>
  );
}

/** One call in the conversation: how it went, and the way back in (join while it runs, call back afterwards). */
function CallCard({
  message,
  myId,
  canCall,
  canCallAgain,
}: {
  message: chat.Message;
  myId: string;
  canCall: boolean;
  canCallAgain: boolean;
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const inCall = useActiveCallId();
  const call = message.call;
  const { has, reading } = useFeature("callsEnabled");
  const again = useCallAgain(message.conversationId, {
    calls: canCallAgain && call?.state === chat.CallState.ENDED && has,
    video: Boolean(call?.video),
  });
  if (!call) return null;
  const live = call.state !== chat.CallState.ENDED;
  const outgoing = call.startedById === myId;
  const missed =
    !live &&
    !outgoing &&
    (call.endReason === chat.CallEndReason.MISSED ||
      call.endReason === chat.CallEndReason.CANCELLED);
  const unanswered = !live && call.endReason !== chat.CallEndReason.COMPLETED;
  const Icon = missed ? PhoneMissed : unanswered ? PhoneOff : call.video ? Video : Phone;

  return (
    <View
      testID="call-message"
      className="my-1 max-w-[92%] flex-row items-center gap-3 self-center rounded-full border border-line bg-surface py-1.5 pr-2 pl-3"
    >
      <View
        className={`size-8 items-center justify-center rounded-full ${
          live ? "bg-success" : missed ? "bg-danger" : "bg-surface-2"
        }`}
      >
        <Icon size={16} color={live || missed ? INK_ON_BRIGHT : colors["ink-soft"]} />
      </View>
      <View className="min-w-0">
        <Text
          numberOfLines={1}
          className={`text-sm font-black ${missed ? "text-danger" : "text-ink"}`}
        >
          {callText(call, myId)}
        </Text>
        <Text className="text-[11px] font-bold text-ink-faint">
          {clock(toMillis(message.createdAt))}
        </Text>
      </View>
      {canCall && live && inCall !== call.callId && (
        <Button
          testID="call-join"
          size="sm"
          variant="lime"
          onPress={() =>
            void joinCall(queryClient, {
              id: call.callId,
              conversationId: message.conversationId,
              video: call.video,
            })
          }
        >
          {t("call.join")}
        </Button>
      )}
      {again && (
        <View
          accessibilityElementsHidden={reading}
          importantForAccessibility={reading ? "no-hide-descendants" : "auto"}
          pointerEvents={reading ? "none" : "auto"}
          className={reading ? "opacity-0" : again.refused ? "opacity-55" : undefined}
        >
          <Button testID="call-again" size="sm" variant="ghost" onPress={again.start}>
            {outgoing ? t("call.again") : t("call.back")}
          </Button>
        </View>
      )}
    </View>
  );
}

/** Stops the answer it stands beside. */
function StopAnswer({ message }: { message: chat.Message }) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const stopAnswer = useStopAnswer();
  const [stopping, setStopping] = useState(false);
  return (
    <Pressable
      testID="stop-answer"
      accessibilityRole="button"
      accessibilityLabel={t("bot.stop")}
      accessibilityState={{ disabled: stopping }}
      // Pressed on more than is seen of it: 44 px.
      hitSlop={8}
      onPress={() => {
        if (stopping) return;
        setStopping(true);
        void stopAnswer(message).then((stopped) => stopped || setStopping(false));
      }}
      className={`size-7 items-center justify-center rounded-full border-2 border-line bg-surface active:bg-surface-2 ${stopping ? "opacity-50" : ""}`}
    >
      <Square size={10} color={colors["ink-soft"]} fill={colors["ink-soft"]} />
    </Pressable>
  );
}

/**
 * Beside an answer of Tokuly Bot: whoever asked stops it here while it is written, and then its time
 * stands here, with a word when it is not whole. As wide in every state as the widest, so that the
 * words of the bubble do not break anew.
 */
function AnswerMeta({ message, mayStop }: { message: chat.Message; mayStop: boolean }) {
  const { t } = useTranslation("chat");
  const cutShort =
    message.answerState === chat.AnswerState.STOPPED
      ? t("bot.stopped")
      : message.answerState === chat.AnswerState.INTERRUPTED
        ? t("bot.interrupted")
        : undefined;
  const time = clock(toMillis(message.createdAt));
  return (
    <View testID="answer-meta" className="min-w-7 shrink-0 items-start pb-0.5">
      <View
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        className="h-0 overflow-hidden"
      >
        {[time, t("bot.stopped"), t("bot.interrupted")].map((words) => (
          <Text key={words} numberOfLines={1} className={SAID}>
            {words}
          </Text>
        ))}
      </View>
      {message.pinned && <Pinned />}
      {!isBeingWritten(message) ? (
        <>
          {cutShort && (
            <Text testID="answer-cut-short" className={`${SAID} text-ink-faint`}>
              {cutShort}
            </Text>
          )}
          <Text numberOfLines={1} className={`${SAID} text-ink-faint`}>
            {time}
          </Text>
        </>
      ) : mayStop ? (
        <StopAnswer message={message} />
      ) : (
        <View
          testID="answer-writing"
          accessible
          accessibilityLabel={t("bot.writing")}
          className="flex-row items-center gap-1 py-1.5"
        >
          <WritingDots />
        </View>
      )}
    </View>
  );
}

function Pinned() {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={t("message.pinned")}>
      <Pin size={12} color={colors["ink-faint"]} />
    </View>
  );
}

const SAID = "text-[11px] leading-[14px] font-bold";

/** A message that is not on the server: it failed, or got no answer and goes out again by itself. */
function UnsentLine({
  pending,
  onUnsent,
}: {
  pending: PendingState;
  onUnsent(what: "retry" | "discard"): void;
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const waiting = pending.status === "waiting";
  return (
    <View
      testID={waiting ? "message-waiting" : "message-failed"}
      accessibilityLiveRegion="polite"
      className="flex-row flex-wrap items-center justify-end gap-x-3 px-1"
    >
      <Text className={`text-xs font-bold ${waiting ? "text-ink-soft" : "text-danger"}`}>
        {waiting
          ? t("message.waitingInApp")
          : pending.error
            ? t("message.failedBecause", { reason: pending.error })
            : t("message.failed")}
      </Text>
      <Pressable
        accessibilityRole="button"
        testID="message-retry"
        hitSlop={4}
        onPress={() => onUnsent("retry")}
        className="min-h-11 flex-row items-center gap-1"
      >
        <RotateCw size={14} color={colors["word-brand"]} />
        <Text className="text-xs font-bold text-brand">{t("message.retry")}</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        testID="message-discard"
        hitSlop={4}
        onPress={() => onUnsent("discard")}
        className="min-h-11 min-w-11 items-center justify-center"
      >
        <Text className="text-xs font-bold text-ink-soft">{t("message.discard")}</Text>
      </Pressable>
    </View>
  );
}

/**
 * Beside a bubble, as on the web: that it was read and edited, and the time of a run at its last. On
 * its way it says how far it is, in the room of the time it will have.
 */
function Meta({
  message,
  pending,
  own,
  group,
  last,
  readers,
  onShowReaders,
}: {
  message: chat.Message;
  pending?: PendingState;
  own: boolean;
  group: boolean;
  last: boolean;
  readers: number;
  onShowReaders?(): void;
}) {
  const { t } = useTranslation("chat");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  if (pending) {
    // What failed or waits says so under the bubble, with what can be done.
    if (pending.status !== "sending") return null;
    const uploading = pending.progress !== undefined && pending.progress < 1;
    const percent = Math.round((pending.progress ?? 0) * 100);
    return (
      <View
        testID="message-on-its-way"
        accessible
        accessibilityLabel={uploading ? tm("chat.uploading", { percent }) : tm("chat.sending")}
        className="h-4 min-w-8 items-center justify-center"
      >
        {uploading ? (
          <Text className={`${SAID} text-ink-faint`}>{percent}%</Text>
        ) : (
          <ActivityIndicator size={12} color={colors["ink-faint"]} />
        )}
      </View>
    );
  }
  const beside = besideOf(message, { own, last, readers });
  if (!Object.values(beside).some(Boolean)) return null;
  const read = group ? t("message.readCount", { count: Math.max(readers, 1) }) : t("message.read");
  return (
    <View className={`shrink pb-0.5 ${own ? "items-end" : "items-start"}`}>
      {beside.pinned && <Pinned />}
      {beside.read === "room" ? (
        <Text
          numberOfLines={1}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className={`${SAID} opacity-0`}
        >
          {read}
        </Text>
      ) : (
        beside.read && (
          <Text
            testID="read-mark"
            numberOfLines={1}
            accessibilityRole={onShowReaders && "button"}
            onPress={onShowReaders}
            suppressHighlighting
            className={`${SAID} text-brand`}
          >
            {read}
          </Text>
        )
      )}
      {beside.edited && (
        <Text numberOfLines={1} className={`${SAID} text-ink-faint`}>
          {t("message.edited")}
        </Text>
      )}
      {beside.time && (
        <Text numberOfLines={1} className={`${SAID} text-ink-faint`}>
          {clock(toMillis(message.createdAt))}
        </Text>
      )}
    </View>
  );
}

/** The message a reply answers, above it; a tap goes there. */
function ReplyQuote({
  reply,
  reader,
  onBrand,
  secret,
  onJump,
  onLongPress,
}: {
  reply: chat.ReplyReference;
  reader: Reader;
  onBrand: boolean;
  /** Of a secret talk: what a link in it leads to is not asked of the server. */
  secret: boolean;
  onJump(messageId: string): void;
  onLongPress?(): void;
}) {
  const { t } = useTranslation("chat");
  const said = `text-xs ${onBrand ? "text-on-brand" : "text-ink"}`;
  const link = useNamedLink(secret ? undefined : reply.text);
  return (
    <Pressable
      testID="message-quote"
      accessibilityRole="button"
      disabled={reply.unavailable}
      onPress={() => onJump(reply.messageId)}
      onLongPress={onLongPress}
      delayLongPress={300}
      className={`flex-row items-center gap-2 rounded-xl border-l-4 px-2 py-1 ${onBrand ? "border-on-brand/60 bg-brand-strong" : "border-brand bg-surface-2"} ${
        // The bubble does not grow when the link's name arrives.
        link ? "w-64 max-w-full" : ""
      }`}
    >
      <View className="min-w-0 shrink">
        {reply.unavailable ? (
          <Text className={`font-black ${said}`}>{t("reply.unavailableTitle")}</Text>
        ) : (
          <UserName
            link={false}
            user={reader.who(reply.sender)}
            size="xs"
            className={`font-black ${said}`}
          />
        )}
        <Text
          // A name that arrives does not take a second line.
          numberOfLines={link ? 1 : 2}
          className={`text-xs ${onBrand ? "text-on-brand" : "text-ink-soft"}`}
        >
          {replyText(reply, reader, link)}
        </Text>
      </View>
      {reply.thumbnailUrl !== "" && !reply.unavailable && (
        <Image
          testID="message-quote-picture"
          source={absolute(reply.thumbnailUrl)}
          contentFit="cover"
          style={{ width: 36, height: 36, borderRadius: 8 }}
        />
      )}
    </Pressable>
  );
}

/** What happened to the conversation, between the bubbles. One about a message (pinned, a screenshot of it) leads to it. */
function Notice({
  message,
  reader,
  onJump,
}: {
  message: chat.Message;
  reader: Reader;
  onJump(messageId: string): void;
}) {
  // A secret talk's own notices (a device came or went) are made on this phone, in words already.
  const text = message.system ? systemText(message.system, reader) : message.text;
  const about = message.system?.messageId;
  if (!text) return null;
  return (
    <View className="items-center px-3 py-2">
      <Pressable
        testID="system-message"
        accessibilityRole={about ? "button" : undefined}
        disabled={!about}
        onPress={() => about && onJump(about)}
        className="max-w-[85%] rounded-full bg-surface-2 px-3 py-1"
      >
        <Text className="text-center text-xs font-bold text-ink-soft">{text}</Text>
      </Pressable>
    </View>
  );
}

/** The first hello: a wave, and the way to wave back. */
function Hello({
  mine,
  name,
  onWave,
}: {
  mine: boolean;
  name: string;
  onWave: (() => void) | undefined;
}) {
  const { t } = useTranslation("chat");
  return (
    <View testID="hello-message" className={`gap-1 ${mine ? "items-end" : "items-start"}`}>
      <Text className="text-6xl">👋</Text>
      <Text className="text-sm font-bold text-ink-soft">
        {mine ? t("hello.sent") : t("hello.received", { name })}
      </Text>
      {!mine && onWave && (
        <Button testID="hello-back" size="sm" variant="lime" onPress={onWave}>
          {t("hello.back")}
        </Button>
      )}
    </View>
  );
}

/** What stands where a message was, or where it cannot be read. */
const ABSENT = "text-sm italic text-ink-faint";

/**
 * One message as a bubble (or a centred notice for system messages): the
 * sender's face and name at the start of a run, a quoted reply, the text and
 * photos, reactions, and beside it that it was read, edited or pinned, with the time of a run at
 * its last (`Meta`).
 */
export function MessageBubble({
  message,
  marked = false,
  myId,
  first,
  last,
  group,
  readers,
  onShowReaders,
  pending,
  canCall = false,
  canCallAgain = false,
  once,
  mayVote = false,
  mayEndPoll = false,
  menu,
  onReact,
  onShowReactions,
  onJump,
  onWave,
  onUnsent,
  below,
}: {
  message: chat.Message;
  /** Someone was brought to it just now (a search hit, a pin): it stands out for a moment. */
  marked?: boolean;
  myId: string;
  first: boolean;
  last: boolean;
  group: boolean;
  /** How many others read the viewer's own message. */
  readers: number;
  /** A tap on how many: who they are. */
  onShowReaders?(): void;
  pending?: PendingState;
  /** The calls of this conversation may be joined. */
  canCall?: boolean;
  /** A call may be started in it (in a direct one, the other takes it). */
  canCallAgain?: boolean;
  /** Opens a photo or video that is seen once. */
  once?: OnceOpener;
  /** The viewer may vote in its poll, and end it. */
  mayVote?: boolean;
  mayEndPoll?: boolean;
  /** What can be done to it. */
  menu(): LineMenuContent;
  /** A tap on a reaction. Unset where the viewer may not react: it says who did. */
  onReact?(emoji: string): void;
  /** A long press on a reaction: who reacted. */
  onShowReactions?(): void;
  /** Brings another message of the talk on screen: what is answered, what was pinned. */
  onJump(messageId: string): void;
  /** Waves back at a first hello, where the viewer may write. */
  onWave?(): void;
  /** A tap on what stands under a message that failed or waits: what can be done with it. */
  /** Sends a message that is not on the server again, or gives it up. */
  onUnsent(what: "retry" | "discard"): void;
  /** Between the bubble and its reactions: the message's translation. */
  below?: ReactNode;
}) {
  const { t } = useTranslation("chat");
  const { colors } = useTheme();
  const who = useWho(message.conversationId);
  const reader = { myId, who };
  const sender = who(message.sender);
  const nameOf = useNameOf();
  if (message.kind === chat.MessageKind.CALL)
    return <CallCard message={message} myId={myId} canCall={canCall} canCallAgain={canCallAgain} />;
  if (message.kind === chat.MessageKind.POV_REQUEST)
    return <PovRequestCard message={message} myId={myId} />;
  if (!isBubble(message)) return <Notice message={message} reader={reader} onJump={onJump} />;

  const mine = personId(message.sender) === myId;
  const hasText = message.text.length > 0 && !message.deleted;
  // The cards of an answer of Tokuly Bot come with the whole of it.
  const plain = message.encrypted !== undefined || isBeingWritten(message);
  // A card a mini app shared is all of its message; the text is its words for whatever reads text only.
  const card = message.deleted ? undefined : message.miniAppCard;
  const alone = hasText && !plain ? miniAppAlone(message.text) : undefined;
  const ownAlone = hasText && !plain && !alone ? ownLinkAlone(message.text, SERVER_URL) : undefined;
  // A stamp stands on its own, without a bubble around it.
  const stamp =
    message.kind === chat.MessageKind.STAMP && !message.deleted ? message.stamp : undefined;
  // Pictures and videos alone stand without a bubble too, as a stamp does.
  const photosAlone =
    !hasText &&
    !stamp &&
    !message.replyTo &&
    !message.povReply &&
    !(mine && message.asGroup) &&
    message.attachments.length > 0 &&
    message.attachments.every(isVisual);
  // A poll is a card of its own, without the bubble's colour around it.
  const poll =
    message.kind === chat.MessageKind.POLL && !message.deleted ? message.poll : undefined;
  // So is a place, with the map around it.
  const place =
    message.kind === chat.MessageKind.LOCATION && !message.deleted ? message.location : undefined;
  const onBrand = mine && !stamp && !poll && !place;
  // A POV answer nobody saved is gone after its time: the bubble says so in its place.
  const povGone = Boolean(message.povReply?.expired) && !message.deleted;
  const opensOnce = message.kind === chat.MessageKind.VIEW_ONCE && !message.deleted;
  const hello = message.kind === chat.MessageKind.HELLO && !message.deleted;
  const emojiAlone =
    hasText &&
    message.kind === chat.MessageKind.TEXT &&
    message.bigEmojiCount > 0 &&
    !message.replyTo &&
    !message.forwarded &&
    !(mine && message.asGroup);
  // Nothing of it is here to be read: a dashed line stands where it was.
  const absent = message.deleted || povGone || message.kind === chat.MessageKind.ENCRYPTED;
  const bare = stamp || poll || place || photosAlone || hello || emojiAlone;
  // The list uses a row again for another message, and Android keeps a dashed line until told otherwise.
  const shape = absent
    ? "border-2 border-dashed border-line"
    : mine
      ? "bg-brand"
      : "border-2 border-solid border-line bg-surface";
  const tail = last ? (mine ? "rounded-br-md" : "rounded-bl-md") : "";
  const otherContent =
    !hasText &&
    !stamp &&
    !poll &&
    !place &&
    !povGone &&
    !opensOnce &&
    !hello &&
    message.attachments.length === 0;
  // An empty place under the bubble would still take the gap above it.
  const says =
    message.aiMessagesLeftOut ||
    message.botRemembered ||
    message.botForgot ||
    below !== undefined ||
    message.reactions.length > 0 ||
    pending?.status === "failed" ||
    pending?.status === "waiting";
  return (
    <MessageLine
      look="bubble"
      own={mine}
      lit={marked}
      testID={marked ? "message-marked" : undefined}
      className={`px-3 ${first ? "mt-2" : "mt-0.5"}`}
      face={
        mine ? undefined : first ? (
          <UserFace testID="message-sender-face" user={sender} size="sm" />
        ) : null
      }
      name={
        !mine &&
        group &&
        first && (
          <UserName
            testID="message-sender"
            user={sender}
            size="xs"
            className="font-bold text-ink-soft"
          />
        )
      }
      menu={pending ? undefined : menu}
      bubbleTestID={`message-${message.clientId || message.id}`}
      bubble={`gap-1.5 ${bare ? "" : `rounded-3xl px-3.5 py-2 ${shape} ${tail}`} ${
        pending && pending.status !== "failed" ? "opacity-60" : ""
      }`}
      beside={
        isAnswer(message) ? (
          <AnswerMeta message={message} mayStop={personId(message.replyTo?.sender) === myId} />
        ) : (
          <Meta
            message={message}
            pending={pending}
            own={mine}
            group={group}
            last={last}
            readers={readers}
            onShowReaders={onShowReaders}
          />
        )
      }
      foot={
        says && (
          <>
            {message.aiMessagesLeftOut && (
              <Text testID="bot-left-out" className="px-1 text-xs text-ink-soft">
                {t("bot.leftOut")}
              </Text>
            )}
            {(message.botRemembered || message.botForgot) && (
              <Text testID="bot-memory-line" className="px-1 text-xs text-ink-soft">
                {t(message.botRemembered ? "bot.memory.remembered" : "bot.memory.forgot")}
                {" · "}
                <Text
                  accessibilityRole="link"
                  className="font-bold text-brand"
                  onPress={() => router.push("/settings/chat-ai-memory")}
                >
                  {t("bot.memory.see")}
                </Text>
              </Text>
            )}
            {below}
            {message.reactions.length > 0 && (
              <View className="flex-row flex-wrap gap-1">
                {message.reactions.map((reaction) => (
                  <Pressable
                    key={reaction.emoji}
                    accessibilityRole="button"
                    accessibilityLabel={t("message.reactionCount", {
                      emoji: reaction.emoji,
                      count: reaction.count,
                    })}
                    accessibilityState={{ selected: reaction.reactedByMe }}
                    onPress={() => (onReact ? onReact(reaction.emoji) : onShowReactions?.())}
                    onLongPress={onShowReactions}
                    delayLongPress={300}
                    className={`flex-row items-center gap-1 rounded-full border px-2 py-0.5 ${
                      reaction.reactedByMe ? "border-brand bg-brand-soft" : "border-line bg-surface"
                    }`}
                  >
                    <Text className="text-sm">{reaction.emoji}</Text>
                    <Text className="text-xs font-black text-ink">{reaction.count}</Text>
                  </Pressable>
                ))}
              </View>
            )}
            {pending && pending.status !== "sending" && (
              <UnsentLine pending={pending} onUnsent={onUnsent} />
            )}
          </>
        )
      }
    >
      {(press) => (
        <>
          {message.forwarded && !message.deleted && (
            <View className="flex-row items-center gap-1">
              <CornerUpRight size={12} color={onBrand ? colors["on-brand"] : colors["ink-soft"]} />
              <Text
                testID="message-forwarded"
                className={`text-xs font-bold ${onBrand ? "text-on-brand" : "text-ink-soft"}`}
              >
                {t("message.forwarded")}
              </Text>
            </View>
          )}
          {mine && message.asGroup && !message.deleted && (
            <View className="flex-row items-center gap-1">
              <Megaphone size={12} color={onBrand ? colors["on-brand"] : colors["ink-soft"]} />
              <Text
                testID="message-as-group"
                className={`text-xs font-bold ${onBrand ? "text-on-brand" : "text-ink-soft"}`}
              >
                {t("anonymous.postedAsGroup")}
              </Text>
            </View>
          )}
          {message.replyTo && (
            <ReplyQuote
              reply={message.replyTo}
              reader={reader}
              onBrand={onBrand}
              secret={message.encrypted !== undefined}
              onJump={onJump}
              onLongPress={press}
            />
          )}
          {povGone ? (
            <Text testID="pov-reply-gone" className={ABSENT}>
              {t("pov.replyGone")}
            </Text>
          ) : (
            !message.deleted && (
              <Attachments
                attachments={message.attachments}
                mine={mine}
                caption={[nameOf({ user: sender }), message.text].filter(Boolean).join(" · ")}
                onLongPress={press}
                secretIn={message.encrypted && message}
                bare={photosAlone}
              />
            )
          )}
          {opensOnce && (
            <OnceCard
              message={message}
              myId={myId}
              group={group}
              opener={once}
              onLongPress={press}
            />
          )}
          {poll && (
            <MessagePoll
              message={message}
              poll={poll}
              question={hasText && <MessageText message={message} mine={false} asks />}
              mayVote={mayVote}
              mayEnd={mayEndPoll}
              onLongPress={press}
            />
          )}
          {place && <PlaceCard place={place} onLongPress={press} />}
          {hello && <Hello mine={mine} name={nameOf({ user: sender })} onWave={onWave} />}
          {stamp && <SentStamp stamp={stamp} size={STAMP_SIZE} onLongPress={press} />}
          {poll ? null : message.deleted ? (
            <Text className={ABSENT}>{t("message.deleted")}</Text>
          ) : message.kind === chat.MessageKind.ENCRYPTED ? (
            // A secret talk's message this phone cannot read (yet): the view put why in its text.
            <Text testID="secret-placeholder" className={ABSENT}>
              {message.text}
            </Text>
          ) : card ? (
            <PostedMiniAppCard
              card={card}
              place={{ kind: "conversation", id: message.conversationId }}
              mine={mine}
              onLongPress={press}
            />
          ) : hasText && plain ? (
            // No link cards in a secret talk: fetching one would tell the server what was said.
            <MessageText message={message} mine={mine} />
          ) : hasText && alone ? (
            // Nothing but a mini app's link (sent from the store): its card.
            <MiniAppCard
              link={alone}
              place={{ kind: "conversation", id: message.conversationId }}
              mine={mine}
              onLongPress={press}
            />
          ) : ownAlone ? (
            // Nothing but a link to one of this server's things (shared from the app): its card.
            <LinkCard url={ownAlone} actions onLongPress={press} />
          ) : hasText ? (
            <>
              <MessageText message={message} mine={mine} big={emojiAlone} />
              <TextMiniAppCard
                text={message.text}
                place={{ kind: "conversation", id: message.conversationId }}
                mine={mine}
                onLongPress={press}
                otherwise={
                  <TextLinkCard
                    text={message.text}
                    actions
                    onLongPress={press}
                    // The server looks up the link of a text; one said about a picture has no card, as on the web.
                    fallback={
                      message.kind === chat.MessageKind.TEXT && message.linkPreview ? (
                        <SiteCard
                          key={message.id}
                          preview={message.linkPreview}
                          onLongPress={press}
                        />
                      ) : null
                    }
                  />
                }
              />
            </>
          ) : message.kind === chat.MessageKind.STAMP && !stamp ? (
            <Text className={`text-sm italic ${mine ? "text-on-brand" : "text-ink-soft"}`}>
              {t("message.stampGone")}
            </Text>
          ) : otherContent ? (
            <Text className={`text-base ${mine ? "text-on-brand" : "text-ink"}`}>
              {contentText(message, reader)}
            </Text>
          ) : null}
          {message.povReply && !message.deleted && !povGone && (
            <PovReplyFooter message={message} myId={myId} onBrand={onBrand} />
          )}
        </>
      )}
    </MessageLine>
  );
}
