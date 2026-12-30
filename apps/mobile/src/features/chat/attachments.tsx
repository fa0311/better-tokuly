import { media } from "@tokuly/api";
import { isVisual, TILES_GAP, TILES_WIDTH, tileColumns, visualBox } from "@tokuly/core/chat";
import type { SealedIn } from "@tokuly/secret-talk/drawn";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { MediaViewer } from "#/features/media/viewer";
import type { MediaSaid } from "#/features/media/viewer-actions";
import { useLayout } from "#/lib/layout";
import { FileRow, isVideo, type TileProps, VisualTile, VoicePlayer } from "./attachment-parts";
import { SecretFile, SecretTile, SecretViewer, SecretVoice } from "./secret/files";

/** How a message's attachments are drawn: pictures and videos as tiles, a voice message, files. */

const isAudio = (attachment: media.Attachment) => attachment.kind === media.AssetKind.AUDIO;

/** What a message's bubble has of the width of its line, and its own room at the sides. */
const LINE_SIDES = 24;
const FACE_COLUMN = 40;
const BUBBLE_SHARE = 0.8;
const BUBBLE_SIDES = 28;

/** Pictures and videos side by side: each opens the viewer at itself, among the others of the message. */
function Visuals({
  attachments,
  mine,
  caption,
  onLongPress,
  sealed,
  bare,
}: {
  attachments: media.Attachment[];
  mine: boolean;
  caption: string;
  onLongPress?(): void;
  sealed: SealedIn | undefined;
  bare: boolean;
}) {
  const layout = useLayout();
  const { t } = useTranslation("chat");
  const { t: tn } = useTranslation("notes");
  const [shown, setShown] = useState<number>();
  const visuals = attachments.filter(isVisual);
  if (visuals.length === 0) return null;
  const said: MediaSaid = { from: "message", mine };
  const single = visuals.length === 1;
  // Counted here and not left to the layout: a row that wraps takes all the width there is, and the
  // pictures of an own message would hang in its middle.
  const room =
    Math.floor((layout.width - LINE_SIDES - (mine ? 0 : FACE_COLUMN)) * BUBBLE_SHARE) -
    (bare ? 0 : BUBBLE_SIDES);
  const box = visualBox(visuals[0]!);
  const columns = tileColumns(visuals.length);
  const width = Math.min(room, single ? box.width : TILES_WIDTH);
  const side = single ? width : Math.floor((width - TILES_GAP * (columns - 1)) / columns);
  const viewer = {
    attachments: visuals,
    index: shown,
    said: () => said,
    mine,
    caption: () => caption,
    onClose: () => setShown(undefined),
  };
  return (
    <View
      className={`flex-row flex-wrap ${mine ? "justify-end" : ""}`}
      style={{
        width,
        gap: TILES_GAP,
        borderRadius: 16,
        overflow: "hidden",
      }}
    >
      {visuals.map((attachment, index) => {
        const tile: TileProps = {
          attachment,
          mine,
          single,
          width: side,
          height: single ? side / box.ratio : side,
          label: isVideo(attachment)
            ? t("media.openVideo")
            : tn("media.open", { index: index + 1, count: visuals.length }),
          onPress: () => setShown(index),
          onLongPress,
        };
        const key = attachment.assetId || `${index}`;
        return sealed ? (
          <SecretTile key={key} sealed={sealed} {...tile} />
        ) : (
          <VisualTile key={key} {...tile} />
        );
      })}
      {sealed ? <SecretViewer sealed={sealed} {...viewer} /> : <MediaViewer {...viewer} />}
    </View>
  );
}

/** Everything a message carries, in the order a person reads it: what is seen, what is heard, what is kept. */
export function Attachments({
  attachments,
  mine,
  caption,
  onLongPress,
  secretIn,
  bare,
}: {
  attachments: media.Attachment[];
  mine: boolean;
  /** Who sent them and with which words: said under one that fills the screen. */
  caption: string;
  /** Opens the message's menu. */
  onLongPress?(): void;
  /** The message of a secret talk they are in: this phone opens them itself. */
  secretIn?: SealedIn;
  /** They stand without a bubble around them. */
  bare: boolean;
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
        onLongPress={onLongPress}
        sealed={sealed}
        bare={bare}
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
