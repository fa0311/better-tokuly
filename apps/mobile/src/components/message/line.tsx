import { ageOrDate } from "@tokuly/core/format";
import { drawn } from "@tokuly/core/icons";
import { followedMenu, inMenuOrder, isGrave, type LineActionKey } from "@tokuly/core/message";
import { LINE_ICON_SHAPES } from "@tokuly/core/message/icons";
import { createLucideIcon, MoreHorizontal } from "lucide-react-native";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { type LayoutChangeEvent, Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { canCopy, copyAndSay } from "#/lib/clipboard";
import { useLayout } from "#/lib/layout";
import { useTheme } from "#/lib/theme";

/** Something a room lets one do to a message. The line knows its word, its icon and its place. */
export interface LineAction {
  key: LineActionKey;
  onPress(): void;
  /** Where a room has a word of its own for it (a talk takes a message back: 「送信取消」). */
  label?: string;
  disabled?: boolean;
  /** Why it is refused right now: it is dimmed and can still be pressed, to be told. */
  refused?: string;
}

/** What opens over a message: whose it is, its reactions, and what can be done to it. */
export interface LineMenuContent {
  /** The message it is about: a list draws another one with the same line. */
  id: string;
  /** Whose it is. */
  title?: string;
  /** What it says, in one line. */
  description?: ReactNode;
  actions: readonly LineAction[];
  /** The reactions one tap away, over the actions. */
  quick?(close: () => void): ReactNode;
}

const ICONS = drawn(createLucideIcon, LINE_ICON_SHAPES);

/** Copying what a message says; nothing where it says nothing. */
export const copyLine = (text: string): LineAction[] =>
  text.trim() && canCopy() ? [{ key: "copy", onPress: () => void copyAndSay(text) }] : [];

interface Menus {
  /** A line is not drawn any more: the room is asked again whether it has the message. */
  left(): void;
  show(content: LineMenuContent): void;
  /** A line was drawn again: what it offers now, for the menu that is open over it. */
  follow(read: () => LineMenuContent): void;
}

const Menus = createContext<Menus>({ show: () => {}, follow: () => {}, left: () => {} });

/**
 * Opens the menu of a message, for a line and for what is none but has its menu (the head of a thread).
 * While it is open it says what is so now: `read` is asked again whenever its component is drawn.
 */
export function useLineMenu(read: () => LineMenuContent): () => void;
export function useLineMenu(read: (() => LineMenuContent) | undefined): (() => void) | undefined;
export function useLineMenu(read: (() => LineMenuContent) | undefined): (() => void) | undefined {
  const { show, follow, left } = useContext(Menus);
  useEffect(() => {
    if (read) follow(read);
  });
  useEffect(() => left, [left]);
  return read && (() => show(read()));
}

/**
 * The one menu of a room's messages: put around the lines. An entry keeps its place while the menu is
 * open and says what it does now; `holds`: whether the room still has a message, as one that is gone may
 * have no line that could say so.
 */
export function LineMenus({
  holds,
  children,
}: {
  holds(id: string): boolean;
  children: ReactNode;
}) {
  const { t } = useTranslation("message");
  const { colors } = useTheme();
  /** As it was opened, and as it is. */
  const [menu, setMenu] = useState<{ opened: LineMenuContent; now: LineMenuContent }>();
  const [open, setOpen] = useState(false);
  const shown = useRef<string>(undefined);
  shown.current = open ? menu?.opened.id : undefined;
  const menus = useMemo(
    (): Menus => ({
      show(next) {
        if (next.actions.length === 0 && !next.quick) return;
        const opened = { ...next, actions: inMenuOrder(next.actions) };
        setMenu({ opened, now: opened });
        setOpen(true);
      },
      follow(read) {
        if (shown.current === undefined) return;
        const now = read();
        if (now.id === shown.current) setMenu((held) => held && { ...held, now });
      },
      left() {
        if (shown.current !== undefined) setMenu((held) => held && { ...held });
      },
    }),
    [],
  );
  const close = () => setOpen(false);
  const entries = menu ? followedMenu(menu.opened.actions, inMenuOrder(menu.now.actions)) : [];
  // As it was when the menu closed: what an entry did to its message is not told on the way out.
  const [gone, setGone] = useState(false);
  const isGone =
    menu !== undefined &&
    (!holds(menu.opened.id) || (entries.length > 0 && entries.every(({ over }) => over)));
  if (open && gone !== isGone) setGone(isGone);
  const actions = entries.map(({ action: { key, label, ...rest }, over }): SheetAction => {
    const Icon = ICONS[key];
    const grave = isGrave(key);
    return {
      ...rest,
      key,
      disabled: rest.disabled || over || gone,
      label: label ?? t(`actions.${key}`),
      icon: <Icon size={20} color={grave ? colors["word-danger"] : colors.ink} />,
      destructive: grave,
    };
  });
  const quick = menu?.now.quick ?? menu?.opened.quick;
  const quickOver = gone || !menu?.now.quick;
  return (
    <Menus.Provider value={menus}>
      {children}
      <ActionSheet
        visible={open}
        title={menu?.now.title ?? menu?.opened.title}
        description={gone ? t("gone") : (menu?.now.description ?? menu?.opened.description)}
        descriptionLines={1}
        actions={actions}
        onClose={close}
      >
        {quick && (
          <View
            pointerEvents={quickOver ? "none" : "auto"}
            accessibilityElementsHidden={quickOver}
            importantForAccessibility={quickOver ? "no-hide-descendants" : "auto"}
            className={quickOver ? "opacity-40" : ""}
          >
            {quick(close)}
          </View>
        )}
      </ActionSheet>
    </Menus.Provider>
  );
}

/** The 「…」 of a message. */
export function LineMenuButton({
  testID,
  label,
  onPress,
}: {
  testID?: string;
  label?: string;
  onPress(): void;
}) {
  const { t } = useTranslation("message");
  const { colors } = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label ?? t("more")}
      hitSlop={{ top: 8, bottom: 8, left: 8, right: 4 }}
      onPress={onPress}
      className="size-8 items-center justify-center rounded-full active:bg-surface-2"
    >
      <MoreHorizontal size={18} color={colors["ink-faint"]} />
    </Pressable>
  );
}

