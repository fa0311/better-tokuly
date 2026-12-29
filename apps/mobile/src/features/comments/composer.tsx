import { useQuery } from "@tanstack/react-query";
import { type common, type engagement, media, video } from "@tokuly/api";
import {
  COMMENT_INPUT_MAX,
  COMMENT_MAX,
  commentLength,
  commentRefusal,
} from "@tokuly/core/engagement/rules";
import { durationClock } from "@tokuly/core/format";
import { videoKeys } from "@tokuly/core/video";
import { Clock, ImagePlus, X } from "lucide-react-native";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { create } from "zustand";
import { useHeld } from "#/components/held";
import { useHandleOf, useNameOf } from "#/components/identity";
import {
  type ComposerAdd,
  MessageComposer,
  SpeakerChoice,
  useComposerField,
  usePeopleSuggestions,
} from "#/components/message";
import { PhotoStrip } from "#/features/media/photo-strip";
import { usePhotoUploads } from "#/features/media/photos";
import { useMe } from "#/features/session/store";
import { StampImage } from "#/features/stamps/stamp-image";
import { api } from "#/lib/api";
import { useTheme } from "#/lib/theme";
import type { CommentDraft } from "./data";

/** The player of the video a thread belongs to, so that a comment can point at a moment of it. */
export interface CommentVideo {
  /** Where playback is right now, in seconds. */
  currentTime(): number;
  seekTo(seconds: number): void;
}

/** The channel the last comment was from ("" = oneself), for the next one. */
const useLastSpeaker = create<{ channelId?: string }>(() => ({}));

/**
 * Writes a comment or a reply, as on the web: words with `@` and emoji completed, a stamp or a picture
 * with them, a moment of the video where there is one, and, for people with channels, who it is from.
 */
