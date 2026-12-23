import { faceTint } from "@tokuly/core/identity";
import { Image } from "expo-image";
import { router } from "expo-router";
import { type ReactNode, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { pictureUrl } from "#/lib/picture";
import { sticker, useTheme } from "#/lib/theme";
import { type IdentityProps, identityOf, nameOf, profileHref } from "./identity";

const PIXELS = { xs: 24, sm: 32, md: 44, lg: 64, xl: 96 } as const;
export type FaceSize = keyof typeof PIXELS;

/** Fallback tile colours, picked from the ID so a person keeps theirs (as on the web). */
const TINTS = [
  { bg: "bg-brand", text: "text-on-brand" },
  { bg: "bg-lime", text: "text-[#17122b]" },
  { bg: "bg-pink", text: "text-white" },
  { bg: "bg-sky", text: "text-[#17122b]" },
  { bg: "bg-sun", text: "text-[#17122b]" },
  { bg: "bg-coral", text: "text-white" },
  { bg: "bg-mint", text: "text-[#17122b]" },
] as const;

export interface UserFaceProps extends IdentityProps {
  size?: FaceSize;
  /** The ink outline that makes the face a "sticker" (map pins, headers). */
  outlined?: boolean;
  /** Green dot: the person has the app open. */
  online?: boolean;
  /**
   * `false` inside a row that is one control (a conversation, a notification, a search hit, a choice
   * in a picker): the row is the target and the face is not a link of its own.
   */
  link?: boolean;
  /** Replaces opening the profile (a surface whose tap does something else, as live chat's). */
  onPress?: () => void;
  onLongPress?: () => void;
  /** Runs just before the profile opens: a sheet the face is in closes first. */
  onOpen?: () => void;
  testID?: string;
  /** Lies over the picture, in its shape: how its upload is, or that it is being checked. */
  over?: ReactNode;
  /** The picture did not load (the initial is shown). */
  onPictureError?: () => void;
}

/**
 * A person's or a channel's face: a rounded square, like the original Tokuly map marker, falling
 * back to the initial on a colour derived from the ID. A tap opens the profile or the channel.
 */
export function UserFace({
  size = "md",
  outlined,
  online,
  link = true,
  onPress,
  onLongPress,
  onOpen,
  testID,
  over,
  onPictureError,
  ...who
}: UserFaceProps) {
  const { colors } = useTheme();
  const identity = identityOf(who);
  const pixels = PIXELS[size];
  const deleted = identity?.deleted ?? false;
  const name = identity?.name || "?";
  // The smallest stored variant that covers the face on a 3x screen; the initial when the
  // picture does not load, as on the web.
  const picked = pictureUrl(identity?.image, pixels);
  const [failed, setFailed] = useState<string>();
  const url = picked === failed ? undefined : picked;
  const tint = TINTS[faceTint(identity?.id || name, TINTS.length)] ?? TINTS[0];
  const radius = Math.round(pixels * 0.27);
  const face = (
    <View style={{ width: pixels, height: pixels }} testID={link ? undefined : testID}>
      <View
        className={`items-center justify-center overflow-hidden ${
          url ? "bg-surface-2" : deleted ? "bg-surface-3" : tint.bg
        }`}
        style={[
          { width: pixels, height: pixels, borderRadius: radius },
          // Only when there is one: an `undefined` here would still replace the class's colour.
          url && identity?.image?.dominantColor
            ? { backgroundColor: identity.image.dominantColor }
            : null,
          outlined ? sticker(colors, "sm") : null,
        ]}
      >
        {url ? (
          <Image
            source={url}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
            onError={() => {
              setFailed(url);
              onPictureError?.();
            }}
          />
        ) : (
          <Text
            className={`font-black ${deleted ? "text-ink-faint" : tint.text}`}
            style={{ fontSize: Math.round(pixels * 0.42) }}
          >
            {deleted ? "?" : Array.from(name)[0]?.toUpperCase()}
          </Text>
        )}
        {over}
      </View>
      {online && (
        <View
          className="absolute -end-0.5 -bottom-0.5 rounded-full border-2 border-surface bg-success"
          style={{ width: Math.max(10, pixels * 0.28), height: Math.max(10, pixels * 0.28) }}
        />
      )}
    </View>
  );
  const href = profileHref(identity);
  if (!link || (!href && !onPress)) return face;
  // At least 44 points to tap, however small the face is drawn.
  const slop = Math.max(0, Math.ceil((44 - pixels) / 2));
  return (
    <Pressable
      testID={testID}
      accessibilityRole="link"
      accessibilityLabel={nameOf(who)}
      hitSlop={slop}
      onPress={
        onPress ??
        (() => {
          if (!href) return;
          onOpen?.();
          router.push(href);
        })
      }
      onLongPress={onLongPress}
    >
      {face}
    </Pressable>
  );
}
