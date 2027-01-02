import { useQueryClient } from "@tanstack/react-query";
import { common, live } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import { CLIP_TITLE_LENGTH, liveKeys, storeClip } from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { CLIP_FIELD_OF_REASON, clipTitleRule } from "@tokuly/core/live/rules";
import { router, Stack } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { Film, Pencil, Radio, Trash2, TriangleAlert } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Text, View } from "react-native";
import type { SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { ConfirmDialog } from "#/components/confirm";
import { savedWhole, showRefusal, submitForm, useAppForm, useSubmitting } from "#/components/form";
import { FillsDown } from "#/components/held";
import { UserRow } from "#/components/identity";
import { NotRead, Page, Section } from "#/components/page";
import { usePlays } from "#/components/stands-on-top";
import { VideoStage } from "#/components/video-stage";
import { CommentThread, useCommentsPart } from "#/features/comments";
import {
  CommentAction,
  ContentActions,
  LikeAction,
  MoreAction,
  SaveAction,
  ShareAction,
} from "#/features/engagement/content-actions";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { useWrite } from "#/features/session/use-write";
import { mediaUrl } from "#/lib/config";
import { useOwnFilm } from "#/lib/film-heard";
import { useRenditionLimit } from "#/lib/playback";
import { say } from "#/lib/say";
import { useTheme } from "#/lib/theme";
import { ClipStrip, useClip } from "./clips";
import { clipClient } from "./data";
import { clock, useFormatMoment } from "./parts";

const { ClipStatus } = live;

/** `/clip/<id>`, as the web's: a clip playing, who cut it from what, and the way to the whole thing. */
export function ClipScreen({ clipId }: { clipId: string }) {
  const { t } = useTranslation("live");
  const query = useClip(clipId);
  // While it is read too: no toast moves as the player comes.
  usePlays();
  return (
    <Page testID="clip-screen" refresh={() => query.refetch()}>
      <Stack.Screen options={{ title: t("clip.pageTitle") }} />
      {query.data ? (
        <ClipView clip={query.data} />
      ) : (
        <NotRead
          query={query}
          namespace="live"
          gone={<Button onPress={() => router.replace("/live")}>{t("back")}</Button>}
        />
      )}
    </Page>
  );
}

function ClipPlayer({ clip }: { clip: live.Clip }) {
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const uri = mediaUrl(clip.playback?.hlsUrl || clip.playback?.mp4Url);
  const player = useVideoPlayer(
    uri
      ? {
          uri,
          ...(clip.playback?.hlsUrl ? { contentType: "hls" as const } : {}),
          // Said at the top of the full screen.
          metadata: { title: clip.title },
        }
      : null,
    (created) => created.play(),
  );
  useRenditionLimit(player, clip.playback);
  useOwnFilm(player, Boolean(uri));
  if (clip.status === ClipStatus.READY && uri)
    return (
      <View className="-mx-4">
        <VideoStage testID="clip-player">
          <VideoView player={player} style={{ flex: 1 }} nativeControls contentFit="contain" />
        </VideoStage>
      </View>
    );
  const failed = clip.status === ClipStatus.FAILED;
  // In the player's own place, so that nothing under it moves when it is ready.
  return (
    <View className="-mx-4">
      <VideoStage
        testID={failed ? "clip-failed" : "clip-processing"}
        className="items-center justify-center gap-2 bg-surface-3 p-6"
      >
        {failed ? (
          <TriangleAlert size={32} color={colors["ink-soft"]} />
        ) : (
          <ActivityIndicator color={colors["ink-soft"]} />
        )}
        <Text className="font-black text-ink-soft">
          {t(failed ? "clip.failedTitle" : "clip.processingTitle")}
        </Text>
        <Text className="text-center text-sm text-ink-soft">
          {t(failed ? "clip.failedBody" : "clip.processingBody")}
        </Text>
      </VideoStage>
    </View>
  );
}

function ClipView({ clip }: { clip: live.Clip }) {
  const formatMoment = useFormatMoment();
  const { t } = useTranslation("live");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const me = useMe();
  const mine = Boolean(me && clip.creator?.id === me.user?.id);
  const subject: Subject = { type: common.SubjectType.CLIP, id: clip.id };
  const ready = clip.status === ClipStatus.READY;
  // Still being cut there is nothing to answer, and nothing is read for it; the actions have their places.
  const counted = ready ? subject : { ...subject, id: "" };
  const [renaming, setRenaming] = useState(false);
  const comments = useCommentsPart();

  const deletion = useWrite({
    scope: `delete-clip-${clip.id}`,
    namespace: "live",
    once: true,
    send: () => clipClient().deleteClip({ clipId: clip.id }),
    done: () => {
      void queryClient.invalidateQueries({ queryKey: liveKeys.clips });
      say(LIVE_ANSWERS, "clip.deleted");
      router.back();
    },
  });
  const remove = () =>
    deletion.ask(
      {
        title: t("clip.deleteTitle"),
        description: t("clip.deleteBody"),
        confirmLabel: t("clip.delete"),
        danger: true,
      },
      undefined,
    );
  const actions: SheetAction[] = [
    ...(mine
      ? [
          {
            key: "rename",
            label: t("clip.rename"),
            icon: <Pencil size={20} color={colors.ink} />,
            onPress: () => setRenaming(true),
          },
        ]
      : []),
    ...(clip.canDelete
      ? [
          {
            key: "delete",
            label: t("clip.delete"),
            icon: <Trash2 size={20} color={colors["word-danger"]} />,
            destructive: true,
            onPress: () => void remove(),
          },
        ]
      : []),
  ];

  return (
    <View testID="clip-page" className="gap-3">
      <ClipPlayer clip={clip} />
      <View className="gap-1">
        <Text testID="clip-title" className="text-xl font-black leading-7 text-ink">
          {clip.title}
        </Text>
        <Text className="text-sm font-bold text-ink-soft">
          {[
            clip.createdAt ? formatMoment(Number(clip.createdAt.seconds) * 1000) : "",
            t("clip.seconds", { seconds: clip.durationSeconds.toFixed(1) }),
          ]
            .filter(Boolean)
            .join(" · ")}
        </Text>
      </View>
      <ContentActions>
        <LikeAction
          subject={counted}
          own={ready ? undefined : { liked: false, count: 0, disabled: true, onChange() {} }}
          testID="clip-like"
        />
        <CommentAction
          subject={counted}
          disabled={!ready}
          onOpen={comments.show}
          testID="clip-comments"
        />
        <ShareAction subject={subject} title={clip.title} disabled={!ready} testID="clip-share" />
        <SaveAction subject={counted} testID="clip-save" />
        <MoreAction
          subject={subject}
          actions={actions}
          label={clip.title}
          report={ready && !mine}
          testID="clip-more"
        />
      </ContentActions>

      <View className="gap-2">
        <Section>
          {clip.creator && <UserRow user={clip.creator} detail={t("clip.cutBy")} />}
          {clip.channel && <UserRow channel={clip.channel} detail={t("clip.cutFrom")} />}
        </Section>
        <View className="flex-row flex-wrap gap-2">
          {clip.videoId ? (
            <Button
              testID="clip-source"
              size="sm"
              variant="secondary"
              icon={<Film size={16} color={colors.ink} />}
              onPress={() =>
                router.push({
                  pathname: "/watch/[videoId]",
                  params: { videoId: clip.videoId, t: String(Math.floor(clip.startSeconds)) },
                })
              }
            >
              {t("clip.watchSource", { clock: clock(clip.startSeconds) })}
            </Button>
          ) : clip.streamId ? (
            <Button
              testID="clip-source"
              size="sm"
              variant="secondary"
              icon={<Radio size={16} color={colors.ink} />}
              onPress={() => router.push({ pathname: "/live/[id]", params: { id: clip.streamId } })}
            >
              {t("clip.watchStream")}
            </Button>
          ) : null}
        </View>
        {clip.sourceTitle ? (
          <Text numberOfLines={1} className="px-1 text-xs font-bold text-ink-faint">
            {clip.sourceTitle}
          </Text>
        ) : null}
      </View>
      <FillsDown>
        {ready && (
          <View ref={comments.part}>
            <CommentThread subject={subject} />
          </View>
        )}
        {/* Under the comments, which come once the clip is made: before that they would push it down. */}
        {clip.channel && clip.status !== ClipStatus.PROCESSING && (
          <ClipStrip of="channel" id={clip.channel.id} />
        )}
      </FillsDown>

      {renaming && <RenameDialog clip={clip} onClose={() => setRenaming(false)} />}
    </View>
  );
}

function RenameDialog({ clip, onClose }: { clip: live.Clip; onClose(): void }) {
  const { t } = useTranslation(["live", "common"]);
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: { title: clip.title },
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await asAccount(() =>
          clipClient().updateClip({ clipId: clip.id, title: value.title.trim() }),
        );
        if (!answer?.clip) return;
        storeClip(queryClient, answer.clip);
        if (savedWhole(formApi, value)) onClose();
        say(LIVE_ANSWERS, "clip.renamed");
      } catch (error) {
        showRefusal(formApi, error, CLIP_FIELD_OF_REASON, "live");
      }
    },
  });
  const { submitting, blocked } = useSubmitting(form);
  return (
    <ConfirmDialog
      testID="clip-rename"
      open
      onOpenChange={onClose}
      title={t("clip.rename")}
      confirmLabel={t("common:actions.save")}
      loading={submitting}
      confirmDisabled={blocked}
      onConfirm={() => void submitForm(form)}
    >
      <form.AppField name="title" validators={{ onChange: clipTitleRule }}>
        {(field) => (
          <field.TextField
            namespace="live"
            testID="clip-rename-input"
            label={t("clip.titleLabel")}
            maxLength={CLIP_TITLE_LENGTH}
            autoFocus
            sends
          />
        )}
      </form.AppField>
    </ConfirmDialog>
  );
}