/**
 * Whether the line under a post is short of room: on a narrow phone what stands in it stands closer, so
 * that its words are whole. Each part keeps its reach to the finger with `TIGHT_SLOP`.
 */
export const useTightLine = () => useLayout().width < 400;
export const TIGHT_SLOP = 6;
/** Narrower than this it starts under the face, whose column is empty there. */
const UNDER_FACE = 360;

export interface MessageLineProps {
  /**
   * `bubble`: between people, one's own on the other side (a talk, a party). `post`: under a thing,
   * to be read one by one (a comment, a reply). `stream`: many and small (a live chat).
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
  /** What it says. A card in it that takes the press itself opens the menu on a long one with `press`. */
  children: ReactNode | ((press: (() => void) | undefined) => ReactNode);
  /** The bubble's own look: its colour and room, none for what stands without one. */
  bubble?: string;
  /** Beside a bubble, at its foot: its time, that it was read. The bubble keeps its width whatever it says. */
  beside?: ReactNode;
  /** Under what it says: reactions, likes. The answer button stands at the end of it. */
  foot?: ReactNode;
  /** Under all of it: its answers, when it was sent, that it failed. */
  under?: ReactNode;
  /** What the room lets the viewer do to it, as it is when asked. Unset where nothing can be done. */
  menu?(): LineMenuContent;
  menuLabel?: string;
  /** It is what an address or a search led to. */
  lit?: boolean;
  className?: string;
  testID?: string;
  /** The part a long press is held on: the bubble. */
  bubbleTestID?: string;
  menuTestID?: string;
  replyTestID?: string;
  replyLabel?: string;
  onLayout?(event: LayoutChangeEvent): void;
  ref?: ComponentProps<typeof View>["ref"];
}

