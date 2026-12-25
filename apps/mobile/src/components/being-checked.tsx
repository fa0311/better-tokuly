import type { common } from "@tokuly/api";
import { Image, type ImageProps } from "expo-image";
import { Clock3 } from "lucide-react-native";
import type { ReactElement } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Text, View } from "react-native";
import { useHeldAccount, useHeldChannel } from "#/components/identity";
import { useTheme } from "#/lib/theme";
import { useOwnPicture, useTakesLong } from "#/lib/withheld";
import { UserFace, type UserFaceProps } from "./identity";

/** How far an upload is: its bytes, its processing, and the check before others may see it. */
export type UploadStage = "uploading" | "processing" | "checking";

/**
 * Stands in the box of the viewer's own picture while the server withholds it
 * (`useOwnPicture`). It says the same whatever the reason. `wide` where the
 * box has room for a line more (from about 240 points).
 */
export function BeingChecked({
  wide = false,
  onDark = false,
}: {
  wide?: boolean;
  /** In the full-screen viewer: no box of its own on the black. */
  onDark?: boolean;
}) {
  const { t } = useTranslation("media");
  const { colors } = useTheme();
  const ink = onDark ? "text-white" : "text-ink-soft";
  return (
    <View
      testID="being-checked"
      pointerEvents="none"
      accessible
      accessibilityLabel={`${t("check.short")} ${t("check.hidden")}`}
      className={`absolute inset-0 items-center justify-center gap-1 overflow-hidden p-1 ${onDark ? "" : "bg-surface-3"}`}
    >
      <Clock3 size={wide ? 24 : 16} color={onDark ? "#ffffff" : colors["ink-soft"]} />
      <Text className={`text-center font-black ${wide ? "text-sm" : "text-xs"} ${ink}`}>
        {t("check.short")}
      </Text>
      {wide && (
        <Text className={`max-w-64 text-center text-xs font-bold ${ink}`}>{t("check.hidden")}</Text>
      )}
    </View>
  );
}

/** An `Image` of an upload, or `checked` in its place while the server withholds it from its owner. */
export function OwnPicture({
  image,
  mine,
  checked = <BeingChecked />,
  ...props
}: ImageProps & {
  image: common.Image | undefined;
  /** The viewer uploaded it. Nobody else is told that it is withheld. */
  mine: boolean;
  checked?: ReactElement;
}) {
  const { withheld, onError } = useOwnPicture(image, mine);
  return withheld ? checked : <Image {...props} onError={onError} />;
}

/**
 * Lies over the preview of a picked picture or video until it can be used:
 * how much is up, then that it is processed, then that it is being checked,
 * and after a while that this takes longer than usual.
 */
export function UploadVeil({
  stage,
  progress = 0,
}: {
  stage: UploadStage;
  /** 0..1 while the bytes go up. */
  progress?: number;
}) {
  const { t } = useTranslation("media");
  const long = useTakesLong(stage === "checking");
  const words =
    stage === "uploading"
      ? `${Math.round(progress * 100)}%`
      : stage === "processing"
        ? t("check.processing")
        : t(long ? "check.long" : "check.short");
  return (
    <View
      testID={`upload-veil-${stage}`}
      accessible
      accessibilityLiveRegion={stage === "uploading" ? "none" : "polite"}
      accessibilityLabel={stage === "uploading" ? t("check.uploading", { percent: words }) : words}
      className="absolute inset-0 items-center justify-center gap-1 bg-black/55 px-1"
    >
      <ActivityIndicator color="#ffffff" />
      <Text
        className={`text-center font-black text-white ${long ? "text-[10px] leading-3" : "text-xs"}`}
      >
        {words}
      </Text>
    </View>
  );
}

/**
 * The viewer's own face (or their channel's) where its picture is looked at closely (their profile, its settings): it
 * says that the picture is being checked instead of falling back to the initial.
 */
export function OwnFace({
  user: given,
  channel: givenChannel,
  mine = true,
  over,
  ...props
}: Omit<UserFaceProps, "user" | "channel" | "onPictureError"> & {
  user?: common.UserSummary;
  channel?: common.ChannelSummary;
  /** False on somebody else's profile: only a face. */
  mine?: boolean;
}) {
  const user = useHeldAccount(given);
  const channel = useHeldChannel(givenChannel);
  const { withheld, onError } = useOwnPicture(channel ? channel.icon : user?.avatar, mine);
  return (
    <UserFace
      // Shown again, its picture is read again.
      key={String(withheld)}
      {...props}
      user={user}
      channel={channel}
      onPictureError={onError}
      over={over ?? (withheld && <BeingChecked />)}
    />
  );
}

/**
 * Whom the post being written is for, where that is people its author did not
 * choose: "fixed" where it always is (a channel, a community), "chosen" where
 * the author may pick friends instead.
 */
export type ForEveryone = "fixed" | "chosen";

/**
 * Lies over the foot of a picked picture that can only go to chosen people
 * (`chosenPeopleOnly`), while the post is for everyone.
 */
export function NotForEveryone({ everyone }: { everyone: ForEveryone }) {
  const { t } = useTranslation("media");
  return (
    <View
      testID="not-for-everyone"
      pointerEvents="none"
      accessible
      accessibilityLiveRegion="polite"
      className="absolute inset-x-0 bottom-0 bg-black/70 px-1.5 py-1"
    >
      <Text className="text-[10px] font-bold leading-3 text-white">
        {t(everyone === "chosen" ? "check.everyoneOrFriends" : "check.everyone")}
      </Text>
    </View>
  );
}
