import { useQueryClient } from "@tanstack/react-query";
import { type common, media, moments } from "@tokuly/api";
import {
  type MomentReactionChoice,
  momentKeys,
  REALMOJI_FACES,
  reactionBlocker,
  reactToMoment,
  realmojiGlyph,
  setMyReaction,
} from "@tokuly/core/moments";
import { MOMENTS_ANSWERS } from "@tokuly/core/moments/answers";
import { randomUUID } from "expo-crypto";
import { Image } from "expo-image";
import { Sticker } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { FullScreenModal } from "#/components/full-screen-modal";
import { UserFace } from "#/components/identity";
import { NotRead } from "#/components/page";
import { SeeAll } from "#/components/see-all";
import { toast } from "#/components/toast";
import { CameraScreen } from "#/features/media/camera-screen";
import { pickFromLibrary } from "#/features/media/pick";
import type { LocalMedia } from "#/features/media/posts";
import { type UploadState, uploadFile } from "#/features/media/upload";
import {
  type Account,
  AccountChanged,
  currentAccount,
  ensureActive,
} from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { StampPicker } from "#/features/stamps/picker";
import { StampImage } from "#/features/stamps/stamp-image";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { forgetFiles, keepFile } from "#/platform/transfer";
import { reactionClient, useMomentRealmojis } from "./data";

/** The `realmoji.*` string of each face. */
export const FACE_KEYS: Record<moments.RealmojiEmoji, string> = {
  [moments.RealmojiEmoji.UNSPECIFIED]: "",
  [moments.RealmojiEmoji.THUMBS_UP]: "thumbsUp",
  [moments.RealmojiEmoji.SMILE]: "smile",
  [moments.RealmojiEmoji.SURPRISED]: "surprised",
  [moments.RealmojiEmoji.HEART_EYES]: "heartEyes",
  [moments.RealmojiEmoji.LAUGHING]: "laughing",
  [moments.RealmojiEmoji.INSTANT]: "instant",
};

const CHOICES = [...REALMOJI_FACES, moments.RealmojiEmoji.INSTANT];

/** How large a face of the strip is. */
export const STRIP_FACE = 36;

/** The newest selfie reaction faces and the total reaction count for a Moment. */
export function MomentReactionStrip({
  moment,
  onPress,
}: {
  moment: moments.Moment;
  onPress?: () => void;
}) {
  const { t } = useTranslation("moments");
  if (moment.reactionCount === 0) return null;
  const label = t("card.reactions", { count: moment.reactionCount });
  const reactions = moment.reactions.slice(0, 5);
  const contents = (
    <>
      <View className="relative">
        <View className="flex-row">
          {reactions.map((reaction, index) => (
            <MomentReactionFace
              key={reaction.user?.id ?? reaction.id}
              reaction={reaction}
              index={index}
              showBadge={false}
            />
          ))}
        </View>
        <View pointerEvents="none" className="absolute inset-0">
          {reactions.map((reaction, index) => (
            <ReactionFaceBadge
              key={reaction.user?.id ?? reaction.id}
              reaction={reaction}
              index={index}
            />
          ))}
        </View>
      </View>
      <Text className="text-xs font-bold text-ink-soft">{label}</Text>
    </>
  );

  if (onPress) {
    return (
      <View className="flex-row items-center justify-between gap-2">
        <Pressable
          testID="moment-reactions-open"
          accessibilityRole="button"
          accessibilityLabel={t("reactions.open", { count: moment.reactionCount })}
          onPress={onPress}
          className="shrink flex-row items-center gap-2"
        >
          {contents}
        </Pressable>
        <SeeAll testID="moment-reactions-all" onPress={onPress} />
      </View>
    );
  }

  return (
    <View accessibilityLabel={label} className="flex-row items-center gap-2">
      {contents}
    </View>
  );
}

export function MomentReactionFace({
  reaction,
  index,
  size = STRIP_FACE,
  showBadge = true,
}: {
  reaction: moments.MomentReaction;
  index?: number;
  size?: number;
  showBadge?: boolean;
}) {
  const value = reaction.reaction;
  const imageUrl = value.case === "realmoji" ? mediaUrl(value.value.image?.url) : undefined;
  return (
    <View
      style={{ marginLeft: index === undefined || index === 0 ? 0 : -6, width: size, height: size }}
      className="relative items-center justify-center"
    >
      <View className="absolute inset-0 items-center justify-center overflow-hidden rounded-full border-2 border-surface bg-surface-2">
        {value.case === "stamp" ? (
          <StampImage stamp={value.value} size={size - 6} />
        ) : imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            contentFit="cover"
            style={{ width: size, height: size }}
          />
        ) : (
          <UserFace link={false} user={reaction.user} size={size > STRIP_FACE ? "md" : "sm"} />
        )}
      </View>
      {showBadge ? <ReactionFaceBadge reaction={reaction} /> : null}
    </View>
  );
}

