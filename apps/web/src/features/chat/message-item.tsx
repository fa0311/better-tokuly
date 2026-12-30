import { useQueryClient } from "@tanstack/react-query";
import { chat, toMillis } from "@tokuly/api";
import type { PendingState, Row } from "@tokuly/core/chat";
import {
  besideOf,
  isAnonymous,
  isAnswer,
  isBeingWritten,
  isGroup,
  type MessageAbilities,
  personId,
  readersOf,
} from "@tokuly/core/chat";
import { Pin, RotateCw, SmilePlus, Square } from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { copyLine, type LineAction, MessageLine } from "#/components/message";
import { Spinner } from "#/components/ui/spinner";
import { StampImage } from "#/features/stamps";
import { cn } from "#/lib/cn";
import { explain } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useAbilities } from "./abilities";
import { useFeature } from "./api";
import { TranslationBlock, useIsTranslated, useToggleTranslation } from "./assist";
import { BotMemoryLine } from "./bot";
import { useConversationContext } from "./conversation-context";
import { errorMessage } from "./errors";
import { useLive } from "./live";
import { isVisual } from "./media-parts";
import {
  ForwardedLabel,
  LocationCard,
  MediaContent,
  MessageText,
  PostedAsGroupLabel,
  ReplyQuote,
  TextMessage,
} from "./message-content";
import { MessageWords } from "./message-words";
import { useMessageActions } from "./messages";
import { CallCard, SystemLine } from "./notice-rows";
import { discard, retry, send, useOutgoing } from "./outbox";
import { MessagePoll } from "./poll";
import { PovReplyFooter, PovRequestCard } from "./pov";
import { useChatTimes } from "./text";
import { OnceCard } from "./view-once";

type MessageRowData = Extract<Row, { type: "message" }>;

/** One message of the conversation: a centred notice, or a bubble with everything around it. */
export function MessageItem({
  row,
  highlighted,
  onOpenLocation,
}: {
  row: MessageRowData;
  highlighted: boolean;
  onOpenLocation(location: chat.LocationShare): void;
}) {
  const { message } = row;
  if (message.kind === chat.MessageKind.SYSTEM)
    return <Notice id={message.id}>{<SystemLine message={message} />}</Notice>;
  if (message.kind === chat.MessageKind.CALL)
    return <Notice id={message.id}>{<CallCard message={message} />}</Notice>;
  if (message.kind === chat.MessageKind.POV_REQUEST)
    return <Notice id={message.id}>{<PovRequestCard message={message} />}</Notice>;
  return <BubbleRow row={row} highlighted={highlighted} onOpenLocation={onOpenLocation} />;
}

function Notice({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div className="px-3 py-2" data-message-id={id}>
      {children}
    </div>
  );
}

function useReaders(conversation: chat.Conversation, message: chat.Message, myId: string): number {
  return useLive((state) => readersOf(conversation, message, state.cursors[conversation.id], myId));
}

/** What this talk lets the viewer do to the message. */
function useMessageActionsOf(
  message: chat.Message,
  can: MessageAbilities,
  pending: PendingState | undefined,
): LineAction[] {
  const { t } = useTranslation("chat");
  const context = useConversationContext();
  const actions = useMessageActions();
  const translated = useIsTranslated(message.id);
  const toggleTranslation = useToggleTranslation();
  const { has: assists } = useFeature("assistEnabled");
  if (pending) return [];
  const own = personId(message.sender) === context.me.id;
  const pin = (pinned: boolean) => () =>
    void actions.pin(message, pinned).catch((error) => toast.error(errorMessage(error)));
  const notYet = assists === "unknown" && !translated ? t("toast.featureUnknown") : undefined;
  const offered: (LineAction | false)[] = [
    can.reply && { key: "reply", onSelect: () => context.reply(message) },
    ...(can.copy ? copyLine(message.text) : []),
    can.edit && { key: "edit", onSelect: () => context.edit(message) },
    can.forward && { key: "forward", onSelect: () => context.forward(message) },
    can.pin && {
      key: message.pinned ? "unpin" : "pin",
      onSelect: pin(!message.pinned),
    },
    can.translate &&
      Boolean(assists) && {
        key: translated ? "hideTranslation" : "translate",
        refused: notYet,
        onSelect: () => (notYet ? void explain(notYet) : toggleTranslation(message)),
      },
    own &&
      isGroup(context.conversation) &&
      !isAnonymous(context.conversation) &&
      !message.deleted && { key: "readBy", onSelect: () => context.showReceipts(message) },
    // Who reacted in a secret talk is only on the devices; the server's list is empty.
    message.reactions.length > 0 &&
      !message.encrypted && { key: "reactions", onSelect: () => context.showReactions(message) },
    !own &&
      !message.deleted &&
      Boolean(message.sender) &&
      message.kind !== chat.MessageKind.ENCRYPTED && {
        key: "report",
        onSelect: () => context.report(message),
      },
    can.delete && {
      key: "delete",
      label: t("message.delete"),
      onSelect: () => context.remove(message),
    },
  ];
  return offered.filter((action) => action !== false);
}