/**
 * One message, in every room of Tokuly: who wrote it, what it says, and one menu of what can be
 * done to it (`docs/develop/ui.md`, "Writing and reading messages"). The room passes the words and
 * the actions; where they stand and what they are called is the same everywhere. A long press
 * opens the menu, and so does 「…」, beside the time or at the end of the line; a talk, whose bubbles have
 * neither, has the long press alone.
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
  bubble,
  beside,
  foot,
  under,
  menu,
  menuLabel,
  lit,
  className = "",
  testID,
  bubbleTestID,
  menuTestID,
  replyTestID,
  replyLabel,
  onLayout,
  ref,
}: MessageLineProps) {
  const { t, i18n } = useTranslation("message");
  const { widthClass, width } = useLayout();
  const wide = widthClass !== "compact";
  const tight = useTightLine();
  const press = useLineMenu(menu);
  const said = typeof children === "function" ? children(press) : children;
  const line = {
    testID,
    onLayout,
    accessibilityState: lit ? { selected: true } : undefined,
  };
  const when = (time !== undefined || edited) && (
    <Text className="text-xs text-ink-faint">
      {typeof time === "number" ? ageOrDate(i18n, time) : time}
      {edited && `${time === undefined ? "" : " · "}${t("edited")}`}
    </Text>
  );

  // A bubble without a time has no 「…」: its menu is read when it is opened, not with every draw.
  const offered = look === "bubble" && !when ? [] : (menu?.().actions ?? []);
  const more = press && offered.length > 0 && (
    <LineMenuButton testID={menuTestID} label={menuLabel} onPress={press} />
  );

  // What stands beside it has the rest: a bubble is as wide before it is read as after.
  const room = wide ? "max-w-[70%]" : "max-w-[80%]";

  if (look === "bubble")
    return (
      <View
        ref={ref}
        {...line}
        className={`gap-2 ${own ? "flex-row-reverse" : "flex-row"} ${lit ? "bg-brand-soft" : ""} ${className}`}
      >
        {face !== undefined && <View style={{ width: 32 }}>{face}</View>}
        <View className={`min-w-0 flex-1 gap-1 ${own ? "items-end" : "items-start"}`}>
          {name && (
            <View className="max-w-full flex-row items-center gap-1.5 px-1">
              {name}
              {badges}
              {when}
              {when && more}
            </View>
          )}
          <View className={`w-full items-end gap-1.5 ${own ? "flex-row-reverse" : "flex-row"}`}>
            <Pressable
              testID={bubbleTestID}
              onLongPress={press}
              delayLongPress={300}
              className={`${room} ${bubble ?? ""}`}
            >
              {said}
            </Pressable>
            {beside}
          </View>
          {(foot || under) && (
            <View className={`${room} gap-1 ${own ? "items-end" : "items-start"}`}>
              {foot}
              {under}
            </View>
          )}
        </View>
      </View>
    );

  if (look === "stream")
    return (
      <Pressable
        ref={ref}
        {...line}
        onLongPress={press}
        delayLongPress={300}
        className={`flex-row items-start gap-2 px-3 py-1 ${lit ? "bg-brand-soft" : ""} ${className}`}
      >
        {face}
        <View className="min-w-0 flex-1">
          {name}
          {said}
        </View>
        {more}
      </Pressable>
    );

  const answer = offered.find((action) => action.key === "reply");
  return (
    <Pressable
      ref={ref}
      {...line}
      // The line is read part by part, not as one button.
      accessible={false}
      onLongPress={press}
      delayLongPress={300}
      className={`flex-row gap-3 ${lit ? "rounded-2xl bg-brand-soft" : ""} ${className}`}
    >
      {face}
      <View className="min-w-0 flex-1 gap-1.5">
        {above && <View className="absolute inset-x-0 -top-3">{above}</View>}
        <View className="flex-row items-start gap-1">
          <View className="min-h-8 min-w-0 flex-1 flex-row flex-wrap content-center items-center gap-x-1.5">
            {name}
            {badges}
            {when}
          </View>
          {more}
        </View>
        {said}
        {(foot || answer) && (
          <View
            className={`flex-row items-center ${tight ? "" : "gap-1"} ${face && width < UNDER_FACE ? "-ml-[42px]" : ""}`}
          >
            <View className="min-w-0 flex-1 flex-row items-center">{foot}</View>
            {answer && (
              <Pressable
                testID={replyTestID}
                accessibilityRole="button"
                accessibilityLabel={replyLabel ?? t("actions.reply")}
                onPress={answer.onPress}
                hitSlop={tight ? TIGHT_SLOP : undefined}
                className={`min-h-11 justify-center ${tight ? "px-1" : "px-2"}`}
              >
                <Text className="text-sm font-bold text-ink-soft">{t("actions.reply")}</Text>
              </Pressable>
            )}
          </View>
        )}
        {under}
      </View>
    </Pressable>
  );
}
