import { personaColor } from "@tokuly/core/identity";
import { Image } from "expo-image";
import { router } from "expo-router";
import { type ReactNode, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { pictureUrl } from "#/lib/picture";
import { sticker, useTheme } from "#/lib/theme";
import { useIdentity, useNameOf } from "./held";
import { type IdentityProps, profileHref } from "./identity";
import { faceRadius, initialColors, initialOf } from "./tint";

/** How wide each size of face is, for what stands in a face's place (a group's emoji). */
export const FACE_PIXELS = { xs: 24, sm: 32, md: 44, lg: 64, xl: 96 } as const;
export type FaceSize = keyof typeof FACE_PIXELS;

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
  testID?: string;
  /** Lies over the picture, in its shape: how its upload is, or that it is being checked. */
  over?: ReactNode;
  /** The picture did not load (the initial is shown). */
  onPictureError?: () => void;
}

/** What a face shows, in any shape: the picture, or the initial or the persona's emoji on its colour. */
function Picture({
  identity,
  width,
  height,
  radius = 0,
  outlined,
  over,
  onPictureError,
}: {
  identity: ReturnType<typeof useIdentity>;
  width: number;
  height: number;
  radius?: number;
} & Pick<UserFaceProps, "outlined" | "over" | "onPictureError">) {
  const { colors } = useTheme();
  const letters = Math.min(width, height);
  const deleted = identity?.deleted ?? false;
  const name = identity?.name || "?";
  const persona = identity?.persona;
  // The smallest stored variant that covers the face on a 3x screen; the initial when the
  // picture does not load, as on the web.
  const picked = pictureUrl(identity?.image, Math.max(width, height));
  const [failed, setFailed] = useState<string>();
  const url = picked === failed ? undefined : picked;
  const tint = initialColors(identity?.id || name, colors);
  return (
    <View
      className={`items-center justify-center overflow-hidden ${
        persona ? "" : url ? "bg-surface-2" : deleted ? "bg-surface-3" : ""
      }`}
      style={[
        { width, height, borderRadius: radius },
        // Only when there is one: an `undefined` here would still replace the class's colour.
        url && identity?.image?.dominantColor
          ? { backgroundColor: identity.image.dominantColor }
          : null,
        persona ? { backgroundColor: personaColor(persona.color) } : null,
        persona || url || deleted ? null : { backgroundColor: tint.fill },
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
          className="font-black"
          style={{
            fontSize: Math.round(letters * (persona ? 0.55 : 0.42)),
            color: deleted ? colors["ink-faint"] : tint.ink,
          }}
        >
          {persona?.emoji ?? (deleted ? "?" : initialOf(name))}
        </Text>
      )}
      {over}
    </View>
  );
}

/** Two to four faces in the place of one, in one ink outline: a group without a picture of its own. */
export function FaceTiles({ people, size = "md" }: { people: IdentityProps[]; size?: FaceSize }) {
  const { colors } = useTheme();
  const pixels = FACE_PIXELS[size];
  const outline = sticker(colors, "sm");
  const inside = pixels - 2 * outline.borderWidth;
  const half = (inside - 1) / 2;
  // Two stand side by side; of three, the first takes the whole left half.
  const columns =
    people.length < 4
      ? [people.slice(0, 1), people.slice(1)]
      : [people.filter((_, index) => index % 2 === 0), people.filter((_, index) => index % 2)];
  return (
    <View
      testID="face-tiles"
      className="flex-row overflow-hidden"
      style={[
        {
          width: pixels,
          height: pixels,
          borderRadius: faceRadius(pixels),
          backgroundColor: colors.ink,
          gap: 1,
        },
        outline,
      ]}
    >
      {columns.map((column, side) => (
        <View key={side} style={{ gap: 1 }}>
          {column.map((who, index) => (
            <Tile key={index} who={who} width={half} height={column.length === 1 ? inside : half} />
          ))}
        </View>
      ))}
    </View>
  );
}

function Tile({ who, width, height }: { who: IdentityProps; width: number; height: number }) {
  return <Picture identity={useIdentity(who)} width={width} height={height} />;
}

/**
 * A person's or a channel's face: a rounded square, like the original Tokuly map marker, falling
 * back to the initial on a colour derived from the ID. A tap opens the profile or the channel. A
 * persona of an anonymous group is an emoji on its colour, and nothing opens.
 */
export function UserFace({
  size = "md",
  outlined,
  online,
  link = true,
  onPress,
  onLongPress,
  testID,
  over,
  onPictureError,
  ...who
}: UserFaceProps) {
  const nameOf = useNameOf();
  const identity = useIdentity(who);
  const pixels = FACE_PIXELS[size];
  const face = (
    <View style={{ width: pixels, height: pixels }} testID={link ? undefined : testID}>
      <Picture
        identity={identity}
        width={pixels}
        height={pixels}
        radius={faceRadius(pixels)}
        outlined={outlined}
        over={over}
        onPictureError={onPictureError}
      />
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
          router.push(href);
        })
      }
      onLongPress={onLongPress}
    >
      {face}
    </Pressable>
  );
}
