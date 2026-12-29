import type { PersonRole } from "@tokuly/core/identity";
import { router } from "expo-router";
import { MoreHorizontal } from "lucide-react-native";
import { type ReactNode, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { IconButton } from "#/components/icon-button";
import { useTheme } from "#/lib/theme";
import { type FaceSize, UserFace } from "./face";
import { useIdentity, useNameOf } from "./held";
import { type IdentityProps, profileHref } from "./identity";
import { type NameSize, UserHandle, UserName } from "./name";
import { RoleChip } from "./role";

export interface UserRowProps extends IdentityProps {
  /** What the viewer calls them: the name of the row, with their own name after the handle. */
  nickname?: string;
  /** The row is the viewer's own: 「（あなた）」 after the name. */
  you?: boolean;
  /** What they are in this room, as a chip after the name. */
  personRole?: PersonRole;
  /** After the name and the role, on their line (a status chip). */
  badges?: ReactNode;
  /** Leaves the handle out: `detail` stands in its place. */
  hideHandle?: boolean;
  outlined?: boolean;
  /** After the handle, on its line (「3日前」, 「ともだち」). */
  detail?: string;
  /** A line of its own under the handle, up to two lines long (text, or a line of its own make). */
  note?: ReactNode;
  online?: boolean;
  size?: FaceSize;
  /** `false`: the row leads nowhere (a room that a tap must not leave). */
  link?: boolean;
  /** What a press does, for screen readers, where the row alone does not tell. */
  hint?: string;
  /** What the row does instead of opening the profile (a choice in a picker, a conversation). */
  onPress?: () => void;
  onLongPress?: () => void;
  /** Runs just before the profile opens: a sheet the row is in closes first. */
  onOpen?: () => void;
  /** Before the face (a rank). */
  leading?: ReactNode;
  /** Controls at the row's end (follow, remove), each a target of its own. */
  children?: ReactNode;
  /**
   * What can be done to or with this person here, behind one ⋯ at the very end and a long press; none
   * when empty. A function opens a menu of the list's own.
   */
  menu?: SheetAction[] | (() => void);
  /** Something asked for from the menu is on its way. */
  menuBusy?: boolean;
  testID?: string;
  /**
   * A choice in a picker: the row is a radio button or a checkbox, drawn as a rounded tile. A row
   * is tinted while `selected` (a choice, or the reader's own row in a ranking).
   */
  choice?: "radio" | "checkbox";
  selected?: boolean;
  disabled?: boolean;
}

/**
 * A person or a channel in a list: face, name with its marks, handle, a detail and a note. The row is
 * one control: it opens the profile, or does what `onPress` says, and the face and name are not
 * links of their own. A deleted account's row does nothing unless given `onPress`.
 */
export function UserRow({
  nickname,
  you,
  personRole,
  badges,
  hideHandle,
  outlined,
  menu,
  menuBusy,
  detail,
  note,
  online,
  size = "md",
  link = true,
  hint,
  onPress,
  onLongPress,
  onOpen,
  leading,
  children,
  testID,
  choice,
  selected = false,
  disabled,
  ...who
}: UserRowProps) {
  const { t } = useTranslation("common");
  const { colors } = useTheme();
  const nameOf = useNameOf();
  const identity = useIdentity(who);
  // The sheet stays once opened, so that it can close in its own time.
  const [menuOpen, setMenuOpen] = useState<boolean>();
  if (!identity) return null;
  const href = link ? profileHref(identity) : undefined;
  const rowId = testID ?? (identity.handle ? `person-${identity.handle}` : undefined);
  const called = nickname || nameOf(who);
  const suffix = [nickname && nameOf(who), detail].filter(Boolean).join(" · ") || undefined;
  const hasMenu = typeof menu === "function" || Boolean(menu?.length);
  const openMenu = typeof menu === "function" ? menu : () => setMenuOpen(true);
  return (
    <Pressable
      testID={rowId}
      // A row that does nothing itself leaves its controls to be found one by one.
      accessible={Boolean(choice || onPress || href)}
      accessibilityRole={choice ?? (onPress ? "button" : href ? "link" : undefined)}
      accessibilityHint={hint}
      accessibilityState={
        choice === "radio"
          ? { selected }
          : choice === "checkbox"
            ? { checked: selected }
            : undefined
      }
      disabled={disabled || (!onPress && !href && !hasMenu)}
      onPress={
        onPress ??
        (() => {
          if (!href) return;
          onOpen?.();
          router.push(href);
        })
      }
      onLongPress={onLongPress ?? (hasMenu && !menuBusy ? openMenu : undefined)}
      className={`min-h-[44px] flex-row items-center gap-3 ${
        choice
          ? `rounded-2xl px-3 py-2 ${selected ? "bg-brand-soft" : "active:bg-surface-2"}`
          : `border-b border-line px-4 py-3 active:bg-surface-2 ${selected ? "bg-brand-soft" : "bg-surface"}`
      } ${disabled ? "opacity-50" : ""}`}
    >
      {leading}
      <UserFace {...who} size={size} online={online} outlined={outlined} link={false} />
      <View className="min-w-0 flex-1">
        {/* One's own mark goes under a name it has no room beside, so that the name is not cut for it. */}
        <View className={`min-w-0 flex-row items-center gap-x-1.5 ${you ? "flex-wrap" : ""}`}>
          <UserName {...who} nickname={nickname} link={false} />
          {you && <Text className="text-xs font-bold text-ink-faint">{t("people.you")}</Text>}
          <RoleChip personRole={personRole} />
          {badges}
        </View>
        {!hideHandle && <UserHandle {...who} suffix={suffix} />}
        {(hideHandle || identity.deleted || identity.persona || !identity.handle) && detail ? (
          <Text numberOfLines={1} className="text-sm text-ink-soft">
            {detail}
          </Text>
        ) : null}
        {typeof note === "string" && note ? (
          <Text numberOfLines={2} className="text-xs text-ink-soft">
            {note}
          </Text>
        ) : typeof note === "string" ? null : (
          note
        )}
      </View>
      {children}
      {hasMenu && (
        <IconButton
          testID={rowId && `${rowId}-menu`}
          look="bar"
          icon={<MoreHorizontal size={20} color={colors["ink-soft"]} />}
          label={t("people.menu", { name: called })}
          disabled={menuBusy}
          onPress={openMenu}
        />
      )}
      {Array.isArray(menu) && menuOpen !== undefined && (
        <ActionSheet
          visible={menuOpen}
          title={called}
          actions={menu}
          onClose={() => setMenuOpen(false)}
        />
      )}
    </Pressable>
  );
}

/**
 * Who wrote something, at its head: face, then name with its marks and the handle on one line, then
 * `meta` (a time, an audience mark) and below them `children` (the content). The face and the name
 * are links of their own; the rest of the card is free for the card's own target.
 */
export function UserByline({
  size = "md",
  nameSize,
  nameClassName,
  meta,
  showHandle = true,
  onOpen,
  children,
  ...who
}: IdentityProps & {
  size?: FaceSize;
  nameSize?: NameSize;
  /** The name's weight and colour (`UserName`'s `className`). */
  nameClassName?: string;
  meta?: ReactNode;
  showHandle?: boolean;
  /** Runs just before the profile opens: a sheet the byline is in closes first. */
  onOpen?: () => void;
  children?: ReactNode;
}) {
  return (
    <View className="flex-row gap-3">
      <UserFace {...who} size={size} onOpen={onOpen} />
      <View className="min-w-0 flex-1 gap-1.5">
        <View className="flex-row items-center gap-1.5">
          <UserName {...who} size={nameSize} className={nameClassName} onOpen={onOpen} />
          {showHandle && <UserHandle {...who} className="text-ink-faint" />}
          {meta}
        </View>
        {children}
      </View>
    </View>
  );
}
