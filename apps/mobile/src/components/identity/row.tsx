import { router } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { type FaceSize, UserFace } from "./face";
import { useIdentity } from "./held";
import { type IdentityProps, profileHref } from "./identity";
import { type NameSize, UserHandle, UserName } from "./name";

export interface UserRowProps extends IdentityProps {
  /** After the handle, on its line (「3日前」, 「ともだち」). */
  detail?: string;
  /** A line of its own under the handle, up to two lines long (text, or a line of its own make). */
  note?: ReactNode;
  online?: boolean;
  size?: FaceSize;
  /** What the row does instead of opening the profile (a choice in a picker, a conversation). */
  onPress?: () => void;
  onLongPress?: () => void;
  /** Runs just before the profile opens: a sheet the row is in closes first. */
  onOpen?: () => void;
  /** Before the face (a rank). */
  leading?: ReactNode;
  /** Controls at the row's end (follow, remove), each a target of its own. */
  children?: ReactNode;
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
  detail,
  note,
  online,
  size = "md",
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
  const identity = useIdentity(who);
  if (!identity) return null;
  const href = profileHref(identity);
  return (
    <Pressable
      testID={testID ?? (identity.handle ? `person-${identity.handle}` : undefined)}
      accessibilityRole={choice ?? (onPress ? "button" : "link")}
      accessibilityState={
        choice === "radio"
          ? { selected }
          : choice === "checkbox"
            ? { checked: selected }
            : undefined
      }
      disabled={disabled || (!onPress && !href)}
      onPress={
        onPress ??
        (() => {
          if (!href) return;
          onOpen?.();
          router.push(href);
        })
      }
      onLongPress={onLongPress}
      className={`min-h-[44px] flex-row items-center gap-3 ${
        choice
          ? `rounded-2xl px-3 py-2 ${selected ? "bg-brand-soft" : "active:bg-surface-2"}`
          : `border-b border-line px-4 py-3 active:bg-surface-2 ${selected ? "bg-brand-soft" : "bg-surface"}`
      } ${disabled ? "opacity-50" : ""}`}
    >
      {leading}
      <UserFace {...who} size={size} online={online} link={false} />
      <View className="min-w-0 flex-1">
        <UserName {...who} link={false} />
        <UserHandle {...who} suffix={detail} />
        {(identity.deleted || identity.persona) && detail ? (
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
