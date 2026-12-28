import { useQueryClient } from "@tanstack/react-query";
import { chat, toMillis } from "@tokuly/api";
import type { PendingState, Row } from "@tokuly/core/chat";
import {
  hasRead,
  isAnonymous,
  isAnswer,
  isBeingWritten,
  isGroup,
  type MessageAbilities,
  personId,
} from "@tokuly/core/chat";
import {
  CircleAlert,
  Copy,
  CornerUpLeft,
  CornerUpRight,
  Eye,
  Flag,
  Languages,
  MoreHorizontal,
  Pencil,
  Pin,
  PinOff,
  RotateCw,
  SmilePlus,
  Square,
  Trash2,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { ContextActions, Menu, type MenuAction } from "#/components/ui/menu";
import { Spinner } from "#/components/ui/spinner";
import { StampImage } from "#/features/stamps";
import { copyAndSay } from "#/lib/clipboard";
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
import { MessageLine } from "./message-line";
import { useMessageActions } from "./messages";
import { CallCard, SystemLine } from "./notice-rows";
import { discard, retry, send, useOutgoing } from "./outbox";
import { useHover } from "./parts";
import { MessagePoll } from "./poll";
import { PovReplyFooter, PovRequestCard } from "./pov";
import { clock } from "./text";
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

/** How many other members have read this message; an anonymous group says only the count. */
function useReaders(conversation: chat.Conversation, message: chat.Message, myId: string): number {
  return useLive((state) => {
    if (isAnonymous(conversation)) return message.readCount;
    const cursors = state.cursors[conversation.id];
    let readers = 0;
    for (const userId in cursors)
      if (userId !== myId && hasRead(cursors[userId], message)) readers++;
    return readers;
  });
}

/** The actions on a message, as menu entries (the same in the hover bar's menu and the long-press menu). */
function useMessageMenu(
  message: chat.Message,
  can: MessageAbilities,
  pending: PendingState | undefined,
): MenuAction[] {
  const { t } = useTranslation("chat");
  const context = useConversationContext();
  const actions = useMessageActions();
  const translated = useIsTranslated(message.id);
  const toggleTranslation = useToggleTranslation();
  const { has: assists } = useFeature("assistEnabled");
  if (pending) return [];
  const own = personId(message.sender) === context.me.id;
  const entries: MenuAction[] = [];
  const guarded = (work: () => Promise<void>) => () =>
    void work().catch((error) => toast.error(errorMessage(error)));

  if (can.reply)
    entries.push({
      label: t("message.reply"),
      icon: <CornerUpLeft />,
      onSelect: () => context.reply(message),
    });
  if (can.copy)
    entries.push({
      label: t("message.copy"),
      icon: <Copy />,
      onSelect: guarded(async () => {
        await copyAndSay(message.text);
      }),
    });
  if (can.edit)
    entries.push({
      label: t("message.edit"),
      icon: <Pencil />,
      onSelect: () => context.edit(message),
    });
  if (can.forward)
    entries.push({
      label: t("message.forward"),
      icon: <CornerUpRight />,
      onSelect: () => context.forward(message),
    });
  if (can.pin)
    entries.push(
      message.pinned
        ? {
            label: t("message.unpin"),
            icon: <PinOff />,
            onSelect: guarded(() => actions.pin(message, false)),
          }
        : {
            label: t("message.pin"),
            icon: <Pin />,
            onSelect: guarded(() => actions.pin(message, true)),
          },
    );
  if (can.translate && assists) {
    const notYet = assists === "unknown" && !translated ? t("toast.featureUnknown") : undefined;
    entries.push({
      label: translated ? t("assist.hideTranslation") : t("assist.translate"),
      icon: <Languages />,
      refused: notYet,
      onSelect: () => (notYet ? void explain(notYet) : toggleTranslation(message)),
    });
  }
  if (
    own &&
    isGroup(context.conversation) &&
    !isAnonymous(context.conversation) &&
    !message.deleted
  )
    entries.push({
      label: t("message.readBy"),
      icon: <Eye />,
      onSelect: () => context.showReceipts(message),
    });
  // Who reacted in a secret talk is only on the devices; the server's list is empty.
  if (message.reactions.length > 0 && !message.encrypted)
    entries.push({
      label: t("message.reactions"),
      icon: <SmilePlus />,
      onSelect: () => context.showReactions(message),
    });
  if (!own && !message.deleted && message.sender && message.kind !== chat.MessageKind.ENCRYPTED)
    entries.push({
      label: t("message.report"),
      icon: <Flag />,
      onSelect: () => context.report(message),
    });
  if (can.delete)
    entries.push({
      label: t("message.delete"),
      icon: <Trash2 />,
      danger: true,
      onSelect: () => context.remove(message),
    });
  return entries;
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
  const actions = useMessageActions();
  const hover = useHover();
  const own = personId(message.sender) === me.id;
  const tone = own ? "own" : "other";
  const group = isGroup(conversation);
  const can = useAbilities(message);
  const menu = useMessageMenu(message, can, pending);
  const readers = useReaders(conversation, message, me.id);
  const canReact = !pending && can.react;

  const react = (emoji: string) => {
    actions.react(message, emoji).catch((error) => toast.error(errorMessage(error)));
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

  const about = {
    title: own ? t("people.you") : nameOf({ user: sender }),
    description: <MessageLine message={message} />,
  };

  return (
    <div
      className={cn(
        "flex gap-2 px-3 transition-colors duration-700",
        own && "flex-row-reverse",
        row.first ? "pt-2.5" : "pt-0.5",
        highlighted && "bg-brand-soft",
      )}
      data-message-id={message.id}
      data-testid="message"
      data-own={own || undefined}
      data-pending={pending?.status}
    >
      {!own && (
        <div className="w-8 shrink-0">
          {/* Own layout, not UserRow or UserByline: a chat bubble keeps a column for the face and names the sender only on a group's first message. */}
          {row.first && sender && <UserFace user={sender} size="sm" />}
        </div>
      )}
      <div
        className={cn(
          "flex min-w-0 max-w-[80%] flex-col md:max-w-[70%]",
          own ? "items-end" : "items-start",
        )}
      >
        {group && !own && row.first && (
          <span className="flex max-w-full items-center gap-1 px-1 pb-0.5 text-xs font-bold text-ink-soft">
            <UserName user={sender} />
          </span>
        )}
        <div
          className={cn(
            "group/bubble relative flex max-w-full items-end gap-1.5",
            own && "flex-row-reverse",
          )}
        >
          <ContextActions {...about} actions={menu} quick={quick}>
            <div className="min-w-0 max-w-full" aria-busy={isBeingWritten(message) || undefined}>
              <Bubble
                message={message}
                tone={tone}
                last={row.last}
                onOpenLocation={onOpenLocation}
              />
            </div>
          </ContextActions>
          <Meta
            message={message}
            pending={pending}
            own={own}
            group={group}
            readers={readers}
            show={row.last}
          />
          {hover && (quick || menu.length > 0) && (
            <div
              className={cn(
                // Just above the bubble (touching it, so the pointer can travel there), never over its text.
                // Hidden but laid out, and kept while its menu is open: the menu is placed at its button,
                // which a `display: none` would put at the corner of the screen once the pointer is in the menu.
                "sticker-sm invisible absolute bottom-[calc(100%-0.25rem)] z-10 flex items-center rounded-full bg-surface p-0.5 group-focus-within/bubble:visible group-hover/bubble:visible has-[[data-popup-open]]:visible",
                own ? "right-2" : "left-2",
              )}
            >
              {canReact &&
                context.quickReactions.slice(0, 3).map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    aria-label={t("message.reactWith", { emoji })}
                    onClick={() => react(emoji)}
                    className="grid size-8 place-items-center rounded-full text-lg transition-transform hover:scale-125"
                  >
                    {emoji}
                  </button>
                ))}
              {canReact && (
                <button
                  type="button"
                  aria-label={t("message.moreReactions")}
                  onClick={() => context.pickReaction(message)}
                  className="grid size-8 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
                >
                  <SmilePlus className="size-[18px]" />
                </button>
              )}
              {!pending && can.reply && (
                <button
                  type="button"
                  aria-label={t("message.reply")}
                  onClick={() => context.reply(message)}
                  className="grid size-8 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
                >
                  <CornerUpLeft className="size-[18px]" />
                </button>
              )}
              {menu.length > 0 && (
                <Menu
                  {...about}
                  align={own ? "end" : "start"}
                  actions={menu}
                  trigger={
                    <button
                      type="button"
                      aria-label={t("message.more")}
                      className="grid size-8 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
                    >
                      <MoreHorizontal className="size-[18px]" />
                    </button>
                  }
                />
              )}
            </div>
          )}
        </div>
        {message.reactions.length > 0 && (
          <Reactions message={message} canReact={canReact} onReact={react} />
        )}
        {message.aiMessagesLeftOut && (
          <p className="mt-1 px-1 text-xs text-ink-soft" data-testid="bot-left-out">
            {t("bot.leftOut")}
          </p>
        )}
        <BotMemoryLine message={message} />
        {!isBeingWritten(message) && <TranslationBlock message={message} tone={tone} />}
        {pending?.status === "failed" && <FailedLine message={message} error={pending.error} />}
      </div>
    </div>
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
          {!own && context.writable && (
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
  const { showReceipts } = useConversationContext();
  if (pending) {
    return (
      <span className="relative shrink-0 pb-0.5 text-[10px] leading-tight font-bold text-ink-faint">
        {/* The room of the time it will have: the bubble keeps its width, and its lines, once sent. */}
        <span className="invisible" aria-hidden>
          {clock(toMillis(message.createdAt))}
        </span>
        <span className="absolute inset-x-0 bottom-0.5 grid place-items-center">
          {pending.status === "failed" ? (
            <CircleAlert className="size-4 text-danger" aria-label={t("message.failed")} />
          ) : pending.progress !== undefined && pending.progress < 1 ? (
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
  const read = own && readers > 0 && !message.deleted;
  if (!show && !read && !message.editedAt && !message.pinned) return null;
  return (
    <span
      className={cn(
        "flex shrink-0 flex-col pb-0.5 text-[10px] leading-tight font-bold text-ink-faint",
        own ? "items-end" : "items-start",
      )}
    >
      {message.pinned && <Pin className="size-3" aria-label={t("message.pinned")} />}
      {read &&
        (group ? (
          <button
            type="button"
            onClick={() => showReceipts(message)}
            className="text-brand hover:underline"
            data-testid="read-mark"
          >
            {t("message.readCount", { count: readers })}
          </button>
        ) : (
          <span className="text-brand" data-testid="read-mark">
            {t("message.read")}
          </span>
        ))}
      {message.editedAt && !message.deleted && <span>{t("message.edited")}</span>}
      {show && (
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

/** Under a message the server did not take: why, and "try again" / "discard". */
function FailedLine({ message, error }: { message: chat.Message; error?: string }) {
  const { t } = useTranslation("chat");
  const queryClient = useQueryClient();
  const outgoing = useOutgoing(message.conversationId).find(
    (item) => item.clientId === message.clientId,
  );
  if (!outgoing) return null;
  return (
    <div
      className="mt-1 flex flex-wrap items-center justify-end gap-x-3 gap-y-1 text-xs font-bold"
      role="alert"
    >
      <span className="text-danger">{error || t("message.failed")}</span>
      <button
        type="button"
        onClick={() => retry(queryClient, outgoing)}
        className="flex items-center gap-1 text-brand"
      >
        <RotateCw className="size-3.5" />
        {t("message.retry")}
      </button>
      <button type="button" onClick={() => discard(outgoing)} className="text-ink-soft">
        {t("message.discard")}
      </button>
    </div>
  );
}
