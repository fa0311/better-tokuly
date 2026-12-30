import { create, media } from "@tokuly/api";
import {
  type DrawnFile,
  drawnFile,
  fileOf,
  itemOf,
  previewOf,
  type SealedIn,
  withPicture,
} from "@tokuly/secret-talk/drawn";
import * as Sharing from "expo-sharing";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { fitContainer } from "react-native-zoom-toolkit";
import { FullScreenModal } from "#/components/full-screen-modal";
import { SystemBars } from "#/components/system-bars";
import { toast } from "#/components/toast";
import { keepFailure } from "#/features/media/keep";
import { type MediaSaid, ViewerControls } from "#/features/media/viewer-actions";
import { PhotoViewer, useFilmRoom, VideoModal, ViewerPhoto } from "#/features/notes/media";
import { currentAccount } from "#/features/session/account";
import { FileRow, type TileProps, VisualTile, VoicePlayer } from "../attachment-parts";
import { secretTalks, useSecret } from "./talk";

/**
 * The files of a secret talk's messages. The server has them encrypted, so none has an address in
 * its message: this phone gets, checks and opens each one while something shows it
 * (`SecretState.files`), and what is drawn meanwhile, or in place of one that cannot be shown,
 * takes the room the file has.
 */

interface Opened extends Pick<DrawnFile, "address" | "busy"> {
  /** What is said in place of a file that is not there. */
  problem?: string;
  /** Only where trying again may help. */
  retry?(): void;
}

/** A file of a message, opened while the component is there; none without `assetId`. */
function useSecretFile(sealed: SealedIn, assetId: string | undefined): Opened {
  const { t } = useTranslation("chat");
  const myId = currentAccount()?.userId;
  const { conversationId, id: messageId } = sealed;
  const file = useSecret((state) => fileOf(state, sealed, assetId));
  useEffect(() => {
    if (!assetId || !myId) return;
    const ref = { conversationId, messageId, assetId };
    void secretTalks.showFile(ref, myId).catch(() => {});
    return () => secretTalks.hideFile(ref);
  }, [conversationId, messageId, assetId, myId]);
  const { address, busy, problem, mayRetry } = drawnFile(file, assetId !== undefined);
  const again = () => {
    if (!assetId || !myId) return;
    const ref = { conversationId, messageId, assetId };
    void secretTalks.retryFile(ref, myId).catch(() => {});
  };
  return { address, busy, problem: problem && t(problem), retry: mayRetry ? again : undefined };
}

/** A photo or a video as a tile. */
export function SecretTile({ sealed, ...tile }: TileProps & { sealed: SealedIn }) {
  const item = useSecret((state) => itemOf(state, sealed, tile.attachment.assetId));
  const picture = useSecretFile(sealed, previewOf(item));
  return (
    <VisualTile
      {...tile}
      attachment={withPicture(tile.attachment, picture.address)}
      busy={picture.busy}
      problem={picture.problem}
      onPress={picture.problem ? picture.retry : tile.onPress}
      memoryOnly
    />
  );
}

interface Row {
  sealed: SealedIn;
  attachment: media.Attachment;
  mine: boolean;
  onLongPress?(): void;
}

/** A voice message; it is opened when it is played. */
export function SecretVoice({ sealed, attachment, mine, onLongPress }: Row) {
  const [wanted, setWanted] = useState(false);
  const file = useSecretFile(sealed, wanted ? attachment.assetId : undefined);
  return (
    <VoicePlayer
      attachment={{ ...attachment, url: file.address }}
      mine={mine}
      onLongPress={onLongPress}
      opened={{ ...file, open: () => setWanted(true) }}
    />
  );
}

/** A file: a tap brings it here and hands it to the system, to open or to keep. */
export function SecretFile({ sealed, attachment, mine, onLongPress }: Row) {
  const [asked, setAsked] = useState(0);
  // Once asked for it stays while the row does: the app it was handed to may still read it.
  const file = useSecretFile(sealed, asked > 0 ? attachment.assetId : undefined);
  const { address } = file;
  const { contentType } = attachment;
  useEffect(() => {
    if (asked === 0 || !address) return;
    Sharing.shareAsync(address, { mimeType: contentType }).catch((error: unknown) =>
      toast.error(keepFailure(error)),
    );
  }, [asked, address, contentType]);
  return (
    <FileRow
      attachment={attachment}
      mine={mine}
      onLongPress={onLongPress}
      opened={{ ...file, open: () => setAsked((count) => count + 1) }}
    />
  );
}

