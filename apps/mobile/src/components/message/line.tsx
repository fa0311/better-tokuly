import { compactAge } from "@tokuly/core/format";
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
} from "lucide-react-native";
import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useMemo,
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
  title?: string;
  actions: readonly LineAction[];
  /** The reactions one tap away, over the actions. */
  quick?(close: () => void): ReactNode;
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
  text.trim() && canCopy() ? [{ key: "copy", onPress: () => void copyAndSay(text) }] : [];

const Menus = createContext<(content: LineMenuContent) => void>(() => {});

/** Opens a message's menu, for what is not a line but has its menu (the head of a thread). */
export const useOpenLineMenu = () => useContext(Menus);

/** The one menu of a room's messages: put around the lines. What it lists is what was so when it was opened. */
export function LineMenus({ children }: { children: ReactNode }) {
  const { t } = useTranslation("message");
  const { colors } = useTheme();
  const [content, setContent] = useState<LineMenuContent>();
  const [open, setOpen] = useState(false);
  const show = useCallback((next: LineMenuContent) => {
    if (next.actions.length === 0 && !next.quick) return;
    setContent(next);
    setOpen(true);
  }, []);
  const close = () => setOpen(false);
  const actions = useMemo(
    () =>
      inMenuOrder(content?.actions ?? []).map(({ key, label, ...rest }): SheetAction => {
        const Icon = ICONS[key];
        const grave = isGrave(key);
        return {
          ...rest,
          key,
          label: label ?? t(`actions.${key}`),
          icon: <Icon size={20} color={grave ? colors.danger : colors.ink} />,
          destructive: grave,
        };
      }),
    [content, t, colors],
  );
  return (
    <Menus.Provider value={show}>
      {children}
      <ActionSheet visible={open} title={content?.title} actions={actions} onClose={close}>
        {content?.quick?.(close)}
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
  /** Over the name: that it is pinned. */
  above?: ReactNode;
  /** What it says. A card in it that takes the press itself opens the menu on a long one with `press`. */
  children: ReactNode | ((press: (() => void) | undefined) => ReactNode);
  /** The bubble's own look: its colour and room, none for what stands without one. */
  bubble?: string;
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
  const wide = useLayout().widthClass !== "compact";
  const open = useContext(Menus);
  const press = menu && (() => open(menu()));
  const said = typeof children === "function" ? children(press) : children;
  const line = {
    testID,
    onLayout,
    accessibilityState: lit ? { selected: true } : undefined,
  };
  const when = (time !== undefined || edited) && (
    <Text className="text-xs text-ink-faint">
      {typeof time === "number" ? compactAge(i18n, time) : time}
      {edited && `${time === undefined ? "" : " · "}${t("edited")}`}
    </Text>
  );

  // A bubble without a time has no 「…」: its menu is read when it is opened, not with every draw.
  const offered = look === "bubble" && !when ? [] : (menu?.().actions ?? []);
  const more = press && offered.length > 0 && (
    <LineMenuButton testID={menuTestID} label={menuLabel} onPress={press} />
  );

  if (look === "bubble")
    return (
      <View
        ref={ref}
        {...line}
        className={`gap-2 ${own ? "flex-row-reverse" : "flex-row"} ${lit ? "bg-brand-soft" : ""} ${className}`}
      >
        {face !== undefined && <View style={{ width: 32 }}>{face}</View>}
        <View
          className={`min-w-0 ${wide ? "max-w-[70%]" : "max-w-[78%]"} gap-1 ${own ? "items-end" : "items-start"}`}
        >
          {name && (
            <View className="max-w-full flex-row items-center gap-1.5 px-1">
              {name}
              {badges}
              {when}
              {when && more}
            </View>
          )}
          <Pressable
            testID={bubbleTestID}
            onLongPress={press}
            delayLongPress={300}
            className={bubble}
          >
            {said}
          </Pressable>
          {foot}
          {under}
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
        {above}
        <View className="flex-row items-start gap-1">
          <View className="min-h-8 min-w-0 flex-1 flex-row flex-wrap items-center gap-x-1.5">
            {name}
            {badges}
            {when}
          </View>
          {more}
        </View>
        {said}
        {(foot || answer) && (
          <View className="flex-row items-center gap-1">
            <View className="min-w-0 flex-1 flex-row items-center">{foot}</View>
            {answer && (
              <Pressable
                testID={replyTestID}
                accessibilityRole="button"
                accessibilityLabel={replyLabel ?? t("actions.reply")}
                onPress={answer.onPress}
                className="min-h-11 justify-center px-2"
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
