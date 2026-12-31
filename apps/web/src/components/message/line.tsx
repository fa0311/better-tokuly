import { ageOrDate } from "@tokuly/core/format";
import { drawn } from "@tokuly/core/icons";
import { followedMenu, inMenuOrder, isGrave, type LineActionKey } from "@tokuly/core/message";
import { LINE_ICON_SHAPES } from "@tokuly/core/message/icons";
import { CornerUpLeft, createLucideIcon, MoreHorizontal } from "lucide-react";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  use,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { ContextPress, type MenuAction, MenuAt, type MenuPlace } from "#/components/ui/menu";
import { copyAndSay } from "#/lib/clipboard";
import { cn } from "#/lib/cn";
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

const ICONS = drawn(createLucideIcon, LINE_ICON_SHAPES);

/** Copying what a message says; nothing where it says nothing. */
export const copyLine = (text: string): LineAction[] =>
  text.trim() ? [{ key: "copy", onSelect: () => void copyAndSay(text) }] : [];

/** What opens over a message: whose it is, what it says, and what can be done to it. */
interface LineMenuContent {
  /** The message it is about: a list may draw another one with the same line. */
  id: string;
  /** Whose message it is, or what it is called: the heading on a phone. */
  title: string;
  description?: ReactNode;
  actions: readonly LineAction[];
  quick?: QuickReactions;
}

/** Where a menu opens: at the 「…」 that was pressed, or where the pointer is. */
interface OpenedAt {
  place: MenuPlace;
  point: boolean;
  align?: "start" | "end";
  /** The button, and what tells it from the others. */
  button?: HTMLElement;
  by?: string;
}

interface Menus {
  show(content: LineMenuContent, at: OpenedAt): void;
  /** A line was drawn again: what it offers now, for the menu that is open over it. */
  follow(content: LineMenuContent): void;
  /** A line is not drawn any more: the room is asked again whether it has the message. */
  left(): void;
}

const Menus = createContext<Menus>({
  show: () => {
    throw new Error("A message's menu is opened by the room's `LineMenus`.");
  },
  follow: () => {},
  left: () => {},
});

/** The 「…」 whose menu is open. */
const OpenedBy = createContext<string | undefined>(undefined);

/** Has the open menu of a message say what is so now, whenever its line is drawn. */
function useLineMenu(content: LineMenuContent): Menus["show"] {
  const { show, follow, left } = use(Menus);
  useEffect(() => follow(content));
  useEffect(() => left, [left]);
  return show;
}

/**
 * The one menu of a room's messages: put around the lines. It stays where it was opened whatever becomes
 * of the line; an entry keeps its place and says what it does now. `holds`: whether the room still has a
 * message, as one that is gone may have no line that could say so.
 */