/** The photos of a message full screen, or its video; each is opened as it comes into view. */
export function SecretViewer({
  sealed,
  photos,
  photo,
  video,
  said,
  mine,
  caption,
  onClose,
}: {
  sealed: SealedIn;
  photos: media.Attachment[];
  photo: number | undefined;
  video: media.Attachment | undefined;
  said: MediaSaid;
  mine: boolean;
  caption: string;
  onClose(): void;
}) {
  const { t } = useTranslation("chat");
  const files = useSecret((state) => state.files);
  const opened = photos.map((attachment) => {
    const file = files[`${sealed.id}/${attachment.assetId}`];
    return { ...attachment, url: file?.state === "shown" ? file.address : "" };
  });
  return (
    <>
      <PhotoViewer
        attachments={opened}
        index={photo}
        said={() => said}
        note={t("secret.leaves")}
        mine={mine}
        caption={() => caption}
        onClose={onClose}
        drawn={(attachment) => <SecretPhoto sealed={sealed} attachment={attachment} mine={mine} />}
      />
      {video && <SecretVideo sealed={sealed} attachment={video} said={said} onClose={onClose} />}
    </>
  );
}

/** One photo of the viewer: its preview at the size it has, then itself. */
function SecretPhoto({ sealed, attachment, mine }: Row) {
  const item = useSecret((state) => itemOf(state, sealed, attachment.assetId));
  const preview = useSecretFile(sealed, previewOf(item));
  const file = useSecretFile(sealed, attachment.assetId);
  const url = file.address || preview.address;
  return (
    <View>
      <ViewerPhoto attachment={withPicture(attachment, url)} mine={mine} memoryOnly />
      {!file.address && <Waiting file={file} />}
    </View>
  );
}

function SecretVideo({
  sealed,
  attachment,
  said,
  onClose,
}: {
  sealed: SealedIn;
  attachment: media.Attachment;
  said: MediaSaid;
  onClose(): void;
}) {
  const { t } = useTranslation("chat");
  const note = t("secret.leaves");
  const item = useSecret((state) => itemOf(state, sealed, attachment.assetId));
  const poster = useSecretFile(sealed, item?.preview?.url);
  const file = useSecretFile(sealed, attachment.assetId);
  const { style, room } = useFilmRoom();
  const { video } = attachment;
  if (file.address && video)
    return (
      <VideoModal
        attachment={{ ...attachment, video: { ...video, mp4Url: file.address } }}
        said={said}
        note={note}
        onClose={onClose}
      />
    );
  const ratio = video?.width && video.height ? video.width / video.height : 16 / 9;
  return (
    <FullScreenModal visible animation="fade" onClose={onClose}>
      <View
        testID="film-waits"
        className="flex-1 items-center justify-center bg-black"
        style={style}
      >
        <SystemBars on="dark" />
        <View style={fitContainer(ratio, room)}>
          {poster.address !== "" && (
            <ViewerPhoto
              attachment={create(media.AttachmentSchema, {
                image: { url: poster.address, width: video?.width, height: video?.height },
              })}
              mine={false}
              memoryOnly
            />
          )}
          <Waiting file={file} />
        </View>
        <ViewerControls note={note} onClose={onClose} />
      </View>
    </FullScreenModal>
  );
}

/** Over a preview: that the file itself is on its way, or why it is not. */
function Waiting({ file }: { file: Opened }) {
  return (
    <View testID="media-waiting" className="absolute inset-0 items-center justify-center">
      <Pressable
        accessibilityRole={file.retry ? "button" : undefined}
        disabled={!file.retry}
        onPress={file.retry}
        className="rounded-full bg-black/60 px-4 py-2"
      >
        {file.problem ? (
          <Text className="text-sm font-bold text-white">{file.problem}</Text>
        ) : (
          <ActivityIndicator color="#ffffff" />
        )}
      </Pressable>
    </View>
  );
}