export function CommentComposer({
  look,
  replyTo,
  onCancelReply,
  onSend,
  playing,
  defaultChannelId,
}: {
  look: "line" | "box";
  /** The comment, or the reply, that is answered. */
  replyTo?: engagement.Comment;
  onCancelReply(): void;
  /** Sends it; true once it was written (the field empties). */
  onSend(draft: CommentDraft): Promise<boolean>;
  playing?: CommentVideo;
  /** The channel new comments are from unless another is chosen. */
  defaultChannelId?: string;
}) {
  const nameOf = useNameOf();
  const handleOf = useHandleOf();
  const { t } = useTranslation("comments");
  const { colors } = useTheme();
  const me = useMe();
  const field = useComposerField({ completes: { mentions: "handles" } });
  const asked = useRef<engagement.Comment>(undefined);
  const greeting = useRef("");
  // Someone pressed "reply": the field is ready to write in. Answering a reply starts with its author's
  // handle, the way people expect a thread to read; what was being written stays.
  useEffect(() => {
    if (asked.current === replyTo) return;
    asked.current = replyTo;
    // The handle of who is not answered any more goes, unless something was written after it.
    const written = field.text === greeting.current ? "" : field.text;
    const { user } = replyTo?.author ?? {};
    greeting.current = replyTo?.parentId && user && !written.trim() ? `@${user.handle} ` : "";
    if ((greeting.current || written) !== field.text) field.put(greeting.current || written);
    if (!replyTo) return;
    field.focus();
  }, [replyTo]);
  const suggestions = usePeopleSuggestions(field);
  const [stamp, setStamp] = useState<common.StampRef>();
  const [moment, setMoment] = useState<number>();
  const [sending, setSending] = useState(false);
  const photos = usePhotoUploads(1, { purposes: () => [media.AssetPurpose.COMMENT_IMAGE] });
  const pictured = photos.photos.length > 0;

  // Unread is quiet: the comment is written as oneself without the channels.
  const identities = useQuery({
    queryKey: videoKeys.myChannels,
    queryFn: () => api().service(video.ChannelService).listMyChannels({}),
    staleTime: 60_000,
  });
  // Only people with channels have the choice: until that is known the box and what is under it wait.
  useHeld(identities);
  const channels =
    identities.data?.channels.flatMap(({ summary }) => (summary ? [summary] : [])) ?? [];
  const last = useLastSpeaker(({ channelId }) => channelId);
  const channel = channels.find(({ id }) => id === (last ?? defaultChannelId));

  // The server's rule, checked here as it counts (code points of the cleaned text).
  const refusal = commentRefusal(field.text, stamp !== undefined || photos.assetIds.length > 0);
  const send = async () => {
    setSending(true);
    const written = await onSend({
      text: field.text.trim(),
      parentId: replyTo?.id,
      stampId: stamp?.id,
      imageAssetId: photos.assetIds[0],
      timestampSeconds: moment,
      channelId: channel?.id,
    });
    setSending(false);
    if (!written) return;
    field.put("");
    setStamp(undefined);
    setMoment(undefined);
    photos.clear();
  };

  const adds: ComposerAdd[] = [
    {
      key: "photo",
      label: t("composer.image"),
      icon: ImagePlus,
      disabled: stamp !== undefined || photos.full,
      onPress: photos.pick,
    },
  ];
  // Chosen again it is the moment it is now: the choice stays where it was.
  if (playing)
    adds.push({
      key: "time",
      label: t("composer.addTime"),
      icon: Clock,
      onPress: () => setMoment(Math.floor(playing.currentTime())),
    });

  return (
    <>
      <MessageComposer
        look={look}
        field={field}
        label={replyTo ? t("composer.replyPlaceholder") : t("composer.placeholder")}
        sendLabel={replyTo ? t("composer.reply") : t("composer.post")}
        max={COMMENT_MAX}
        length={commentLength(field.text)}
        inputMax={COMMENT_INPUT_MAX}
        suggestions={suggestions}
        adds={adds}
        stamp={{ onPick: setStamp, disabled: pictured }}
        about={
          replyTo && {
            kind: "reply",
            title: t("composer.replyingTo", { name: nameOf(replyTo) }),
            onCancel: onCancelReply,
          }
        }
        above={
          me?.user &&
          channels.length > 0 && (
            <SpeakerChoice
              title={t("composer.identity")}
              value={channel?.id ?? ""}
              onChange={(channelId) => useLastSpeaker.setState({ channelId })}
              speakers={[
                { id: "", user: me.user },
                ...channels.map((each) => ({ id: each.id, channel: each })),
              ].map((speaker) => ({
                ...speaker,
                label: `${nameOf(speaker)} (${handleOf(speaker)})`,
              }))}
            />
          )
        }
        attached={
          (stamp || pictured || moment !== undefined) && (
            <View className="flex-row flex-wrap items-end gap-3 px-1">
              {stamp && (
                <Removable
                  testID="comment-stamp-remove"
                  label={t("composer.removeStamp")}
                  onRemove={() => setStamp(undefined)}
                >
                  <StampImage stamp={stamp} size={72} />
                </Removable>
              )}
              {pictured && <PhotoStrip photos={photos.photos} onRemove={photos.remove} />}
              {moment !== undefined && (
                <Removable
                  testID="comment-time-remove"
                  label={t("composer.removeTime")}
                  onRemove={() => setMoment(undefined)}
                >
                  <View className="h-9 flex-row items-center gap-1 rounded-full bg-brand-soft px-3">
                    <Clock size={14} color={colors.brand} />
                    <Text testID="comment-time" className="text-sm font-black text-brand-strong">
                      {durationClock(moment)}
                    </Text>
                  </View>
                </Removable>
              )}
            </View>
          )
        }
        canSend={refusal === undefined && !photos.busy && !photos.failed}
        sending={sending}
        onSend={() => void send()}
      />
      {photos.node}
    </>
  );
}

function Removable({
  label,
  onRemove,
  testID,
  children,
}: {
  label: string;
  onRemove(): void;
  testID: string;
  children: ReactNode;
}) {
  const { colors } = useTheme();
  return (
    <View className="self-end pt-1.5 pr-1.5">
      {children}
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={label}
        hitSlop={12}
        onPress={onRemove}
        className="absolute top-0 right-0 rounded-full bg-ink p-1"
      >
        <X size={12} color={colors.surface} />
      </Pressable>
    </View>
  );
}
