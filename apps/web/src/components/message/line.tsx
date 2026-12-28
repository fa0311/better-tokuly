import { inMenuOrder, isGrave, type LineActionKey } from "@tokuly/core/message";
import {
  Ban,
  Copy,
  CornerUpLeft,
  CornerUpRight,
  Eye,
  EyeOff,
  Flag,
  History,
  Languages,
  Lock,
  type LucideIcon,
  Megaphone,
  MoreHorizontal,
  Pencil,
  Pin,
  PinOff,
  Share2,
  SmilePlus,
  Timer,
  Trash2,
  Unlock,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useState } from "react";
import { ContextActions, Menu, type MenuAction } from "#/components/ui/menu";
import { copyAndSay } from "#/lib/clipboard";
import { cn } from "#/lib/cn";
import { compactAge } from "#/lib/format";
import { useMediaQuery } from "#/lib/media-query";
import { useTranslation } from "#/lib/use-translation";

/** Something a room lets one do to a message. The line knows its word, its icon and its place. */
export interface LineAction {
  key: LineActionKey;
  onSelect(): void;
  /** Where a room has a word of its own for it (a talk takes a message back: 「送信取消」). */
  label?: string;
  icon?: ReactNode;
  disabled?: boolean;
  /** Why it is refused right now: it is dimmed and can still be pressed, to be told. */
  refused?: string;
}

/** The reactions one tap away, over the menu and beside the pointer. The last one opens all of them. */
export interface QuickReactions {
  label: string;
  items: { key: string; label: string; content: ReactNode; onSelect(): void }[];
}

const ICONS: Record<LineActionKey, LucideIcon> = {
  reply: CornerUpLeft,
  copy: Copy,
  translate: Languages,
  hideTranslation: Languages,
  edit: Pencil,
  history: History,
  forward: CornerUpRight,
  pin: Pin,
  unpin: PinOff,
  lock: Lock,
  unlock: Unlock,
  announce: Megaphone,
  unannounce: Megaphone,
  readBy: Eye,
  reactions: SmilePlus,
  share: Share2,
  reveal: Eye,
  hide: EyeOff,
  report: Flag,
  block: Ban,
  restrict: Timer,
  delete: Trash2,
};

/** Copying what a message says; nothing where it says nothing. */
export const copyLine = (text: string): LineAction[] =>
  text.trim() ? [{ key: "copy", onSelect: () => void copyAndSay(text) }] : [];

/** What a room offers, as the entries of a menu: in the one order, with the one word each has. */
function useMenuActions(actions: readonly LineAction[]): MenuAction[] {
  const { t } = useTranslation("message");
  return inMenuOrder(actions).map(({ key, label, icon, ...rest }) => {
    const Icon = ICONS[key];
    return {
      ...rest,
      label: label ?? t(`actions.${key}`),
      icon: icon ?? <Icon />,
      danger: isGrave(key),
    };
  });
}

/** The menu of a message behind its 「…」. Nothing where the room offers nothing. */
export function LineMenu({
  title,
  description,
  actions,
  label,
  align,
  className,
  onOpenChange,
}: {
  /** Whose message it is, or what it is called: the heading on a phone. */
  title: string;
  description?: ReactNode;
  actions: readonly LineAction[];
  /** What the button is called, where 「その他」 does not tell it from the others. */
  label?: string;
  align?: "start" | "end";
  className?: string;
  onOpenChange?(open: boolean): void;
}) {
  const { t } = useTranslation("message");
  const entries = useMenuActions(actions);
  if (entries.length === 0) return null;
  return (
    <Menu
      title={title}
      description={description}
      align={align}
      onOpenChange={onOpenChange}
      actions={entries}
      trigger={
        <button
          type="button"
          aria-label={label ?? t("more")}
          className={cn(
            "grid size-8 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2",
            className,
          )}
        >
          <MoreHorizontal className="size-[18px]" />
        </button>
      }
    />
  );
}

