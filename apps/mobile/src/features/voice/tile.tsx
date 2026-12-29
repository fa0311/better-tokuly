import type { common } from "@tokuly/api";
import { MicOff } from "lucide-react-native";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { UserFace, UserName } from "#/components/identity";
import { useTheme } from "#/lib/theme";

/**
 * Somebody who talks, in every voice room: their picture or their face, lit while they are heard, and
 * their name with whether they are muted.
 */
export function VoiceTile({
  testID = "voice-tile",
  user,
  name,
  you,
  speaking,
  mic,
  waiting,
  note,
  picture,
  mark,
  face = "lg",
  label,
  onOpen,
  className = "",
}: {
  testID?: string;
  user: common.UserSummary | undefined;
  /** In place of their own name: whose screen it is, who the server has not named. */
  name?: string;
  you?: boolean;
  speaking?: boolean;
  /** Their microphone, where the connection tells. */
  mic?: "on" | "off";
  /** Not here yet. */
  waiting?: boolean;
  /** After the name: what they are waited for. */
  note?: string;
  /** Drawn in place of the face. */
  picture?: ReactNode;
  /** What they are in this room. */
  mark?: ReactNode;
  face?: "md" | "lg" | "xl";
  /** For a tile that opens something: what a screen reader calls it. */
  label?: string;
  onOpen?(): void;
  /** Its size and shape, which the room gives. */
  className?: string;
}) {
  const { t } = useTranslation("voice");
  const { colors } = useTheme();
  const said = name || (you ? t("screen.you") : "");
  return (
    <Pressable
      testID={testID}
      accessible={onOpen ? undefined : false}
      disabled={!onOpen}
      onPress={onOpen}
      {...(onOpen && {
        accessibilityRole: "button" as const,
        accessibilityLabel: label,
        accessibilityState: { selected: speaking },
      })}
      className={`items-center justify-center overflow-hidden rounded-3xl bg-[#2d274c] ${waiting ? "opacity-60" : ""} ${className}`}
    >
      {picture ??
        (user && (
          // On a small tile the face stands over the name; a large one has room for both.
          <View className={face === "xl" ? "" : "mb-6"}>
            <UserFace link={false} user={user} size={face} outlined />
          </View>
        ))}
      {/* Over the picture: a border of the tile itself would lie under it. */}
      {speaking && (
        <View pointerEvents="none" className="absolute inset-0 rounded-3xl border-4 border-lime" />
      )}
      {mark && <View className="absolute top-1.5 left-1.5 max-w-[90%]">{mark}</View>}
      <View className="absolute bottom-1.5 left-1.5 max-w-[90%] flex-row items-center gap-1 rounded-full bg-black/55 px-2.5 py-1">
        {mic === "off" && (
          <View accessibilityLabel={t("screen.muted")}>
            <MicOff size={14} color={colors.live} />
          </View>
        )}
        {said ? (
          <Text numberOfLines={1} className="shrink text-xs font-bold text-white">
            {note ? `${said} · ${note}` : said}
          </Text>
        ) : (
          <>
            <UserName link={false} user={user} size="xs" className="shrink font-bold text-white" />
            {note && (
              <Text numberOfLines={1} className="text-xs font-bold text-white/70">
                · {note}
              </Text>
            )}
          </>
        )}
      </View>
    </Pressable>
  );
}