function BubbleRow({
  row,
  highlighted,
  onOpenLocation,
}: {
  row: MessageRowData;
  highlighted: boolean;
  onOpenLocation(location: chat.LocationShare): void;
}) {
  const nameOf = useNameOf();
  const { message, pending } = row;
  const { t } = useTranslation("chat");
  const context = useConversationContext();
  const { conversation, me, who } = context;
  const sender = who(message.sender);
  const reactions = useMessageActions();
  const own = personId(message.sender) === me.id;
  const tone = own ? "own" : "other";
  const group = isGroup(conversation);
  const can = useAbilities(message);
  const actions = useMessageActionsOf(message, can, pending);
  const readers = useReaders(conversation, message, me.id);
  const canReact = !pending && can.react;

  const react = (emoji: string) => {
    reactions.react(message, emoji).catch((error) => toast.error(errorMessage(error)));
  };
  const quick = canReact
    ? {
        label: t("message.react"),
        items: [
          ...context.quickReactions.map((emoji) => ({
            key: emoji,
            label: t("message.reactWith", { emoji }),
            content: emoji as ReactNode,
            onSelect: () => react(emoji),
          })),
          {
            key: "more",
            label: t("message.moreReactions"),
            content: <SmilePlus />,
            onSelect: () => context.pickReaction(message),
          },
        ],
      }
    : undefined;

  return (
    <MessageLine
      look="bubble"
      own={own}
      lit={highlighted}
      className={cn("px-3", row.first ? "pt-2.5" : "pt-0.5")}
      data-message-id={message.id}
      data-testid="message"
      data-own={own || undefined}
      data-pending={pending?.status}
      face={own ? undefined : row.first && sender ? <UserFace user={sender} size="sm" /> : null}
      name={group && !own && row.first && <UserName user={sender} />}
      actions={actions}
      quick={quick}
      menuId={message.id}
      menuTitle={own ? t("people.you") : nameOf({ user: sender })}
      menuDescription={<MessageWords message={message} />}
      beside={
        <Meta
          message={message}
          pending={pending}
          own={own}
          group={group}
          readers={readers}
          show={row.last}
        />
      }
      foot={
        message.reactions.length > 0 && (
          <Reactions message={message} canReact={canReact} onReact={react} />
        )
      }
      under={
        <>
          {message.aiMessagesLeftOut && (
            <p className="mt-1 px-1 text-xs text-ink-soft" data-testid="bot-left-out">
              {t("bot.leftOut")}
            </p>
          )}
          <BotMemoryLine message={message} />
          {!isBeingWritten(message) && <TranslationBlock message={message} tone={tone} />}
          {(pending?.status === "failed" || pending?.status === "waiting") && (
            <UnsentLine message={message} pending={pending} />
          )}
        </>
      }
    >
      <div aria-busy={isBeingWritten(message) || undefined}>
        <Bubble message={message} tone={tone} last={row.last} onOpenLocation={onOpenLocation} />
      </div>
    </MessageLine>
  );
}