export function LineMenus({
  holds,
  children,
}: {
  holds(id: string): boolean;
  children: ReactNode;
}) {
  const { t } = useTranslation("message");
  /** As it was opened, and as it is. */
  const [menu, setMenu] = useState<{
    opened: LineMenuContent;
    now: LineMenuContent;
    at: OpenedAt;
  }>();
  const [open, setOpen] = useState(false);
  const shown = useRef<string>(undefined);
  useEffect(() => {
    shown.current = open ? menu?.opened.id : undefined;
  });
  const menus = useMemo(
    (): Menus => ({
      show(content, at) {
        if (content.actions.length === 0 && !content.quick) return;
        const opened = { ...content, actions: inMenuOrder(content.actions) };
        setMenu({ opened, now: opened, at });
        setOpen(true);
      },
      follow(now) {
        if (now.id === shown.current) setMenu((held) => held && { ...held, now });
      },
      left() {
        if (shown.current !== undefined) setMenu((held) => held && { ...held });
      },
    }),
    [],
  );
  const entries = menu ? followedMenu(menu.opened.actions, inMenuOrder(menu.now.actions)) : [];
  // As it was when the menu closed: what an entry did to its message is not told on the way out.
  const [gone, setGone] = useState(false);
  const isGone =
    menu !== undefined &&
    (!holds(menu.opened.id) || (entries.length > 0 && entries.every(({ over }) => over)));
  if (open && gone !== isGone) setGone(isGone);
  const actions = entries.map(({ action: { key, label, icon, ...rest }, over }, place) => {
    const Icon = ICONS[key];
    return {
      ...rest,
      id: String(place),
      disabled: rest.disabled || over || gone,
      label: label ?? t(`actions.${key}`),
      icon: icon ?? <Icon />,
      danger: isGrave(key),
    } satisfies MenuAction;
  });
  const quick = menu?.opened.quick && {
    ...(menu.now.quick ?? menu.opened.quick),
    over: gone || !menu.now.quick,
  };
  return (
    <Menus value={menus}>
      <OpenedBy value={open ? menu?.at.by : undefined}>{children}</OpenedBy>
      {menu && (
        <MenuAt
          open={open}
          onOpenChange={setOpen}
          anchor={menu.at.place}
          point={menu.at.point}
          align={menu.at.align}
          returnTo={menu.at.button}
          title={menu.now.title}
          description={menu.now.description}
          actions={actions}
          quick={quick}
          gone={gone && t("gone")}
        />
      )}
    </Menus>
  );
}

/** The 「…」 of a message. */
function LineMenuButton({
  content,
  label,
  align = "end",
  className,
}: {
  content: LineMenuContent;
  /** What the button is called, where 「その他」 does not tell it from the others. */
  label?: string;
  align?: "start" | "end";
  className?: string;
}) {
  const { t } = useTranslation("message");
  const { show } = use(Menus);
  const by = useId();
  const open = use(OpenedBy) === by;
  if (content.actions.length === 0) return null;
  return (
    <button
      type="button"
      aria-label={label ?? t("more")}
      aria-haspopup="menu"
      aria-expanded={open}
      data-popup-open={open ? "" : undefined}
      onClick={({ currentTarget: button, detail }) => {
        const box = button.getBoundingClientRect();
        // The reactions stand beside the button already, or are the long press's; a keyboard has them here.
        const keyboard = detail === 0;
        show(keyboard ? content : { ...content, quick: undefined }, {
          place: { getBoundingClientRect: () => box },
          point: false,
          align,
          button,
          by,
        });
      }}
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-surface-2",
        className,
      )}
    >
      <MoreHorizontal className="size-[18px]" />
    </button>
  );
}

/** The menu of what is no line but has the menu of one (the head of a thread). Nothing where nothing is offered. */
export function LineMenu({ label, ...content }: LineMenuContent & { label?: string }) {
  useLineMenu(content);
  return <LineMenuButton content={content} label={label} />;
}

