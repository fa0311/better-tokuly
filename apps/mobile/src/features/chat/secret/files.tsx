import type { media } from "@tokuly/api";
import {
  type DrawnFile,
  drawnFile,
  fileOf,
  itemOf,
  previewOf,
  type SealedIn,
  withPicture,
} from "@tokuly/secret-talk/drawn";
import { Image } from "expo-image";
import * as Sharing from "expo-sharing";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { toast } from "#/components/toast";
import { keepFailure } from "#/features/media/keep";
import { Film, MediaViewer, ViewerPhoto, type ViewerProps } from "#/features/media/viewer";
import { currentAccount } from "#/features/session/account";
import { FileRow, isVideo, type TileProps, VisualTile, VoicePlayer } from "../attachment-parts";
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

/** The photos and videos of a message full screen; each is opened as it comes into view. */
export function SecretViewer({
  sealed,
  attachments,
  ...viewer
}: ViewerProps & { sealed: SealedIn }) {
  const { t } = useTranslation("chat");
  const files = useSecret((state) => state.files);
  const opened = attachments.map((attachment) => {
    const file = files[`${sealed.id}/${attachment.assetId}`];
    const url = file?.state === "shown" ? file.address : "";
    // What is saved and sent out is the film's own file.
    const video = attachment.video && { ...attachment.video, mp4Url: url };
    return { ...attachment, url, video };
  });
  return (
    <MediaViewer
      {...viewer}
      attachments={opened}
      note={t("secret.leaves")}
      drawn={(attachment, current) =>
        isVideo(attachment) ? (
          <SecretFilm sealed={sealed} attachment={attachment} current={current} />
        ) : (
          <SecretPhoto sealed={sealed} attachment={attachment} mine={viewer.mine ?? false} />
        )
      }
    />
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

/** One film of the viewer, opened once it is the one looked at: its preview, then itself in the same place. */
function SecretFilm({
  sealed,
  attachment,
  current,
}: {
  sealed: SealedIn;
  attachment: media.Attachment;
  current: boolean;
}) {
  const item = useSecret((state) => itemOf(state, sealed, attachment.assetId));
  const preview = useSecretFile(sealed, previewOf(item));
  const file = useSecretFile(sealed, current ? attachment.assetId : undefined);
  const poster = preview.address !== "" && (
    <Image
      source={preview.address}
      cachePolicy="memory"
      contentFit="contain"
      style={StyleSheet.absoluteFill}
    />
  );
  if (current && file.address)
    return <Film source={file.address} video={attachment.video} poster={poster} />;
  return (
    <>
      {poster}
      {current && <Waiting file={file} />}
    </>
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