/** The content of a message in the shape its kind calls for. */
function Bubble({
  message,
  tone,
  last,
  onOpenLocation,
}: {
  message: chat.Message;
  tone: "own" | "other";
  last: boolean;
  onOpenLocation(location: chat.LocationShare): void;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation("chat");
  const context = useConversationContext();
  const queryClient = useQueryClient();
  const own = tone === "own";
  const shape = cn(
    "rounded-[1.25rem] px-3.5 py-2 text-[15px] leading-relaxed",
    own ? "bg-brand text-on-brand" : "border-2 border-line bg-surface text-ink",
    last && (own ? "rounded-br-md" : "rounded-bl-md"),
  );
  const quote = message.replyTo && <ReplyQuote reply={message.replyTo} tone={tone} />;
  const label = message.forwarded ? (
    <ForwardedLabel tone={tone} />
  ) : (
    own && message.asGroup && <PostedAsGroupLabel />
  );

  if (message.deleted)
    return (
      <p className="rounded-[1.25rem] border-2 border-dashed border-line px-3.5 py-2 text-sm text-ink-faint italic">
        {t("message.deleted")}
      </p>
    );

  // A secret talk's message this device cannot read (yet): the view put why in its text.
  if (message.kind === chat.MessageKind.ENCRYPTED)
    return (
      <p
        className="rounded-[1.25rem] border-2 border-dashed border-line px-3.5 py-2 text-sm text-ink-faint italic"
        data-testid="secret-placeholder"
      >
        {message.text}
      </p>
    );

  switch (message.kind) {
    case chat.MessageKind.STAMP:
      return (
        <div className={cn("flex flex-col", own ? "items-end" : "items-start")}>
          {(quote || label) && (
            <div className={cn(shape, "mb-1")}>
              {label}
              {quote}
            </div>
          )}
          {message.stamp ? (
            <button
              type="button"
              onClick={() => context.openStamp(message.stamp!.id)}
              aria-label={t("message.stamp", { name: message.stamp.name })}
              className="block transition-transform active:scale-95"
              data-testid="stamp-message"
            >
              <StampImage stamp={message.stamp} size={136} />
            </button>
          ) : (
            <p className={cn(shape, "text-sm italic opacity-80")}>{t("message.stampGone")}</p>
          )}
        </div>
      );

    case chat.MessageKind.HELLO:
      return (
        <div
          className={cn("flex flex-col gap-1", own ? "items-end" : "items-start")}
          data-testid="hello-message"
        >
          <span className="inline-block origin-[70%_70%] animate-wiggle text-6xl">👋</span>
          <p className="text-sm font-bold text-ink-soft">
            {own
              ? t("hello.sent")
              : t("hello.received", { name: nameOf({ user: context.who(message.sender) }) })}
          </p>
          {!own && context.writable && context.accepted && (
            <button
              type="button"
              onClick={() => send(queryClient, context.conversation.id, { text: "👋" })}
              className="pressable sticker-sm rounded-full bg-lime px-3 py-1 text-sm font-black text-[#17122b]"
            >
              {t("hello.back")}
            </button>
          )}
        </div>
      );

    case chat.MessageKind.LOCATION:
      return message.location ? (
        <div>
          {(quote || label) && (
            <div className={cn(shape, "mb-1")}>
              {label}
              {quote}
            </div>
          )}
          <LocationCard
            location={message.location}
            onOpen={() => onOpenLocation(message.location!)}
          />
        </div>
      ) : null;

    case chat.MessageKind.POLL:
      return message.poll ? (
        <div className={cn("flex flex-col", own ? "items-end" : "items-start")}>
          {(quote || label) && (
            <div className={cn(shape, "mb-1")}>
              {label}
              {quote}
            </div>
          )}
          <MessagePoll message={message} poll={message.poll} />
        </div>
      ) : null;

    case chat.MessageKind.VIEW_ONCE:
      return (
        <div className={shape}>
          {quote}
          <OnceCard message={message} own={own} />
        </div>
      );

    case chat.MessageKind.MEDIA: {
      if (message.povReply?.expired)
        return (
          <p className="rounded-[1.25rem] border-2 border-dashed border-line px-3.5 py-2 text-sm text-ink-faint italic">
            {t("pov.replyGone")}
          </p>
        );
      const framed = Boolean(
        message.text ||
          quote ||
          label ||
          message.povReply ||
          message.attachments.some((attachment) => !isVisual(attachment)),
      );
      const content = (
        <>
          {label}
          {quote}
          <div className={cn("flex flex-col gap-1.5", own ? "items-end" : "items-start")}>
            <MediaContent message={message} tone={tone} />
          </div>
          {message.text && (
            <div className="mt-1.5">
              <MessageText message={message} tone={tone} />
            </div>
          )}
          {message.povReply && <PovReplyFooter message={message} tone={tone} />}
        </>
      );
      // Pictures alone stand without a bubble; anything said about them puts the lot in one.
      return framed ? <div className={cn(shape, "px-2 pt-2")}>{content}</div> : content;
    }

    default: {
      const big = message.bigEmojiCount > 0 && !message.replyTo && !label;
      if (big)
        return (
          <p className={cn("leading-none", message.bigEmojiCount === 1 ? "text-6xl" : "text-5xl")}>
            {message.text}
          </p>
        );
      return (
        <div className={shape}>
          {label}
          {quote}
          {/* No link cards in a secret talk: fetching one would tell the server what was said. */}
          {/* Nor under an answer that is still being written: they come with the whole of it. */}
          {message.encrypted || isBeingWritten(message) ? (
            <MessageText message={message} tone={tone} />
          ) : (
            <TextMessage message={message} tone={tone} />
          )}
        </div>
      );
    }
  }
}

/** Beside the bubble: sending state, "read", "edited" and the time. */
function Meta({
  message,
  pending,
  own,
  group,
  readers,
  show,
}: {
  message: chat.Message;
  pending: PendingState | undefined;
  own: boolean;
  group: boolean;
  readers: number;
  show: boolean;
}) {
  const { t } = useTranslation("chat");
  const { clock } = useChatTimes();
  const { showReceipts } = useConversationContext();
  const read = group ? t("message.readCount", { count: Math.max(readers, 1) }) : t("message.read");
  if (pending) {
    return (
      <span className="relative shrink-0 pb-0.5 text-[10px] leading-tight font-bold text-ink-faint">
        {/* The room of what it will have: the bubble keeps its width, and its lines, once sent. */}
        <span className="invisible flex flex-col items-end" aria-hidden>
          <span>{read}</span>
          <span>{clock(toMillis(message.createdAt))}</span>
        </span>
        <span className="absolute inset-x-0 bottom-0.5 grid place-items-center">
          {/* What failed or waits says so under the bubble, with what can be done. */}
          {pending.status !== "sending" ? null : pending.progress !== undefined &&
            pending.progress < 1 ? (
            <span className="tabular-nums" role="status">
              {Math.round(pending.progress * 100)}%
            </span>
          ) : (
            <Spinner className="size-3.5" />
          )}
        </span>
      </span>
    );
  }
  if (isAnswer(message)) return <AnswerMeta message={message} />;
  const beside = besideOf(message, { own, last: show, readers });
  if (!Object.values(beside).some(Boolean)) return null;
  return (
    <span
      className={cn(
        "flex shrink-0 flex-col pb-0.5 text-[10px] leading-tight font-bold text-ink-faint",
        own ? "items-end" : "items-start",
      )}
    >
      {beside.pinned && <Pin className="size-3" aria-label={t("message.pinned")} />}
      {beside.read === "room" && (
        <span className="invisible" aria-hidden>
          {read}
        </span>
      )}
      {beside.read === "said" &&
        (group ? (
          <button
            type="button"
            onClick={() => showReceipts(message)}
            className="text-brand hover:underline"
            data-testid="read-mark"
          >
            {read}
          </button>
        ) : (
          <span className="text-brand" data-testid="read-mark">
            {read}
          </span>
        ))}
      {beside.edited && <span>{t("message.edited")}</span>}
      {beside.time && (
        <time dateTime={new Date(toMillis(message.createdAt)).toISOString()}>
          {clock(toMillis(message.createdAt))}
        </time>
      )}
    </span>
  );
}

/**
 * Beside an answer of Tokuly Bot: whoever asked stops it here while it is written, and then its
 * time stands here, with a word when it is not whole. As wide in every state as the widest, so
 * that the words of the bubble do not break anew.
 */
function AnswerMeta({ message }: { message: chat.Message }) {
  const { t } = useTranslation("chat");
  const { clock } = useChatTimes();
  const { me } = useConversationContext();
  const cutShort =
    message.answerState === chat.AnswerState.STOPPED
      ? t("bot.stopped")
      : message.answerState === chat.AnswerState.INTERRUPTED
        ? t("bot.interrupted")
        : undefined;
  return (
    <span
      className="flex w-11 shrink-0 flex-col items-start pb-0.5 text-[10px] leading-tight font-bold whitespace-nowrap text-ink-faint"
      data-testid="answer-meta"
    >
      {message.pinned && <Pin className="size-3" aria-label={t("message.pinned")} />}
      {!isBeingWritten(message) ? (
        <>
          {cutShort && <span data-testid="answer-cut-short">{cutShort}</span>}
          <time dateTime={new Date(toMillis(message.createdAt)).toISOString()}>
            {clock(toMillis(message.createdAt))}
          </time>
        </>
      ) : personId(message.replyTo?.sender) === me.id ? (
        <StopAnswer message={message} />
      ) : (
        <span className="flex items-center gap-0.5 py-1">
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              aria-hidden
              className="size-1 animate-pulse rounded-full bg-ink-faint"
              style={{ animationDelay: `${dot * 200}ms` }}
            />
          ))}
          <span className="sr-only">{t("bot.writing")}</span>
        </span>
      )}
    </span>
  );
}

