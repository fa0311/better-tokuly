import { useQueryClient } from "@tanstack/react-query";
import { media, type video, video as videoApi } from "@tokuly/api";
import { patchVideoEverywhere, videoKeys } from "@tokuly/core/video";
import { Image } from "expo-image";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import { useVideoPlayer, VideoView } from "expo-video";
import { Camera, ImagePlus, RotateCcw } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { BeingChecked, UploadVeil } from "#/components/being-checked";
import { Button } from "#/components/button";
import { Sheet } from "#/components/sheet";
import { toast } from "#/components/toast";
import { useAddMedia } from "#/features/media/add-media";
import { JPEG_QUALITY } from "#/features/media/prepare";
import { useUploadState } from "#/features/media/upload-stage";
import { currentAccount, isActive } from "#/features/session/account";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { pictureUrl } from "#/lib/picture";
import { useTheme } from "#/lib/theme";
import { uploadAndProcess } from "#/lib/upload";
import { useOwnPicture } from "#/lib/withheld";

/**
 * The picture a video is known by. It starts as a frame chosen by the
 * server; the creator can choose their own picture, or stop the video on a
 * moment they like and use that. Each choice is saved at once.
 */
export function ThumbnailField({
  video: item,
  videoKey,
}: {
  /** Not there yet while its file goes up: the room is kept. */
  video: video.Video | undefined;
  videoKey: string;
}) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const summary = item?.summary;
  const current = pictureUrl(summary?.thumbnail, 360);
  const { withheld, onError } = useOwnPicture(summary?.thumbnail, true);
  const upload = useUploadState();

  /** Uploads `image` as the thumbnail, or — with `null` — goes back to the automatic one. */
  const change = async (image: { uri: string; name: string; type: string } | null) => {
    const account = currentAccount();
    if (!account || !summary || busy) return;
    if (!image) upload.process();
    setBusy(true);
    try {
      const assetId = image
        ? (
            await uploadAndProcess(image, {
              purpose: media.AssetPurpose.THUMBNAIL,
              api: account.api,
              ...upload.begin(),
            })
          ).id
        : "";
      const updated = (
        await account.api
          .service(videoApi.VideoService)
          .updateVideo({ videoId: summary.id, thumbnailAssetId: assetId })
      ).video;
      if (!isActive(account)) return;
      if (updated) {
        queryClient.setQueryData(videoKeys.video(videoKey), updated);
        const next = updated.summary;
        if (next) patchVideoEverywhere(queryClient, next.id, () => next);
      }
      setPicking(false);
      toast.success(image ? t("studio.thumbnail.saved") : t("studio.thumbnail.reset"));
    } catch (error) {
      if (isActive(account)) toast.error(errorMessage(error, { namespace: "video" }));
    } finally {
      setBusy(false);
    }
  };

  const adder = useAddMedia({
    rules: { kinds: ["image"], max: 1, aspect: 16 / 9 },
    onAdd: ([picked]) =>
      picked && void change({ uri: picked.uri, name: picked.name, type: picked.contentType }),
  });

  return (
    <View className="gap-3">
      <View
        testID="thumbnail-preview"
        className="aspect-video w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-line bg-surface-3"
      >
        {withheld ? (
          <BeingChecked wide />
        ) : current ? (
          <Image
            accessibilityLabel={t("studio.thumbnail.current")}
            source={{ uri: current }}
            onError={onError}
            contentFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <Text className="px-4 text-center text-sm font-bold text-ink-soft">
            {t("studio.thumbnail.pending")}
          </Text>
        )}
        {busy && <UploadVeil {...upload.state} />}
      </View>
      <View className="flex-row flex-wrap gap-2">
        <Button
          testID="thumbnail-upload"
          variant="secondary"
          size="sm"
          icon={<ImagePlus size={16} color={colors.ink} />}
          disabled={!item || busy}
          onPress={adder.openLibrary}
        >
          {t("studio.thumbnail.upload")}
        </Button>
        {/* There from the start, so that nothing moves when they can be used. */}
        <Button
          testID="thumbnail-pick"
          variant="secondary"
          size="sm"
          icon={<Camera size={16} color={colors.ink} />}
          disabled={!item?.playback || busy}
          onPress={() => setPicking(true)}
        >
          {t("studio.thumbnail.pick")}
        </Button>
        <Button
          testID="thumbnail-auto"
          variant="ghost"
          size="sm"
          icon={<RotateCcw size={16} color={colors.ink} />}
          disabled={!item?.studio?.hasCustomThumbnail || busy}
          onPress={() => void change(null)}
        >
          {t("studio.thumbnail.auto")}
        </Button>
      </View>
      {adder.node}
      {item?.playback && picking && (
        <FramePicker
          playback={item.playback}
          busy={busy}
          onUse={(frame) => void change(frame)}
          onClose={() => setPicking(false)}
        />
      )}
    </View>
  );
}

/** The video in a sheet: stop it on a moment and use that frame. */
function FramePicker({
  playback,
  busy,
  onUse,
  onClose,
}: {
  playback: NonNullable<video.Video["playback"]>;
  busy: boolean;
  onUse(frame: { uri: string; name: string; type: string }): void;
  onClose(): void;
}) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const [capturing, setCapturing] = useState(false);
  // The MP4 when there is one: a frame cannot be read out of every stream.
  const uri = mediaUrl(playback.mp4Url || playback.hlsUrl);
  const player = useVideoPlayer(uri ? { uri } : null);

  const capture = async () => {
    setCapturing(true);
    try {
      const [frame] = await player.generateThumbnailsAsync(player.currentTime);
      if (!frame) throw new Error("no frame to capture");
      const image = await ImageManipulator.manipulate(frame).renderAsync();
      const saved = await image.saveAsync({ format: SaveFormat.JPEG, compress: JPEG_QUALITY });
      onUse({ uri: saved.uri, name: "thumbnail.jpg", type: "image/jpeg" });
    } catch {
      toast.error(t("studio.thumbnail.captureFailed"));
    } finally {
      setCapturing(false);
    }
  };

  return (
    <Sheet visible onClose={onClose} testID="thumbnail-frame-sheet">
      <View className="gap-3 px-4 pb-4">
        <Text accessibilityRole="header" className="text-lg font-black text-ink">
          {t("studio.thumbnail.pickTitle")}
        </Text>
        <Text className="text-sm text-ink-soft">{t("studio.thumbnail.pickLead")}</Text>
        <View className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
          <VideoView
            player={player}
            style={{ width: "100%", height: "100%" }}
            nativeControls
            contentFit="contain"
          />
        </View>
        <View className="flex-row justify-end gap-2">
          <Button variant="ghost" onPress={onClose}>
            {t("actions.cancel")}
          </Button>
          <Button
            testID="thumbnail-use-frame"
            icon={<Camera size={16} color={colors["on-brand"]} />}
            loading={capturing || busy}
            onPress={() => void capture()}
          >
            {t("studio.thumbnail.useFrame")}
          </Button>
        </View>
      </View>
    </Sheet>
  );
}
