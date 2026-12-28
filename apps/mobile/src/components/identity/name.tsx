import { router } from "expo-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { useEmojiText } from "#/features/emoji/emoji-text";
import { useIdentity, useNameOf } from "./held";
import { type IdentityProps, profileHref } from "./identity";
import { BotMark, VerifiedMark } from "./marks";

/** Text size of a name and the size of its marks and custom emoji, in points. */
const SIZES = {
  xs: { text: "text-xs", px: 12 },
  sm: { text: "text-sm", px: 14 },
  md: { text: "text-base", px: 16 },
  lg: { text: "text-lg", px: 18 },
  xl: { text: "text-2xl", px: 24 },
} as const;
export type NameSize = keyof typeof SIZES;

export interface UserNameProps extends IdentityProps {
  /** What the viewer calls them, in place of their name. */
  nickname?: string;
  size?: NameSize;
  /** The text's weight and colour; the name is black ink by default. */
  className?: string;
  /** A colour that is not a token (a gift tier's). */
  color?: string;
  /** `false` inside a row that is one control: the row is the target, the name is not a link. */
  link?: boolean;
  /** Replaces opening the profile (live chat: a tap mentions the person). */
  onPress?: () => void;
  onLongPress?: () => void;
  /** Runs just before the profile opens: a sheet the name is in closes first. */
  onOpen?: () => void;
  /**
   * Draws the name's custom emoji instead of this server's catalogue: an account on another server
   * names its own (`features/federation`).
   */
  drawName?: (name: string, size: number) => ReactNode;
  /** Lines the name may take; one by default. */
  numberOfLines?: number;
  testID?: string;
}

/**
 * A person's or a channel's name: its custom emoji drawn, then the verified mark, then the bot mark.
 * A tap opens the profile or the channel; a deleted account is plain text in the deleted look.
 */
export function UserName({
  nickname,
  size = "md",
  className = "font-black text-ink",
  color,
  link = true,
  onPress,
  onLongPress,
  onOpen,
  drawName,
  numberOfLines = 1,
  testID,
  ...who
}: UserNameProps) {
  const { t } = useTranslation("common");
  const emojiText = useEmojiText();
  const nameOf = useNameOf();
  const identity = useIdentity(who);
  if (!identity) return null;
  const { text, px } = SIZES[size];
  if (identity.deleted)
    return (
      <Text testID={testID} numberOfLines={1} className={`${text} shrink italic text-ink-faint`}>
        {t("identity.deleted")}
      </Text>
    );
  const body = (
    <View className="min-w-0 shrink flex-row items-center gap-1">
      <Text
        numberOfLines={numberOfLines}
        className={`${text} shrink ${className}`}
        style={color ? { color } : undefined}
      >
        {drawName ? drawName(identity.name, px) : emojiText(nickname || identity.name, px)}
      </Text>
      {identity.verified && <VerifiedMark size={px} />}
      {identity.bot && <BotMark size={px} />}
    </View>
  );
  const href = profileHref(identity);
  if (!link || (!href && !onPress))
    return testID ? (
      <View testID={testID} className="min-w-0 shrink">
        {body}
      </View>
    ) : (
      body
    );
  return (
    <Pressable
      testID={testID}
      accessibilityRole="link"
      accessibilityLabel={nameOf(who)}
      // At least 44 points to tap: the line is about 20 high.
      hitSlop={{ top: 12, bottom: 12 }}
      onPress={
        onPress ??
        (() => {
          onOpen?.();
          router.push(href!);
        })
      }
      onLongPress={onLongPress}
      className="min-w-0 shrink"
    >
      {body}
    </Pressable>
  );
}

/** The `@handle` under or beside a name; never a link of its own (the name and the face are). */
export function UserHandle({
  size = "sm",
  className = "text-ink-soft",
  suffix,
  ...who
}: IdentityProps & { size?: NameSize; className?: string; suffix?: string }) {
  const identity = useIdentity(who);
  if (!identity?.handle || identity.deleted) return null;
  return (
    <Text numberOfLines={1} className={`${SIZES[size].text} shrink ${className}`}>
      @{identity.handle}
      {suffix ? ` · ${suffix}` : ""}
    </Text>
  );
}