/** An age for a month, the date after it. It grows by itself. */
function When({ ms }: { ms: number }) {
  const { i18n } = useTranslation("message");
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return <time dateTime={new Date(ms).toISOString()}>{ageOrDate(i18n, ms, now)}</time>;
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
  /** Over the name, in the room that is there: that it is pinned. It can come while the message is read. */
  above?: ReactNode;
  /** What it says. */
  children: ReactNode;
  /** Beside a bubble: its time, that it was read. */
  beside?: ReactNode;
  /** Under what it says: reactions, likes. The answer button stands at the end of it. */
  foot?: ReactNode;
  /** After the answer button: what can come while the message is read, and moves nothing there. */
  footEnd?: ReactNode;
  /** Under all of it: its answers, that it failed. */
  under?: ReactNode;
  /** The message, as `LineMenus` asks the room for it. */
  menuId: string;
  /** What the room lets the viewer do to it, in any order. */
  actions?: readonly LineAction[];
  quick?: QuickReactions;
  /** The menu's heading, and a line of what it says. */
  menuTitle: string;
  menuDescription?: ReactNode;
  menuLabel?: string;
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
  footEnd,
  under,
  actions = [],
  quick,
  menuId,
  menuTitle,
  menuDescription,
  menuLabel,
  lit,
  className,
  ...article
}: MessageLineProps) {
  const { t } = useTranslation("message");
  const hover = useMediaQuery("(hover: hover) and (pointer: fine)");
  const answer = actions.find((action) => action.key === "reply");
  const content = {
    id: menuId,
    title: menuTitle,
    description: menuDescription,
    actions,
    quick,
  };
  const show = useLineMenu(content);
  const menu = { content, label: menuLabel };
  const when = (time !== undefined || edited) && (
    <span className="shrink-0 text-xs text-ink-faint">
      {typeof time === "number" ? <When ms={time} /> : time}
      {edited && ` · ${t("edited")}`}
    </span>
  );

  const offered = Boolean(quick) || actions.length > 0;
  const bubble = <div className="min-w-0 max-w-full">{children}</div>;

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
              {when && !hover && <LineMenuButton {...menu} className="size-7 text-ink-faint" />}
            </span>
          )}
          <div
            className={cn(
              "group/bubble relative flex max-w-full items-end gap-1.5",
              own && "flex-row-reverse",
            )}
          >
            {offered ? (
              <ContextPress
                onPress={({ x, y }) => {
                  const box = new DOMRect(x, y);
                  show(content, { place: { getBoundingClientRect: () => box }, point: true });
                }}
              >
                {bubble}
              </ContextPress>
            ) : (
              bubble
            )}
            {beside}
            {hover && offered && (
              <div
                className={cn(
                  // Just above the bubble (touching it, so the pointer can travel there), never over its text.
                  // Hidden but laid out, and kept while its menu is open: the menu is placed at its button,
                  // which a `display: none` would put at the corner of the screen once the pointer is in the menu.
                  // The keyboard comes to its 「…」 alone, one stop for each message: the rest is in the menu.
                  "sticker-sm pointer-events-none opacity-0 absolute bottom-[calc(100%-0.25rem)] z-10 flex items-center rounded-full bg-surface p-0.5 group-focus-within/bubble:pointer-events-auto group-focus-within/bubble:opacity-100 group-hover/bubble:pointer-events-auto group-hover/bubble:opacity-100 has-[[data-popup-open]]:pointer-events-auto has-[[data-popup-open]]:opacity-100",
                  own ? "right-2" : "left-2",
                )}
              >
                {quick &&
                  [...quick.items.slice(0, -1).slice(0, 3), ...quick.items.slice(-1)].map(
                    (item) => (
                      <button
                        key={item.key}
                        type="button"
                        tabIndex={-1}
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
                    tabIndex={-1}
                    aria-label={t("actions.reply")}
                    onClick={answer.onSelect}
                    className="grid size-8 place-items-center rounded-full text-ink-soft hover:bg-surface-2"
                  >
                    <CornerUpLeft className="size-[18px]" />
                  </button>
                )}
                <LineMenuButton {...menu} align={own ? "end" : "start"} />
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
        <LineMenuButton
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
      <div className="relative min-w-0 flex-1">
        {above && <div className="absolute inset-x-0 -top-3">{above}</div>}
        <div className="flex items-start gap-1">
          <div className="flex min-h-8 min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
            {name}
            {badges}
            {when}
          </div>
          <LineMenuButton {...menu} />
        </div>
        {children}
        {(foot || answer || footEnd) && (
          // One line, whatever comes at its end: a line that broke would push what is under it.
          <div className="mt-1 flex items-center">
            {foot}
            {answer && (
              <button
                type="button"
                data-answer
                className="h-8 shrink-0 rounded-full px-2 text-xs font-black text-ink-soft hover:bg-surface-2"
                onClick={answer.onSelect}
              >
                {t("actions.reply")}
              </button>
            )}
            {footEnd}
          </div>
        )}
        {under}
      </div>
    </article>
  );
}
