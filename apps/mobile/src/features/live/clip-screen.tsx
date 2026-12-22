import { useQuery, useQueryClient } from "@tanstack/react-query";
import { common, errorReason, live, video } from "@tokuly/api";
import type { Subject } from "@tokuly/core/engagement";
import { liveKeys } from "@tokuly/core/live";
import { blockKind } from "@tokuly/core/video";
import { router, Stack } from "expo-router";
import { useVideoPlayer, VideoView } from "expo-video";
import { Film, Radio, TriangleAlert } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, Text, View } from "react-native";
import type { SheetAction } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { ConfirmDialog, confirm } from "#/components/confirm";
import { UserRow } from "#/components/identity";
import { EmptyState, LoadFailed, Page, Spinner } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { CommentThread } from "#/features/comments";
import {
  CommentAction,
  ContentActions,
  LikeAction,
  MoreAction,
  SaveAction,
  ShareAction,
} from "#/features/engagement/content-actions";
import { type Account, currentAccount } from "#/features/session/account";
import { asAccount } from "#/features/session/as-account";
import { useMe } from "#/features/session/store";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { ClipStrip } from "./clips";
import { clipClient } from "./data";
import { clock, formatMoment } from "./parts";

const { ClipStatus } = live;
const TITLE_MAX = 64;
const PROCESSING_POLL_MS = 4000;

/** One clip; `null` when it does not exist or its source is not the viewer's to see. */
function useClip(clipId: string) {
  return useQuery({
    queryKey: liveKeys.clip(clipId),
    queryFn: async () => {
      try {
        return (await clipClient().getClip({ clipId })).clip ?? null;
      } catch (error) {
        if (errorReason(error) === "CLIP_NOT_FOUND") return null;
        throw error;
      }
    },
    // A clip still being cut is asked for again until it is ready or failed. Its creator is told
    // by a push as well (`./background`); anyone else looking at it has only this.
    refetchInterval: (query) =>
      query.state.data?.status === ClipStatus.PROCESSING ? PROCESSING_POLL_MS : false,
  });
}

/** `/clip/<id>`, as the web's: a clip playing, who cut it from what, and the way to the whole thing. */
export function ClipScreen({ clipId }: { clipId: string }) {
  const { t } = useTranslation("live");
  const query = useClip(clipId);
  return (
    <Page testID="clip-screen" refresh={() => query.refetch()}>
      <Stack.Screen options={{ title: t("clip.pageTitle") }} />
      {query.data ? (
        <ClipView clip={query.data} />
      ) : query.isPending ? (
        <Spinner />
      ) : query.isLoadingError ? (
        <LoadFailed error={query.error} namespace="live" retry={() => void query.refetch()} />
      ) : (
        <EmptyState emoji="✂️" title={t("clip.notFoundTitle")} body={t("clip.notFoundBody")} />
      )}
    </Page>
  );
}

function ClipPlayer({ clip }: { clip: live.Clip }) {
  const { t } = useTranslation("live");
  const { t: tv } = useTranslation("video");
  const { colors } = useTheme();
  const uri = mediaUrl(clip.playback?.hlsUrl || clip.playback?.mp4Url);
  const player = useVideoPlayer(
    uri ? { uri, ...(clip.playback?.hlsUrl ? { contentType: "hls" as const } : {}) } : null,
    (created) => created.play(),
  );
  if (clip.status === ClipStatus.READY && uri)
    return (
      <View testID="clip-player" className="-mx-4 aspect-video bg-black">
        <VideoView player={player} style={{ flex: 1 }} nativeControls contentFit="contain" />
      </View>
    );
  if (clip.playbackBlock !== video.PlaybackBlock.UNSPECIFIED) {
    // The source is an age-restricted video the viewer may not play.
    const kind = blockKind({ playbackBlock: clip.playbackBlock, summary: undefined });
    return (
      <View
        testID="clip-blocked"
        className="aspect-video items-center justify-center gap-2 rounded-2xl bg-surface-3 p-6"
      >
        <Text className="text-3xl">🔞</Text>
        <Text className="font-black text-ink-soft">{tv(`watch.blocked.${kind}Title`)}</Text>
        <Text className="text-center text-sm text-ink-soft">{tv(`watch.blocked.${kind}Body`)}</Text>
      </View>
    );
  }
  const failed = clip.status === ClipStatus.FAILED;
  return (
    <View
      testID={failed ? "clip-failed" : "clip-processing"}
      className="aspect-video items-center justify-center gap-2 rounded-2xl bg-surface-3 p-6"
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
    </View>
  );
}

