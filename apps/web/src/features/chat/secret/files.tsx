import { type chat, media } from "@tokuly/api";
import {
  type DrawnFile,
  drawnFile,
  fileOf,
  itemOf,
  previewOf,
  withPicture,
} from "@tokuly/secret-talk/drawn";
import { type ReactNode, useEffect, useState } from "react";
import { Spinner } from "#/components/ui/spinner";
import { ViewerFailed } from "#/components/viewer-failed";
import { MediaViewer, type ViewerItem, type ViewerProps } from "#/features/media";
import { useTranslation } from "#/lib/use-translation";
import { useConversationContext } from "../conversation-context";
import { FileRow, VisualTile, VoicePlayer } from "../media-parts";
import { secretTalks, useSecret } from "./talk";

/**
 * The files of a secret talk's messages. The server has them encrypted, so none has an address in
 * its message: this browser gets, checks and opens each one while something shows it
 * (`SecretState.files`), and what is drawn meanwhile, or in place of one that cannot be shown,
 * takes the room the file has.
 */

type Tone = "own" | "other";

interface Opened extends Pick<DrawnFile, "address" | "busy"> {
  /** What is said in place of a file that is not there. */
  problem?: string;
  /** Only where trying again may help. */
  retry?(): void;
}

/** A file of a message, opened while the component is there; none without `assetId`. */
function useSecretFile(message: chat.Message, assetId: string | undefined): Opened {
  const { t } = useTranslation("chat");
  const { me } = useConversationContext();
  const { conversationId, id: messageId } = message;
  const file = useSecret((state) => fileOf(state, message, assetId));
  useEffect(() => {
    if (!assetId) return;
    const ref = { conversationId, messageId, assetId };
    void secretTalks.showFile(ref, me.id).catch(() => {});
    return () => secretTalks.hideFile(ref);
  }, [conversationId, messageId, assetId, me.id]);
  const { address, busy, problem, mayRetry } = drawnFile(file, assetId !== undefined);
  const again = () => {
    if (!assetId) return;
    const ref = { conversationId, messageId, assetId };
    void secretTalks.retryFile(ref, me.id).catch(() => {});
  };
  return { address, busy, problem: problem && t(problem), retry: mayRetry ? again : undefined };
}

/** A photo or a video as a tile. */
export function SecretTile({
  message,
  attachment,
  onOpen,
  ...tile
}: { message: chat.Message; attachment: media.Attachment } & Omit<
  Parameters<typeof VisualTile>[0],
  "attachment" | "problem" | "busy"
>) {
  const item = useSecret((state) => itemOf(state, message, attachment.assetId));
  const picture = useSecretFile(message, previewOf(item));
  return (
    <VisualTile
      {...tile}
      attachment={withPicture(attachment, picture.address)}
      busy={picture.busy}
      problem={picture.problem}
      onOpen={picture.problem ? picture.retry : onOpen}
    />
  );
}

/** A voice message; it is opened with its bubble, so that it plays when it is pressed. */
export function SecretVoice({
  message,
  attachment,
  tone,
}: {
  message: chat.Message;
  attachment: media.Attachment;
  tone: Tone;
}) {
  const file = useSecretFile(message, attachment.assetId);
  return (
    <VoicePlayer
      attachment={{ ...attachment, url: file.address }}
      tone={tone}
      problem={file.problem}
      onRetry={file.retry}
    />
  );
}

/** A file; it is brought here when it is asked for. */
export function SecretFile({
  message,
  attachment,
  tone,
}: {
  message: chat.Message;
  attachment: media.Attachment;
  tone: Tone;
}) {
  const [wanted, setWanted] = useState(false);
  const file = useSecretFile(message, wanted ? attachment.assetId : undefined);
  const { address } = file;
  const name = attachment.fileName;
  useEffect(() => {
    if (!wanted || !address) return;
    save(address, name);
    setWanted(false);
  }, [wanted, address, name]);
  return (
    <FileRow
      attachment={attachment}
      tone={tone}
      busy={file.busy}
      problem={file.problem}
      onSave={file.problem ? file.retry : () => setWanted(true)}
    />
  );
}

function save(address: string, name: string): void {
  const link = document.createElement("a");
  link.href = address;
  link.download = name;
  link.click();
}

/** The photos and videos of a secret talk's message, full screen; the one looked at is opened. */
export function SecretViewer({ message, ...box }: { message: chat.Message } & ViewerProps) {
  const { t } = useTranslation("chat");
  const { t: tMedia } = useTranslation("media");
  const { items, index } = box;
  const shown = index === null ? undefined : items[index]?.attachment;
  const file = useSecretFile(message, shown?.assetId);
  const files = useSecret((state) => state.files);
  const said = useSecret((state) => state.plain[message.conversationId]?.[message.id]);
  const parts = said?.kind === "message" && said.payload.t === "media" ? said.payload.items : [];
  // Unsent while it is looked at: nothing brings it any more.
  const problem = said ? file.problem : t("secret.cannotShow");
  const addressOf = (assetId: string | undefined) => {
    const held = files[`${message.id}/${assetId}`];
    return held?.state === "shown" ? held.address : "";
  };
  return (
    <MediaViewer
      {...box}
      items={items.map((entry): ViewerItem => {
        const { attachment } = entry;
        const current = attachment === shown;
        const preview = addressOf(
          previewOf(parts.find((item) => item.file.url === attachment.assetId)),
        );
        return {
          ...entry,
          note: t("secret.leaves"),
          attachment: {
            ...withPicture(attachment, attachment.kind === media.AssetKind.VIDEO ? preview : ""),
            url: addressOf(attachment.assetId),
          },
          waiting: addressOf(attachment.assetId) ? undefined : (
            <Waiting preview={preview}>
              {current && problem && (
                <ViewerFailed
                  words={
                    said && file.retry
                      ? tMedia(
                          attachment.kind === media.AssetKind.VIDEO
                            ? "viewer.filmFailed"
                            : "viewer.photoFailed",
                        )
                      : problem
                  }
                  read={
                    said && file.retry ? { isFetching: file.busy, refetch: file.retry } : undefined
                  }
                />
              )}
            </Waiting>
          ),
        };
      })}
    />
  );
}

/** Where a photo or a video will be: its preview, as large as it is going to be, and that it is on its way or why not. */
function Waiting({ preview, children }: { preview: string; children: ReactNode }) {
  return (
    <span className="relative grid size-full place-items-center" data-testid="media-waiting">
      {preview && (
        <img src={preview} alt="" className="absolute inset-0 size-full object-contain" />
      )}
      {children || (
        <span className="relative rounded-full bg-black/60 px-4 py-2 text-white">
          <Spinner className="size-6" />
        </span>
      )}
    </span>
  );
}