function ReactionFaceBadge({
  reaction,
  index,
}: {
  reaction: moments.MomentReaction;
  index?: number;
}) {
  const value = reaction.reaction;
  if (value.case !== "realmoji") return null;

  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: index === undefined ? undefined : index * 30,
        right: index === undefined ? -2 : undefined,
        top: 0,
        width: 36,
        height: 36,
      }}
    >
      <Text className="absolute -right-0.5 -bottom-1 text-xs">
        {realmojiGlyph(value.value.emoji)}
      </Text>
    </View>
  );
}

/** Reacts to an unlocked friend's Moment with a saved face or a selfie taken now. */
export function MomentReactionPicker({ moment }: { moment: moments.Moment }) {
  const { t } = useTranslation("moments");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const me = useMe();
  const library = useMomentRealmojis();
  const [taking, setTaking] = useState<moments.RealmojiEmoji | null>(null);
  const [stampPickerVisible, setStampPickerVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const draftId = useRef(randomUUID()).current;
  const accountAtCapture = currentAccount();
  const mine = moment.myReaction?.reaction;
  const pictures = new Map(library.data?.map((entry) => [entry.emoji, entry.image]));
  const blocker = reactionBlocker(moment);

  useEffect(
    () => () => {
      controller.current?.abort();
      forgetFiles(draftId);
    },
    [draftId],
  );

  const runForAccount = async (
    account: Account | null,
    work: (account: Account, signal: AbortSignal) => Promise<void>,
  ) => {
    if (!account || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    const abort = new AbortController();
    controller.current = abort;
    try {
      ensureActive(account);
      await work(account, abort.signal);
    } catch (error) {
      if (!(error instanceof AccountChanged) && !abort.signal.aborted) {
        toast.error(errorMessage(error));
      }
    } finally {
      controller.current = null;
      busyRef.current = false;
      setBusy(false);
    }
  };

  /** What needs no selfie shows at the tap, and goes on when the screen is left. */
  const react = (choice?: MomentReactionChoice) =>
    void reactToMoment(queryClient, reactionClient, moment, choice, me?.user, asAccount).catch(
      (error: unknown) => toast.error(errorMessage(error)),
    );

  const uploadAndReact = async (
    account: Account,
    signal: AbortSignal,
    emoji: moments.RealmojiEmoji,
    file: LocalMedia,
  ) => {
    try {
      const filename = file.name.split(/[\\/]/).pop() || "photo.jpg";
      const name = `realmoji-${emoji}-${filename}`;
      const kept = await keepFile(draftId, file.uri, name);
      ensureActive(account);
      const start: UploadState = {
        uri: kept.uri,
        name,
        contentType: file.contentType,
        size: kept.size,
      };
      const asset = await uploadFile(account, media.AssetPurpose.REALMOJI, start, {
        until: "ready",
        signal,
        save: () => {},
        onProgress: () => {},
      });
      ensureActive(account);
      if (emoji !== moments.RealmojiEmoji.INSTANT) {
        await account.api
          .service(moments.MomentReactionService)
          .setRealmoji({ emoji, assetId: asset.id }, { signal });
        ensureActive(account);
        void queryClient.invalidateQueries({ queryKey: momentKeys.realmojis });
      }
      const { reaction } = await account.api.service(moments.MomentReactionService).react(
        {
          momentId: moment.id,
          reaction: { case: "realmoji", value: emoji },
          assetId: emoji === moments.RealmojiEmoji.INSTANT ? asset.id : undefined,
        },
        { signal },
      );
      ensureActive(account);
      setMyReaction(queryClient, moment.id, reaction);
    } finally {
      forgetFiles(draftId);
    }
  };

  const faceKnown = (emoji: moments.RealmojiEmoji) =>
    library.data !== undefined || emoji === moments.RealmojiEmoji.INSTANT;
  const chooseFace = (emoji: moments.RealmojiEmoji) => {
    // A face kept in the library is taken anew only when it is known that there is none.
    if (busy || !faceKnown(emoji)) return;
    if (mine?.case === "realmoji" && mine.value.emoji === emoji) return react();
    if (emoji === moments.RealmojiEmoji.INSTANT || !pictures.has(emoji)) {
      if (emoji !== moments.RealmojiEmoji.INSTANT) say(MOMENTS_ANSWERS, "react.needSelfie");
      setTaking(emoji);
      return;
    }
    react({ case: "realmoji", value: emoji, image: pictures.get(emoji) });
  };

  const chooseStamp = (stamp: common.StampRef) => {
    if (busy) return;
    react(
      mine?.case === "stamp" && mine.value.id === stamp.id
        ? undefined
        : { case: "stamp", value: stamp },
    );
  };

  const pickSelfie = async (emoji: moments.RealmojiEmoji) => {
    const account = currentAccount();
    if (!account) return;
    try {
      // The library, as everywhere; the realmoji keeps its own camera.
      const result = await pickFromLibrary({ kinds: ["images"], limit: 1, edge: 1024 });
      ensureActive(account);
      if (!result) return;
      const file = result.media[0];
      if (!file) return;
      void runForAccount(account, (active, signal) => uploadAndReact(active, signal, emoji, file));
    } catch (error) {
      if (!(error instanceof AccountChanged)) say(MOMENTS_ANSWERS, "composer.captureFailed");
    }
  };

  if (blocker) return null;

  return (
    <View className="gap-2">
      {/* Seven in one row, smaller where it is narrow. */}
      <View
        className="flex-row items-start gap-1.5"
        accessibilityLabel={t("react.label")}
        accessibilityState={{ busy }}
      >
        {CHOICES.map((emoji) => {
          const image = pictures.get(emoji);
          const imageSource = image?.url ? mediaUrl(image.url) : undefined;
          const chosen = mine?.case === "realmoji" && mine.value.emoji === emoji;
          const label = `${realmojiGlyph(emoji)} ${t(`realmoji.${FACE_KEYS[emoji]}`)}`;
          return (
            <Pressable
              key={emoji}
              testID={`moment-react-${emoji}`}
              accessibilityRole="button"
              accessibilityLabel={label}
              accessibilityState={{ selected: chosen, disabled: busy || !faceKnown(emoji) }}
              disabled={busy || !faceKnown(emoji)}
              onPress={() => chooseFace(emoji)}
              className={`aspect-square max-w-12 min-w-0 flex-1 items-center justify-center overflow-hidden rounded-full border-2 bg-surface-2 ${chosen ? "border-brand" : "border-line"}`}
            >
              {imageSource ? (
                <>
                  <Image
                    source={{ uri: imageSource }}
                    contentFit="cover"
                    style={{ width: "100%", height: "100%" }}
                  />
                  <Text className="absolute right-0 bottom-0 text-sm">{realmojiGlyph(emoji)}</Text>
                </>
              ) : (
                <Text className="text-xl">{realmojiGlyph(emoji)}</Text>
              )}
            </Pressable>
          );
        })}
        <Pressable
          testID="moment-react-stamp"
          accessibilityRole="button"
          accessibilityLabel={t("react.stamp")}
          accessibilityState={{ selected: mine?.case === "stamp", disabled: busy }}
          disabled={busy}
          onPress={() => setStampPickerVisible(true)}
          className={`aspect-square max-w-12 min-w-0 flex-1 items-center justify-center overflow-hidden rounded-full border-2 bg-surface-2 ${mine?.case === "stamp" ? "border-brand" : "border-line"}`}
        >
          {mine?.case === "stamp" ? (
            <StampImage stamp={mine.value} size={36} />
          ) : (
            <Sticker size={22} color={colors["ink-soft"]} />
          )}
        </Pressable>
      </View>
      {library.isLoadingError && <NotRead query={library} compact />}
      {/* It has its room before there is anything to take back: what is below stays. */}
      <View className="flex-row items-center gap-2">
        <Pressable
          testID="moment-react-remove"
          accessibilityRole="button"
          disabled={busy || !mine}
          importantForAccessibility={mine ? "auto" : "no-hide-descendants"}
          accessibilityElementsHidden={!mine}
          onPress={() => react()}
          className={`self-start rounded-full px-3 py-2 active:bg-surface-2 ${mine ? "" : "opacity-0"}`}
        >
          <Text className="text-sm font-bold text-ink-soft">{t("react.remove")}</Text>
        </Pressable>
        {/* A selfie on its way up. */}
        {busy && <ActivityIndicator accessibilityLabel={t("react.sending")} />}
      </View>
      <FullScreenModal visible={taking !== null} onClose={() => setTaking(null)}>
        {taking !== null && (
          <CameraScreen
            key={taking}
            limitSeconds={60}
            photos
            photoOnly
            initialPosition="front"
            photoOnlyHint={
              taking === moments.RealmojiEmoji.INSTANT
                ? t("selfie.leadInstant")
                : t("selfie.lead", {
                    face: `${realmojiGlyph(taking)} ${t(`realmoji.${FACE_KEYS[taking]}`)}`,
                  })
            }
            onCapture={(file) => {
              const emoji = taking;
              setTaking(null);
              if (emoji !== null)
                void runForAccount(accountAtCapture, (account, signal) =>
                  uploadAndReact(account, signal, emoji, file),
                );
            }}
            onChooseImage={() => {
              const emoji = taking;
              setTaking(null);
              if (emoji !== null) void pickSelfie(emoji);
            }}
            onClose={() => setTaking(null)}
          />
        )}
      </FullScreenModal>
      <StampPicker
        visible={stampPickerVisible}
        onPick={chooseStamp}
        onClose={() => setStampPickerVisible(false)}
      />
    </View>
  );
}
