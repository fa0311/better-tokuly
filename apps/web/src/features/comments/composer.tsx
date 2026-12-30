import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type common, engagement, media } from "@tokuly/api";
import { COMMENTS_ANSWERS } from "@tokuly/core/comments/answers";
import { draftKey } from "@tokuly/core/drafts";
import {
  COMMENT_INPUT_MAX,
  COMMENT_MAX,
  commentLength,
  commentRefusal,
} from "@tokuly/core/engagement/rules";
import { beingChecked } from "@tokuly/core/media";
import { Clock, ImagePlus, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { UploadVeil } from "#/components/being-checked";
import { useHandleOf, useNameOf } from "#/components/identity";
import { useUnsavedForm } from "#/components/leave-guard";
import {
  Attached,
  type ComposerAdd,
  MessageComposer,
  SpeakerChoice,
  useComposerField,
  usePeopleSuggestions,
} from "#/components/message";
import { Avatar } from "#/components/ui/avatar";
import { Held } from "#/components/ui/held";
import { UnsentChoices } from "#/components/unsent-choices";
import { type MediaRules, useAddMedia } from "#/features/media";
import { StampImage } from "#/features/stamps";
import { errorMessage } from "#/lib/errors";
import { focusOnOpen } from "#/lib/focus";
import { say } from "#/lib/say";
import { askUnsent } from "#/lib/unsent";
import { uploadAndProcess } from "#/lib/upload";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import {
  commentClient,
  listedComment,
  updateReplies,
  updateThread,
  useCommentIdentities,
} from "./api";
import { withComment, withReply, withReplyCountMoved } from "./cache";
import { formatClock } from "./clock";
import { useThread } from "./thread-context";

const IMAGE: MediaRules = {
  kinds: ["image"],
  types: ["image/png", "image/jpeg", "image/webp", "image/gif"],
  max: 1,
};

const IDENTITY_KEY = "tokuly.comments.identity";

/** The channel the person last commented as in this browser ("" = as themselves). */
function storedIdentity(): string {
  try {
    return window.localStorage.getItem(IDENTITY_KEY) ?? "";
  } catch {
    return "";
  }
}

interface ImageDraft {
  /** Local preview while (and after) the file goes up. */
  previewUrl: string;
  /** Set once the upload is ready to attach. */
  assetId?: string;
  /** Processed, and being looked at before it can be attached. */
  checking?: boolean;
  progress: number;
}

export interface ComposerProps {
  /** The comment being answered (a top-level comment or a reply); omit for a new top-level comment. */
  replyTo?: engagement.Comment;
  autoFocus?: boolean;
  /** Shown for replies: closes the composer without posting. */
  onCancel?(): void;
  onPosted?(comment: engagement.Comment): void;
}

/**
 * Writes a comment or a reply: text with `@mentions` (suggested while
 * typing), optionally one stamp or one image, a moment of the video where
 * there is one, and — for people with channels — which identity signs it.
 */
export function Composer({ replyTo, autoFocus, onCancel, onPosted }: ComposerProps) {
  const handleOf = useHandleOf();
  const nameOf = useNameOf();
  const { t } = useTranslation("comments");
  const thread = useThread();
  const queryClient = useQueryClient();
  const me = useMe();
  const fileInput = useAddMedia({
    rules: IMAGE,
    onAdd: ([file]) => void attachImage(file),
    testId: "comment-image",
  });

  // Answering a reply starts with its author's handle, the way people expect a thread to read.
  const field = useComposerField({
    draft: draftKey.comment(thread.subject, replyTo),
    initial: () =>
      replyTo?.parentId && replyTo.author?.user ? `@${replyTo.author.user.handle} ` : "",
    completes: { mentions: "handles" },
  });
  const { text, input } = field;
  const suggestions = usePeopleSuggestions(field);
  // Opened on purpose by a tap on "reply".
  useEffect(() => {
    if (autoFocus) focusOnOpen(input.current);
  }, [autoFocus, input]);
  const [stamp, setStamp] = useState<common.StampRef | null>(null);
  const [image, setImage] = useState<ImageDraft | null>(null);
  const [moment, setMoment] = useState<number | null>(null);

  // The words are kept; what stands beside them is kept nowhere.
  const attached = stamp !== null || image !== null || moment !== null;
  useUnsavedForm(attached);

  // Unread is quiet: the comment is written as oneself without the channels.
  const identities = useCommentIdentities(Boolean(me));
  const [chosenChannel, setChosenChannel] = useState<string | null>(null);
  const preferred = chosenChannel ?? thread.defaultChannelId ?? storedIdentity();
  const channel = identities.data?.find((candidate) => candidate.id === preferred);

  // When the draft goes away its upload is called off, and its preview, a blob URL of this page, released.
  const previewUrl = image?.previewUrl;
  const uploads = useRef(new Map<string, AbortController>());
  useEffect(() => {
    const running = uploads.current;
    return () => {
      if (!previewUrl) return;
      URL.revokeObjectURL(previewUrl);
      running.get(previewUrl)?.abort();
      running.delete(previewUrl);
    };
  }, [previewUrl]);

  const post = useMutation({
    mutationFn: () =>
      commentClient().createComment({
        subject: thread.subject,
        parentId: replyTo?.id ?? "",
        text: text.trim(),
        stampId: stamp?.id ?? "",
        imageAssetId: image?.assetId ?? "",
        timestampSeconds: moment ?? undefined,
        channelId: channel?.id ?? "",
      }),
    onSuccess: ({ comment }) => {
      if (!comment) return;
      const published = comment.status === engagement.CommentStatus.PUBLISHED;
      if (comment.parentId) {
        const { parentId } = comment;
        updateReplies(queryClient, thread.subject, parentId, (data) =>
          withReply(data, comment, true),
        );
        const parent = listedComment(queryClient, thread.subject, parentId);
        if (parent)
          updateThread(queryClient, thread.subject, (data) =>
            withReplyCountMoved(data, parentId, parent.replyCount, 1),
          );
      } else {
        updateThread(queryClient, thread.subject, (data) => withComment(data, comment, true));
      }
      if (!published) say(COMMENTS_ANSWERS, "composer.held");
      field.put("");
      setStamp(null);
      setImage(null);
      setMoment(null);
      onPosted?.(comment);
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "comments" })),
  });

  const attachImage = async (file: File) => {
    const draft: ImageDraft = { previewUrl: URL.createObjectURL(file), progress: 0 };
    const controller = new AbortController();
    const { signal } = controller;
    uploads.current.set(draft.previewUrl, controller);
    setStamp(null);
    setImage(draft);
    try {
      const asset = await uploadAndProcess(file, {
        purpose: media.AssetPurpose.COMMENT_IMAGE,
        signal,
        onProgress: (progress) =>
          setImage((current) =>
            current?.previewUrl === draft.previewUrl ? { ...current, progress } : current,
          ),
        onUpdate: (asset) =>
          setImage((current) =>
            current?.previewUrl === draft.previewUrl
              ? { ...current, checking: beingChecked(asset) }
              : current,
          ),
      });
      setImage((current) =>
        current?.previewUrl === draft.previewUrl
          ? { ...current, assetId: asset.id, progress: 1 }
          : current,
      );
    } catch (error) {
      if (signal.aborted) return;
      setImage((current) => (current?.previewUrl === draft.previewUrl ? null : current));
      toast.error(errorMessage(error, { namespace: "comments" }));
    }
  };

  const uploading = Boolean(image && !image.assetId);
  // The server's rule: words, or a stamp or image with them; at most 1000 characters as stored.
  const refusal = commentRefusal(text, stamp !== null || Boolean(image?.assetId));
  const canPost = !uploading && refusal === undefined;

  if (!me?.user) return null;
  const { video } = thread;
  const adds: ComposerAdd[] = [
    {
      key: "photo",
      label: t("composer.image"),
      icon: <ImagePlus />,
      disabled: Boolean(stamp),
      onSelect: fileInput.open,
    },
  ];
  // Chosen again it is the moment it is now: the choice stays where it was.
  if (video)
    adds.push({
      key: "time",
      label: t("composer.addTime"),
      icon: <Clock />,
      onSelect: () => setMoment(Math.floor(video.currentTime())),
    });
  const channels = identities.data ?? [];

  return (
    <div className="flex items-start gap-3">
      <UnsentChoices changed={attached} />
      <Avatar channel={channel} user={me.user} size={replyTo ? "xs" : "sm"} className="mt-1" />
      <MessageComposer
        look="box"
        className="flex-1"
        testId="comment-composer"
        field={field}
        label={replyTo ? t("composer.replyPlaceholder") : t("composer.placeholder")}
        sendLabel={replyTo ? t("composer.reply") : t("composer.post")}
        max={COMMENT_MAX}
        length={commentLength(text)}
        inputMax={COMMENT_INPUT_MAX}
        suggestions={suggestions}
        adds={adds}
        stamp={{
          onPick: (picked) => {
            setImage(null);
            setStamp(picked);
          },
          disabled: Boolean(image),
        }}
        about={
          replyTo &&
          onCancel && {
            kind: "reply",
            title: t("composer.replyingTo", { name: nameOf({ author: replyTo.author }) }),
            onCancel: () => (attached ? askUnsent(onCancel) : onCancel()),
          }
        }
        above={
          // Only people with channels have the choice: until that is known the field under it waits.
          identities.isLoading ? (
            <Held />
          ) : channels.length > 0 ? (
            <SpeakerChoice
              title={t("composer.identity")}
              value={channel?.id ?? ""}
              onChange={chooseIdentity}
              speakers={[
                { id: "", user: me.user },
                ...channels.map((each) => ({ id: each.id, channel: each })),
              ].map((speaker) => ({
                ...speaker,
                label: `${nameOf(speaker)} (${handleOf(speaker)})`,
              }))}
            />
          ) : undefined
        }
        attached={
          attached && (
            <div className="flex flex-wrap items-end gap-3 px-3 pt-2 pb-1">
              {stamp && (
                <Attached label={t("composer.removeStamp")} onRemove={() => setStamp(null)}>
                  <StampImage stamp={stamp} size={72} />
                </Attached>
              )}
              {image && (
                <Attached label={t("composer.removeImage")} onRemove={() => setImage(null)}>
                  <img
                    src={image.previewUrl}
                    alt=""
                    className="h-20 max-w-40 rounded-xl object-cover"
                  />
                  {!image.assetId && (
                    <UploadVeil
                      stage={
                        image.checking
                          ? "checking"
                          : image.progress < 1
                            ? "uploading"
                            : "processing"
                      }
                      progress={image.progress}
                      className="rounded-xl"
                    />
                  )}
                </Attached>
              )}
              {moment !== null && (
                <span className="inline-flex h-8 items-center gap-1 rounded-full bg-brand-soft pr-1 pl-3 text-sm font-black text-brand-strong">
                  <Clock className="size-4" />
                  {formatClock(moment)}
                  <button
                    type="button"
                    aria-label={t("composer.removeTime")}
                    className="grid size-6 place-items-center rounded-full hover:bg-surface"
                    onClick={() => setMoment(null)}
                  >
                    <X className="size-3.5" />
                  </button>
                </span>
              )}
            </div>
          )
        }
        canSend={canPost}
        sending={post.isPending}
        onSend={() => post.mutate()}
      />
      {fileInput.node}
    </div>
  );

  function chooseIdentity(channelId: string) {
    setChosenChannel(channelId);
    try {
      window.localStorage.setItem(IDENTITY_KEY, channelId);
    } catch {
      // Private mode: the choice lasts for this page only.
    }
  }
}