function ClipView({ clip }: { clip: live.Clip }) {
  const { t, i18n } = useTranslation("live");
  const { t: tc } = useTranslation("common");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const me = useMe();
  const mine = Boolean(me && clip.creator?.id === me.user?.id);
  const subject: Subject = { type: common.SubjectType.CLIP, id: clip.id };
  const ready = clip.status === ClipStatus.READY;
  const [renaming, setRenaming] = useState(false);
  const [title, setTitle] = useState(clip.title);
  const [busy, setBusy] = useState(false);

  /** A write as the account that pressed; `undefined` when another account is in use by then. */
  const write = async <T,>(
    send: () => Promise<T>,
    owner: Account | null = currentAccount(),
  ): Promise<T | undefined> => {
    setBusy(true);
    try {
      return await asAccount(send, owner);
    } catch (error) {
      toast.error(errorMessage(error, { namespace: "live" }));
      return undefined;
    } finally {
      setBusy(false);
    }
  };
  const rename = async () => {
    const answer = await write(() =>
      clipClient().updateClip({ clipId: clip.id, title: title.trim() }),
    );
    if (!answer?.clip) return;
    queryClient.setQueryData(liveKeys.clip(answer.clip.shortId), answer.clip);
    queryClient.setQueryData(liveKeys.clip(answer.clip.id), answer.clip);
    void queryClient.invalidateQueries({ queryKey: liveKeys.clips });
    setRenaming(false);
    toast.success(t("clip.renamed"));
  };
  const remove = async () => {
    const owner = currentAccount();
    const yes = await confirm({
      title: t("clip.deleteTitle"),
      description: t("clip.deleteBody"),
      confirmLabel: t("clip.delete"),
      danger: true,
    });
    if (!yes) return;
    const done = await write(() => clipClient().deleteClip({ clipId: clip.id }), owner);
    if (!done) return;
    void queryClient.invalidateQueries({ queryKey: liveKeys.clips });
    toast.success(t("clip.deleted"));
    router.back();
  };
  const actions: SheetAction[] = [
    ...(mine
      ? [
          {
            key: "rename",
            label: t("clip.rename"),
            onPress: () => {
              setTitle(clip.title);
              setRenaming(true);
            },
          },
        ]
      : []),
    ...(clip.canDelete
      ? [
          {
            key: "delete",
            label: t("clip.delete"),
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
            clip.createdAt
              ? formatMoment(Number(clip.createdAt.seconds) * 1000, i18n.language)
              : "",
            t("clip.seconds", { seconds: clip.durationSeconds.toFixed(1) }),
          ]
            .filter(Boolean)
            .join(" · ")}
        </Text>
      </View>
      <ContentActions>
        {ready && (
          <>
            <LikeAction subject={subject} testID="clip-like" />
            <CommentAction subject={subject} testID="clip-comments" />
            <ShareAction subject={subject} title={clip.title} testID="clip-share" />
            <SaveAction subject={subject} testID="clip-save" />
          </>
        )}
        <MoreAction
          subject={subject}
          actions={actions}
          label={clip.title}
          report={ready && !mine}
          testID="clip-more"
        />
      </ContentActions>

      <View className="gap-1 rounded-2xl bg-surface-2 py-2">
        {clip.creator && <UserRow user={clip.creator} detail={t("clip.cutBy")} />}
        {clip.channel && <UserRow channel={clip.channel} detail={t("clip.cutFrom")} />}
        <View className="flex-row flex-wrap gap-2 px-4 pt-1">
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
          <Text numberOfLines={1} className="px-4 pt-1 text-xs font-bold text-ink-faint">
            {clip.sourceTitle}
          </Text>
        ) : null}
      </View>
      {clip.channel && <ClipStrip of="channel" id={clip.channel.id} />}
      {ready && <CommentThread subject={subject} />}

      <ConfirmDialog
        testID="clip-rename"
        open={renaming}
        onOpenChange={setRenaming}
        title={t("clip.rename")}
        confirmLabel={tc("actions.save")}
        loading={busy}
        confirmDisabled={!title.trim()}
        onConfirm={() => void rename()}
      >
        <TextField
          testID="clip-rename-input"
          label={t("clip.titleLabel")}
          value={title}
          maxLength={TITLE_MAX}
          onChangeText={setTitle}
          autoFocus
        />
      </ConfirmDialog>
    </View>
  );
}
