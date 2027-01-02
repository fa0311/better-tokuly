import { languageDirection, normalizeLanguage } from "@tokuly/i18n/language";
import { type Href, router } from "expo-router";
import { ChevronRight, ExternalLink, MoreHorizontal } from "lucide-react-native";
import { createContext, type ReactNode, useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { FillsDown } from "#/components/held";
import { IconButton } from "#/components/icon-button";
import { ShortText } from "#/components/short-text";
import { sticker, useTheme } from "#/lib/theme";
import { Heading } from "./block";

const InSection = createContext(false);
const InBlock = createContext(false);

/**
 * One thing of a list that is more than its row: the row, and under it what is its own (the buttons that
 * answer a request, the reason of a ban). The line to the next thing is drawn under all of it, never between
 * the row and the rest. `card`: it stands alone in a box, which has no line; `quiet` is the box inside a card.
 */
export function RowBlock({
  card,
  quiet,
  className = "",
  testID,
  children,
}: {
  card?: boolean;
  quiet?: boolean;
  className?: string;
  testID?: string;
  children: ReactNode;
}) {
  const grouped = useContext(InSection);
  const paper = quiet ? "bg-surface-2" : grouped ? "" : "bg-surface";
  return (
    <View
      testID={testID}
      className={`${card ? "overflow-hidden rounded-card" : "border-b border-line"} ${paper} ${className}`}
    >
      <InBlock.Provider value>{children}</InBlock.Provider>
    </View>
  );
}

/** What a row draws round itself in a list: its paper and the line under it; in a `RowBlock` both are the block's. */
export function useRowGround(): { line: string; paper: string } {
  const grouped = useContext(InSection);
  const block = useContext(InBlock);
  return {
    line: block ? "" : "border-b border-line",
    paper: block || grouped ? "" : "bg-surface",
  };
}

/**
 * Rows that belong together on a page, in one quiet box with lines between them, under a small heading.
 * A list that is the screen itself has its rows bare.
 */
export function Section({
  title,
  lead,
  action,
  onSheet,
  children,
  testID,
}: {
  title?: string;
  /** A line on what they are about. */
  lead?: string;
  /** A control beside the heading. */
  action?: ReactNode;
  /** On a sheet or a card, whose paper is the box's own: the box is a shade darker. */
  onSheet?: boolean;
  children: ReactNode;
  testID?: string;
}) {
  return (
    <View testID={testID} className="gap-2">
      {title ? (
        <Heading level={4} lead={lead} action={action}>
          {title}
        </Heading>
      ) : (
        lead && <Text className="text-sm leading-5 text-ink-soft">{lead}</Text>
      )}
      <View className={`overflow-hidden rounded-card ${onSheet ? "bg-surface-2" : "bg-surface"}`}>
        {/* The last row's line lies outside the box. */}
        <View className="-mb-px">
          <InSection.Provider value>
            <FillsDown>{children}</FillsDown>
          </InSection.Provider>
        </View>
      </View>
    </View>
  );
}

/**
 * One row of a `Section` whose rows a list draws (`FlashList`), for one that can be long: its piece of the section's
 * box, round at the ends. Over the first stands the section's `Heading`, of level 4.
 */
export function SectionSlice({
  first,
  last,
  children,
}: {
  first: boolean;
  last: boolean;
  children: ReactNode;
}) {
  return (
    <View
      className={`overflow-hidden bg-surface ${first ? "rounded-t-card" : ""} ${last ? "rounded-b-card" : ""}`}
    >
      {/* As in `Section`: the last row's line lies outside the box. */}
      <View className={last ? "-mb-px" : ""}>
        <InSection.Provider value>{children}</InSection.Provider>
      </View>
    </View>
  );
}

/** The ⋯ of a row, and what it opens: also by a long press on the row (`open`). */
export function useRowMenu({
  menu,
  name,
  busy,
  testID,
}: {
  /** A function opens a menu of the list's own. */
  menu: SheetAction[] | (() => void) | undefined;
  /** What it is a menu of. */
  name: string;
  /** Something asked for from it is on its way. */
  busy?: boolean;
  testID?: string;
}): { open?: () => void; more: ReactNode } {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  // The sheet stays once opened, so that it can close in its own time.
  const [shown, setShown] = useState<boolean>();
  if (!menu || (Array.isArray(menu) && !menu.length)) return { more: null };
  const open = typeof menu === "function" ? menu : () => setShown(true);
  return {
    open: busy ? undefined : open,
    more: (
      <>
        <IconButton
          testID={testID && `${testID}-menu`}
          look="bar"
          icon={<MoreHorizontal size={20} color={colors["ink-soft"]} />}
          label={t("people.menu", { name })}
          disabled={busy}
          onPress={open}
        />
        {Array.isArray(menu) && shown !== undefined && (
          <ActionSheet
            visible={shown}
            title={name}
            actions={menu}
            onClose={() => setShown(false)}
          />
        )}
      </>
    ),
  };
}

export interface RowProps {
  /** Before the words: an icon, a picture, a rank. */
  leading?: ReactNode;
  title: ReactNode;
  /** The title may take two lines, where a name cut short says too little. */
  twoLines?: boolean;
  /** The title is a sentence somebody wrote (a question): all of it is shown. */
  whole?: boolean;
  /** After the title, on its line: a state, a mark. */
  badges?: ReactNode;
  /** What is said under the title, up to two lines long. */
  note?: ReactNode;
  /** Lines of their own make under that: a bar, chips, a picture. */
  below?: ReactNode;
  /** What is shown at the end: an amount, a time, a count. Pressed, it is the row that is pressed. */
  trailing?: ReactNode;
  /** The screen it opens. */
  link?: Href;
  /** What it does, when it opens no screen; with `link`, what runs before the screen opens. */
  onPress?(): void;
  onLongPress?(): void;
  disabled?: boolean;
  /** It takes something away. */
  danger?: boolean;
  /** The one chosen in the list. */
  selected?: boolean;
  /** The arrow of a row that leads on: by itself in a `Section` and on a card, unless it takes something away. */
  leads?: boolean;
  /** It opens a page of the web, inside the app. */
  onWeb?: boolean;
  /** The note says what waits behind the row for an answer: it stands out, with a dot. */
  attention?: boolean;
  /** How many wait behind it. */
  badge?: number;
  /** Controls at the row's end, each a target of its own. */
  children?: ReactNode;
  /** What can be done to it, behind one ⋯ at the very end and a long press; none when empty. */
  menu?: SheetAction[] | (() => void);
  menuBusy?: boolean;
  /** What the menu calls it, where the title is more than text. */
  name?: string;
  /** A row that stands alone on a page: a card one can press. */
  card?: boolean;
  accessibilityLabel?: string;
  /** What a screen reader adds to what is read: a count, a state. */
  accessibilityHint?: string;
  testID?: string;
}

/**
 * A thing in a list: what it is, a line about it, and what can be done with it. It opens a screen, does
 * something or neither. A person or a channel is a `UserRow`. Which things are rows and which are
 * cards: docs/develop/ui.md, "The inside of a page".
 */
export function Row({
  leading,
  title,
  twoLines,
  whole,
  badges,
  note,
  below,
  trailing,
  link,
  onPress,
  onLongPress,
  disabled,
  danger,
  selected,
  leads,
  onWeb,
  attention,
  badge,
  children,
  menu,
  menuBusy,
  name = typeof title === "string" ? title : "",
  card,
  accessibilityLabel,
  accessibilityHint,
  testID,
}: RowProps) {
  const { colors } = useTheme();
  const { t, i18n } = useTranslation(["common", "mobile"]);
  const grouped = useContext(InSection);
  const ground = useRowGround();
  const { open, more } = useRowMenu({ menu, name, busy: menuBusy, testID });
  const pressed = link !== undefined || onPress !== undefined;
  const words =
    typeof title === "string" ? (
      <ShortText
        numberOfLines={grouped || whole ? undefined : twoLines ? 2 : 1}
        style={{ writingDirection: "auto" }}
        className={`shrink text-base font-bold ${danger ? "text-danger" : "text-ink"}`}
      >
        {title}
      </ShortText>
    ) : (
      title
    );
  const shape = card ? "rounded-card bg-surface p-4" : `px-4 py-3 ${ground.line} ${ground.paper}`;
  return (
    <Pressable
      testID={testID}
      // A row that does nothing itself leaves its controls to be found one by one.
      accessible={pressed}
      accessibilityRole={link !== undefined ? "link" : onPress ? "button" : undefined}
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={onWeb ? t("mobile:settings.webNote") : accessibilityHint}
      accessibilityState={selected === undefined ? undefined : { selected }}
      disabled={disabled || (!pressed && !open && !onLongPress)}
      onPress={
        pressed
          ? () => {
              onPress?.();
              if (link !== undefined) router.push(link);
            }
          : undefined
      }
      onLongPress={onLongPress ?? open}
      style={card ? sticker(colors) : undefined}
      className={`min-h-14 flex-row items-center gap-3 ${shape} ${selected ? "bg-brand-soft" : ""} ${pressed ? "active:bg-surface-2" : ""} ${disabled ? "opacity-50" : ""}`}
    >
      {leading}
      <View className="min-w-0 flex-1">
        {badges ? (
          <View className="min-w-0 flex-row items-center gap-1.5">
            {words}
            {badges}
          </View>
        ) : (
          words
        )}
        {note ? (
          <Text
            numberOfLines={grouped ? undefined : 2}
            className={`text-sm ${attention ? "font-bold text-danger" : "text-ink-soft"}`}
          >
            {note}
          </Text>
        ) : null}
        {below}
      </View>
      {trailing}
      {badge ? <CountBadge count={badge} /> : null}
      {attention && <View className="size-2.5 rounded-full bg-pink" />}
      {onWeb ? (
        <ExternalLink size={18} color={colors["ink-faint"]} />
      ) : (
        (leads ?? (pressed && !danger && (grouped || Boolean(card)))) && (
          <ChevronRight
            style={{
              transform: [
                {
                  scaleX: languageDirection(normalizeLanguage(i18n.language)) === "rtl" ? -1 : 1,
                },
              ],
            }}
            size={18}
            color={colors["ink-faint"]}
          />
        )
      )}
      {children}
      {more}
    </Pressable>
  );
}

/** A small pink count: what is unread or waits. `quiet`: of what is muted. */
export function CountBadge({
  count,
  quiet = false,
  testID,
}: {
  count: number;
  quiet?: boolean;
  testID?: string;
}) {
  return (
    <View
      testID={testID}
      className={`h-5 min-w-5 items-center justify-center rounded-full px-1.5 ${quiet ? "bg-ink-faint" : "bg-pink"}`}
    >
      <Text className={`text-[11px] font-black ${quiet ? "text-surface" : "text-[#17122b]"}`}>
        {count > 99 ? "99+" : count}
      </Text>
    </View>
  );
}
