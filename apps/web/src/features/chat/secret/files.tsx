import { type chat, common, create, media } from "@tokuly/api";
import type { MediaItem } from "@tokuly/secret-talk/client";
import { type ReactNode, useEffect, useState } from "react";
import { Spinner } from "#/components/ui/spinner";
import { useTranslation } from "#/lib/use-translation";
import { useConversationContext } from "../conversation-context";
import { Lightbox, type LightboxItem, type LightboxProps } from "../lightbox";
import { FileRow, VisualTile, VoicePlayer } from "../media-parts";
import { secretTalks, useSecret } from "./talk";

/**
 * The files of a secret talk's messages. The server has them encrypted, so none has an address in
 * its message: this browser gets, checks and opens each one while something shows it
 * (`SecretState.files`), and what is drawn meanwhile, or in place of one that cannot be shown,
 * takes the room the file has.
 */

type Tone = "own" | "other";

/** What a message says of the file that is `attachment`. */
function useItem(message: chat.Message, attachment: media.Attachment): MediaItem | undefined {
  return useSecret((state) => {
    const said = state.plain[message.conversationId]?.[message.id];
    return said?.kind === "message" && said.payload.t === "media"
      ? said.payload.items.find((item) => item.file.url === attachment.assetId)
      : undefined;
  });
}

interface Opened {
  /** Where this browser has the file; "" until then. */
  address: string;
  busy: boolean;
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
  const file = useSecret((state) => (assetId ? state.files[`${messageId}/${assetId}`] : undefined));
  useEffect(() => {
    if (!assetId) return;
    const ref = { conversationId, messageId, assetId };
    void secretTalks.showFile(ref, me.id).catch(() => {});
    return () => secretTalks.hideFile(ref);
  }, [conversationId, messageId, assetId, me.id]);
  const failed = file?.state === "failed";
  return {
    address: file?.state === "shown" ? file.address : "",
    busy: assetId !== undefined && (!file || file.state === "loading"),
    problem: failed
      ? t("secret.fileFailed")
      : file?.state === "damaged"
        ? t("secret.damaged")
        : file?.state === "gone"
          ? t("secret.cannotShow")
          : undefined,
    retry:
      failed && assetId
        ? () =>
            void secretTalks
              .retryFile({ conversationId, messageId, assetId }, me.id)
              .catch(() => {})
        : undefined,
  };
}

/** The upload a photo or a video is shown by before it is opened: its preview, or a photo itself. */
const previewOf = (item: MediaItem | undefined) =>
  item?.preview?.url ?? (item?.kind === "image" ? item.file.url : undefined);

/** `attachment` with its picture at an address of this browser. */
function withPicture(attachment: media.Attachment, url: string): media.Attachment {
  if (attachment.image) return { ...attachment, image: { ...attachment.image, url } };
  const { video } = attachment;
  if (!video || !url) return attachment;
  const { width, height } = video;
  return {
    ...attachment,
    video: {
      ...video,
      poster: create(common.ImageSchema, { url, width, height }),
    },
  };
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
  const item = useItem(message, attachment);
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
export function SecretLightbox({ message, ...box }: { message: chat.Message } & LightboxProps) {
  const { t } = useTranslation("chat");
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
    <Lightbox
      {...box}
      items={items.map((entry): LightboxItem => {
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
            <Waiting preview={preview} problem={current ? problem : undefined}>
              {current && file.retry && (
                <button type="button" className="underline" onClick={file.retry}>
                  {file.problem}
                </button>
              )}
            </Waiting>
          ),
        };
      })}
    />
  );
}

/** Where a photo or a video will be: its preview, as large as it is going to be, and what it waits for. */
function Waiting({
  preview,
  problem,
  children,
}: {
  preview: string;
  problem: string | undefined;
  children: ReactNode;
}) {
  return (
    <span className="relative grid size-full place-items-center" data-testid="media-waiting">
      {preview && (
        <img src={preview} alt="" className="absolute inset-0 size-full object-contain" />
      )}
      <span className="relative rounded-full bg-black/60 px-4 py-2 text-sm font-bold text-white">
        {children || problem || <Spinner className="size-6" />}
      </span>
    </span>
  );
}