function StopAnswer({ message }: { message: chat.Message }) {
  const { t } = useTranslation("chat");
  const actions = useMessageActions();
  const [stopping, setStopping] = useState(false);
  const stop = () => {
    if (stopping) return;
    setStopping(true);
    actions.stopAnswer(message).catch((error) => {
      setStopping(false);
      toast.error(errorMessage(error));
    });
  };
  return (
    <button
      type="button"
      aria-label={t("bot.stop")}
      title={t("bot.stop")}
      aria-disabled={stopping}
      onClick={stop}
      // Pressed on more than is seen of it: 44 px.
      className="relative grid size-7 place-items-center rounded-full border-2 border-line bg-surface text-ink-soft after:absolute after:-inset-2 hover:bg-surface-2 aria-disabled:opacity-50"
      data-testid="stop-answer"
    >
      <Square className="size-2.5 fill-current" />
    </button>
  );
}

function Reactions({
  message,
  canReact,
  onReact,
}: {
  message: chat.Message;
  canReact: boolean;
  onReact(emoji: string): void;
}) {
  const { t } = useTranslation("chat");
  const { showReactions } = useConversationContext();
  return (
    <div className="mt-1 flex max-w-full flex-wrap gap-1" data-testid="reactions">
      {message.reactions.map((reaction) => (
        <button
          key={reaction.emoji}
          type="button"
          aria-pressed={reaction.reactedByMe}
          aria-label={t("message.reactionCount", { emoji: reaction.emoji, count: reaction.count })}
          onClick={() => (canReact ? onReact(reaction.emoji) : showReactions(message))}
          onContextMenu={(event) => {
            event.preventDefault();
            event.stopPropagation();
            showReactions(message);
          }}
          className={cn(
            "flex h-7 animate-pop-in items-center gap-1 rounded-full border-2 px-2 text-sm font-bold tabular-nums transition-transform active:scale-90",
            reaction.reactedByMe
              ? "border-brand bg-brand-soft text-brand-strong"
              : "border-line bg-surface text-ink-soft",
          )}
        >
          <span className="text-base leading-none">{reaction.emoji}</span>
          {reaction.count}
        </button>
      ))}
    </div>
  );
}

/** A message that is not on the server: it failed, or got no answer and goes out again by itself. */
function UnsentLine({ message, pending }: { message: chat.Message; pending: PendingState }) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const outgoing = useOutgoing(message.conversationId).find(
    (item) => item.clientId === message.clientId,
  );
  if (!outgoing) return null;
  const waiting = pending.status === "waiting";
  return (
    <div
      className="flex flex-wrap items-center justify-end gap-x-3 text-xs font-bold"
      role={waiting ? "status" : "alert"}
      data-testid={waiting ? "message-waiting" : "message-failed"}
    >
      <span className={waiting ? "text-ink-soft" : "text-danger"}>
        {waiting
          ? t("message.waitingOnPage")
          : pending.error
            ? t("message.failedBecause", { reason: pending.error })
            : t("message.failed")}
      </span>
      <button
        type="button"
        onClick={() => retry(queryClient, outgoing)}
        className="flex min-h-11 items-center gap-1 text-brand"
      >
        <RotateCw className="size-3.5" />
        {t("message.retry")}
      </button>
      <button
        type="button"
        onClick={() => discard(outgoing)}
        className="min-h-11 min-w-11 text-ink-soft"
      >
        {t("message.discard")}
      </button>
    </div>
  );
}
