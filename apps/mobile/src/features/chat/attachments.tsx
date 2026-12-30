import { media } from "@tokuly/api";
import type { SealedIn } from "@tokuly/secret-talk/drawn";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import type { MediaSaid } from "#/features/media/viewer-actions";
import { PhotoViewer, VideoModal } from "#/features/notes/media";
import { FileRow, isVideo, type TileProps, VisualTile, VoicePlayer } from "./attachment-parts";
import { SecretFile, SecretTile, SecretViewer, SecretVoice } from "./secret/files";

/** How a message's attachments are drawn: pictures and videos as tiles, a voice message, files. */

const isAudio = (attachment: media.Attachment) => attachment.kind === media.AssetKind.AUDIO;

/** A picture, an animation or a video: what is drawn as a tile. */
export function isVisual(attachment: media.Attachment): boolean {
  return isVideo(attachment) || Boolean(attachment.image);
}

/**
 * How wide a message's pictures are together. The row says it itself: one that wraps takes all the
 * width there is, and the pictures of an own message would hang in its middle.
 */
const VISUALS_WIDTH = 220;
const VISUALS_GAP = 4;

/** Pictures and videos side by side: a picture opens the viewer, a video plays full screen. */
function Visuals({
  attachments,
  mine,
  caption,
  passing,
  onLongPress,
  sealed,
}: {
  attachments: media.Attachment[];
  mine: boolean;
  caption: string;
  passing: boolean;
  onLongPress?(): void;
  sealed: SealedIn | undefined;
}) {
  const { t } = useTranslation("chat");
  const { t: tn } = useTranslation("notes");
  const [photo, setPhoto] = useState<number>();
  const [video, setVideo] = useState<media.Attachment>();
  const visuals = attachments.filter(isVisual);
  if (visuals.length === 0) return null;
  const said: MediaSaid = { from: "message", mine, passing };
  const photos = visuals.filter((attachment) => !isVideo(attachment));
  const single = visuals.length === 1;
  const viewer = {
    photos,
    photo,
    video,
    said,
    mine,
    caption,
    onClose: () => {
      setPhoto(undefined);
      setVideo(undefined);
    },
  };
  return (
    <View
      className={`flex-row flex-wrap ${mine ? "justify-end" : ""}`}
      style={{ width: VISUALS_WIDTH, gap: VISUALS_GAP }}
    >
      {visuals.map((attachment, index) => {
        const tile: TileProps = {
          attachment,
          mine,
          single,
          width: single ? VISUALS_WIDTH : (VISUALS_WIDTH - VISUALS_GAP) / 2,
          label: isVideo(attachment)
            ? t("media.openVideo")
            : tn("media.open", { index: photos.indexOf(attachment) + 1, count: photos.length }),
          onPress: () =>
            isVideo(attachment) ? setVideo(attachment) : setPhoto(photos.indexOf(attachment)),
          onLongPress,
        };
        const key = attachment.assetId || `${index}`;
        return sealed ? (
          <SecretTile key={key} sealed={sealed} {...tile} />
        ) : (
          <VisualTile key={key} {...tile} />
        );
      })}
      {sealed ? (
        <SecretViewer sealed={sealed} {...viewer} />
      ) : (
        <>
          <PhotoViewer
            attachments={photos}
            index={photo}
            said={() => said}
            mine={mine}
            caption={() => caption}
            onClose={viewer.onClose}
          />
          {video && <VideoModal attachment={video} said={said} onClose={viewer.onClose} />}
        </>
      )}
    </View>
  );
}

/** Everything a message carries, in the order a person reads it: what is seen, what is heard, what is kept. */
export function Attachments({
  attachments,
  mine,
  caption,
  passing,
  onLongPress,
  secretIn,
}: {
  attachments: media.Attachment[];
  mine: boolean;
  /** Who sent them and with which words: said under a photo that fills the screen. */
  caption: string;
  /** They go away again by themselves (a POV answer nobody saved): nobody keeps them. */
  passing: boolean;
  /** Opens the message's menu. */
  onLongPress?(): void;
  /** The message of a secret talk they are in: this phone opens them itself. */
  secretIn?: SealedIn;
}) {
  if (attachments.length === 0) return null;
  // One on its way there shows the files on the phone, as they were picked.
  const sealed = attachments.some((attachment) => attachment.url) ? undefined : secretIn;
  const rest = attachments.filter((attachment) => !isVisual(attachment));
  return (
    <>
      <Visuals
        attachments={attachments}
        mine={mine}
        caption={caption}
        passing={passing}
        onLongPress={onLongPress}
        sealed={sealed}
      />
      {rest.map((attachment, index) => {
        const shared = { attachment, mine, onLongPress };
        const key = attachment.assetId || index;
        if (isAudio(attachment))
          return sealed ? (
            <SecretVoice key={key} sealed={sealed} {...shared} />
          ) : (
            <VoicePlayer key={key} {...shared} />
          );
        return sealed ? (
          <SecretFile key={key} sealed={sealed} {...shared} />
        ) : (
          <FileRow key={key} {...shared} />
        );
      })}
    </>
  );
}
