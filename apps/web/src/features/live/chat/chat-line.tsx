import { live } from "@tokuly/api";
import { tierByLevel } from "@tokuly/core/live";
import { Swords } from "lucide-react";
import { UserFace, UserName, useNameOf } from "#/components/identity";
import { type LineAction, MessageLine } from "#/components/message";
import { CoinIcon } from "#/components/ui/coins";
import { EmojiText } from "#/features/emoji";
import { SentStamp } from "#/features/stamps";
import { cn } from "#/lib/cn";
import { useTranslation } from "#/lib/use-translation";
import { ROLE_KEYS } from "../labels";
import { tierStyle } from "../model";
import { formatCount } from "../parts";

const { ChatMessageKind, ChatRole } = live;

/** The author's name with the badge of their standing on the channel (spelled out, not only coloured). */
function AuthorName({ message, className }: { message: live.ChatMessage; className?: string }) {
  const { t } = useTranslation("live");
  const roleKey = ROLE_KEYS[message.role];
  return (
    <span className={cn("inline-flex max-w-full items-center gap-1 align-baseline", className)}>
      <UserName
        author={message.author}
        link={false}
        className="text-[13px] font-black"
        textClassName={
          message.role === ChatRole.OWNER
            ? "text-live"
            : message.role === ChatRole.MODERATOR
              ? "text-brand-strong"
              : "text-ink-soft"
        }
      />
      {roleKey && (
        <span
          className={cn(
            "shrink-0 rounded px-1 text-[10px] leading-4 font-black",
            message.role === ChatRole.OWNER
              ? "bg-live text-white"
              : message.role === ChatRole.MODERATOR
                ? "bg-brand text-on-brand"
                : "bg-surface-3 text-ink-soft",
          )}
        >
          {t(`chatRole.${roleKey}`)}
        </span>
      )}
    </span>
  );
}

/** Text with the `@handle`s in it marked; the reader's own stands out. */
function MessageText({ text, selfHandle }: { text: string; selfHandle?: string }) {
  const parts = text.split(/(@[A-Za-z0-9_-]{3,24})/g);
  return (
    <>
      {parts.map((part, index) => {
        if (!part.startsWith("@") || index % 2 === 0) return <EmojiText key={index} text={part} />;
        const mine = selfHandle !== undefined && part.slice(1).toLowerCase() === selfHandle;
        return (
          <span
            key={index}
            className={cn(
              "font-black",
              mine ? "rounded bg-sun px-0.5 text-[#17122b]" : "text-brand-strong",
            )}
          >
            {part}
          </span>
        );
      })}
    </>
  );
}

/** A gift (super chat) as it is drawn in chat, above it and in previews: the tier's colours, the amount, the words. */
export function GiftBubble({
  message,
  tiers,
  compact,
  className,
}: {
  message: live.ChatMessage;
  tiers: live.GiftTier[];
  /** One line: the chip above the chat. */
  compact?: boolean;
  className?: string;
}) {
  const { t, i18n } = useTranslation("live");
  const gift = message.gift;
  const style = tierStyle(tierByLevel(tiers, gift?.tier ?? 0));
  const coins = formatCount(gift?.coins ?? 0n, i18n.language);
  if (compact) {
    return (
      <span
        className={cn(
          "inline-flex h-8 max-w-40 shrink-0 items-center gap-1.5 rounded-full border-2 border-ink pr-3 pl-1 text-xs font-black",
          className,
        )}
        style={style}
        data-testid="gift-highlight"
        data-tier={gift?.tier}
      >
        {/* Own layout, not UserRow or UserByline: a live chat line runs the name into the message. */}
        <UserFace author={message.author} link={false} size="xs" />
        <span className="truncate">{coins}</span>
      </span>
    );
  }
  return (
    <div
      className={cn("sticker-sm overflow-hidden rounded-2xl", className)}
      style={style}
      data-testid="gift-message"
      data-tier={gift?.tier}
    >
      <div className="flex items-center gap-2 px-3 py-2">
        <UserFace author={message.author} link={false} size="sm" />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-black opacity-90">
            <UserName author={message.author} link={false} />
          </div>
          <div
            className="flex items-center gap-1 text-base font-black"
            title={t("gift.coinsLabel", { count: Number(gift?.coins ?? 0n), coins })}
          >
            <CoinIcon className="size-4 text-[9px]" />
            {coins}
          </div>
        </div>
      </div>
      {message.text && (
        <p className="border-t-2 border-black/15 px-3 py-2 text-sm leading-relaxed font-bold break-words">
          <EmojiText text={message.text} />
        </p>
      )}
    </div>
  );
}

/** One line of the live chat: a message, a stamp, a gift or something the server announces. */
export function ChatLine({
  message,
  tiers,
  selfHandle,
  actions,
  onMenuOpenChange,
  onOpenStamp,
}: {
  message: live.ChatMessage;
  tiers: live.GiftTier[];
  /** The reader's handle in lower case, to mark lines that mention them. */
  selfHandle?: string;
  /** What can be done to it; left out where nothing can (a replay, an overlay). */
  actions?: readonly LineAction[];
  onMenuOpenChange?(open: boolean): void;
  onOpenStamp?(stampId: string): void;
}) {
  const nameOf = useNameOf();
  const { t, i18n } = useTranslation("live");

  if (message.kind === ChatMessageKind.NOTICE) {
    const notice = message.notice;
    if (notice?.kind !== live.ChatNoticeKind.RAID) return null;
    return (
      <div className="px-3 py-1.5" data-testid="chat-notice">
        <p className="flex items-center justify-center gap-2 rounded-2xl bg-brand-soft px-3 py-2 text-center text-sm font-black text-brand-strong">
          <Swords className="size-4 shrink-0" />
          {t("chat.raidNotice", {
            count: Number(notice.viewerCount),
            name: nameOf({ channel: notice.channel }),
            formatted: formatCount(notice.viewerCount, i18n.language),
          })}
        </p>
      </div>
    );
  }

  const gift = message.kind === ChatMessageKind.GIFT;
  return (
    <MessageLine
      look="stream"
      data-testid="chat-line"
      // A gift is a card of its own, with who gave it on it.
      className={gift ? "py-1.5" : undefined}
      face={!gift && <UserFace author={message.author} link={false} size="xs" className="mt-0.5" />}
      name={!gift && <AuthorName message={message} />}
      actions={actions}
      onMenuOpenChange={onMenuOpenChange}
      menuTitle={nameOf({ author: message.author })}
      menuDescription={message.text.slice(0, 80)}
    >
      {gift ? (
        <GiftBubble message={message} tiers={tiers} />
      ) : message.kind !== ChatMessageKind.STAMP ? (
        <span className="break-words">
          <MessageText text={message.text} selfHandle={selfHandle} />
        </span>
      ) : message.stamp ? (
        <SentStamp
          stamp={message.stamp}
          size={72}
          onOpen={(stampId) => onOpenStamp?.(stampId)}
          className="mt-0.5"
        />
      ) : (
        <span className="text-sm text-ink-faint">{t("chat.stampGone")}</span>
      )}
    </MessageLine>
  );
}