/** An age for a month, the date after it. It grows by itself. */
function When({ ms }: { ms: number }) {
  const { i18n } = useTranslation("message");
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <time dateTime={new Date(ms).toISOString()}>
      {now - ms < 30 * 86_400_000
        ? compactAge(ms, now)
        : new Date(ms).toLocaleDateString(i18n.language, {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
    </time>
  );
}

export interface MessageLineProps
  extends Omit<ComponentProps<"article">, "title" | "children" | "about"> {
  /**
   * `bubble`: between people, one's own on the other side (a talk, a party). `post`: under a thing,
   * to be read one by one (a comment, a reply). `stream`: many and small, the words run on after the
   * name (a live chat).
   */
  look: "bubble" | "post" | "stream";
  /** The viewer wrote it: a bubble stands on their side. */
  own?: boolean;
  /** Who wrote it. `null` keeps the face's column empty: the person's messages go on. */
  face?: ReactNode;
  name?: ReactNode;
  /** After the name: a role, a number, a state. */
  badges?: ReactNode;
  /** When: milliseconds are said as an age, words as they are. */
  time?: number | string;
  edited?: boolean;
  /** Over the name: that it is pinned. */
  above?: ReactNode;
  /** What it says. */
  children: ReactNode;
  /** Beside a bubble: its time, that it was read. */
  beside?: ReactNode;
  /** Under what it says: reactions, likes. The answer button stands at the end of it. */
  foot?: ReactNode;
  /** Under all of it: its answers, that it failed. */
  under?: ReactNode;
  /** What the room lets the viewer do to it, in any order. */
  actions?: readonly LineAction[];
  quick?: QuickReactions;
  /** The menu's heading, and a line of what it says. */
  menuTitle: string;
  menuDescription?: ReactNode;
  menuLabel?: string;
  onMenuOpenChange?(open: boolean): void;
  /** It is what an address or a search led to. */
  lit?: boolean;
}

/**
 * One message, in every room of Tokuly: who wrote it, what it says, and one menu of what can be
 * done to it (`docs/develop/ui.md`, "Writing and reading messages"). The room passes the words and
 * the actions; where they stand and what they are called is the same everywhere.
 */
export function MessageLine({
  look,
  own = false,
  face,
  name,
  badges,
  time,
  edited,
  above,
  children,
  beside,
  foot,
  under,
  actions = [],
  quick,
  menuTitle,
  menuDescription,
  menuLabel,
  onMenuOpenChange,
  lit,
  className,
  ...article
}: MessageLineProps) {
  const { t } = useTranslation("message");
  const hover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const entries = useMenuActions(actions);
  const answer = actions.find((action) => action.key === "reply");
  const menu = {
    title: menuTitle,
    description: menuDescription,
    label: menuLabel,
    actions,
    onOpenChange: onMenuOpenChange,
  };
  const when = (time !== undefined || edited) && (
    <span className="shrink-0 text-xs text-ink-faint">
      {typeof time === "number" ? <When ms={time} /> : time}
      {edited && ` · ${t("edited")}`}
    </span>
  );

  if (look === "bubble")
    return (
      <article
        {...article}
        className={cn(
          "flex gap-2 transition-colors duration-700",
          own && "flex-row-reverse",
          lit && "bg-brand-soft",
          className,
        )}
      >
        {face !== undefined && <div className="w-8 shrink-0">{face}</div>}
        <div
          className={cn(
            "flex min-w-0 max-w-[80%] flex-col md:max-w-[70%]",
            own ? "items-end" : "items-start",
          )}
        >
          {name && (
            <span className="flex max-w-full items-center gap-1.5 px-1 pb-0.5 text-xs font-bold text-ink-soft">
              {name}
              {badges}
              {when}
              {/* A mouse has it over the bubble. */}
              {when && !hover && <LineMenu {...menu} className="size-7 text-ink-faint" />}
            </span>
          )}
          <div
            className={cn(
              "group/bubble relative flex max-w-full items-end gap-1.5",
              own && "flex-row-reverse",
            )}
          >
            <ContextActions
              title={menuTitle}
              description={menuDescription}
              actions={entries}
              quick={quick}
            >
              <div className="min-w-0 max-w-full">{children}</div>
            </ContextActions>
            {beside}
            {hover && (quick || entries.length > 0) && (
              <div
                className={cn(
                  // Just above the bubble (touching it, so the pointer can travel there), never over its text.
                  // Hidden but laid out, and kept while its menu is open: the menu is placed at its button,
                  // which a `display: none` would put at the corner of the screen once the pointer is in the menu.
                  "sticker-sm invisible absolute bottom-[calc(100%-0.25rem)] z-10 flex items-center rounded-full bg-surface p-0.5 group-focus-within/bubble:visible group-hover/bubble:visible has-[[data-popup-open]]:visible",
                  own ? "right-2" : "left-2",
                )}
              >
                {quick &&
                  [...quick.items.slice(0, -1).slice(0, 3), ...quick.items.slice(-1)].map(
                    (item) => (
                      <button
                        key={item.key}
                        type="button"
                        aria-label={item.label}
                        onClick={item.onSelect}
                        className="grid size-8 place-items-center rounded-full text-lg text-ink-soft transition-transform hover:scale-125 [&>svg]:size-[18px]"
                      >
                        {item.content}
                      </button>
                    ),
                  )}
                {answer && (
                  <button
                    type="button"
                    aria-label={t("actions.reply")}
                    onClick={answer.onSelect}
                    className="grid size-8 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
                  >
                    <CornerUpLeft className="size-[18px]" />
                  </button>
                )}
                <LineMenu {...menu} align={own ? "end" : "start"} />
              </div>
            )}
          </div>
          {foot}
          {under}
        </div>
      </article>
    );

  if (look === "stream")
    return (
      <article
        {...article}
        className={cn(
          "group/line flex items-start gap-2 px-3 py-1 hover:bg-surface-2",
          lit && "bg-brand-soft",
          className,
        )}
      >
        {face}
        <div className="min-w-0 flex-1 text-[15px] leading-snug">
          {name && (
            <button
              type="button"
              className="mr-1.5 max-w-full text-left align-baseline disabled:cursor-default"
              disabled={!answer}
              onClick={answer?.onSelect}
            >
              {name}
            </button>
          )}
          {children}
        </div>
        <LineMenu
          {...menu}
          className="size-7 text-ink-faint opacity-0 transition-opacity hover:bg-surface-3 hover:text-ink focus-visible:opacity-100 group-hover/line:opacity-100 data-[popup-open]:opacity-100 [@media(hover:none)]:opacity-100"
        />
      </article>
    );

  return (
    <article
      {...article}
      className={cn(
        "flex gap-3 rounded-2xl",
        lit && "bg-brand-soft/60 p-3 ring-2 ring-brand",
        className,
      )}
    >
      {face}
      <div className="min-w-0 flex-1">
        {above}
        <div className="flex items-start gap-1">
          <div className="flex min-h-8 min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
            {name}
            {badges}
            {when}
          </div>
          <LineMenu {...menu} />
        </div>
        {children}
        {(foot || answer) && (
          <div className="mt-1 flex flex-wrap items-center gap-1">
            {foot}
            {answer && (
              <button
                type="button"
                className="h-8 rounded-full px-3 text-xs font-black text-ink-soft hover:bg-surface-2"
                onClick={answer.onSelect}
              >
                {t("actions.reply")}
              </button>
            )}
          </div>
        )}
        {under}
      </div>
    </article>
  );
}
