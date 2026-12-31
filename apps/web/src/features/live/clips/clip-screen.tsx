import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { common, live } from "@tokuly/api";
import { CLIP_TITLE_LENGTH, liveQueries, storeClip } from "@tokuly/core/live";
import { LIVE_ANSWERS } from "@tokuly/core/live/answers";
import { CLIP_FIELD_OF_REASON, clipTitleRule } from "@tokuly/core/live/rules";
import { Film, Loader, Pencil, Radio, Trash2, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdultsRating } from "#/components/adults-rating";
import { UserFace, UserLink, UserName } from "#/components/identity";
import { Avatar } from "#/components/ui/avatar";
import { Heading } from "#/components/ui/block";
import { ConfirmDialog } from "#/components/ui/confirm";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { NotRead } from "#/components/ui/not-read";
import { Page } from "#/components/ui/page";
import { PaneSpinner } from "#/components/ui/spinner";
import { CommentThread } from "#/features/comments";
import { EmojiText } from "#/features/emoji";
import {
  CommentAction,
  ContentActions,
  LikeAction,
  MoreAction,
  SaveAction,
  ShareAction,
} from "#/features/engagement";
import { playbackAgain, type ReadAgain, VideoPlayer } from "#/features/video";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { clipClient, liveKeys } from "../api";
import { formatMoment } from "../parts";
import { clock } from "../player/live-player";
import { ClipStrip } from "./clip-list";

const { ClipStatus } = live;

/** `/clip/<id>`: a clip playing, who cut it from what, and the way to the whole thing. */
export function ClipScreen({ clipId }: { clipId: string }) {
  const { t } = useTranslation("live");
  const query = useQuery(liveQueries.clip(clipClient, clipId));
  if (query.isPending) return <PaneSpinner />;
  return (
    <Page title={t("clip.pageTitle")} back="/live">
      {query.data ? (
        <ClipView clip={query.data} readAgain={playbackAgain(query)} />
      ) : (
        <NotRead
          query={query}
          namespace="live"
          gone={
            <Link
              to="/live"
              className="pressable sticker inline-flex h-11 items-center rounded-full bg-brand px-5 text-[15px] font-bold text-on-brand"
            >
              {t("back")}
            </Link>
          }
        />
      )}
    </Page>
  );
}

function ClipView({ clip, readAgain }: { clip: live.Clip; readAgain: ReadAgain }) {
  const { t, i18n } = useTranslation("live");
  const me = useMe();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  // A clip can come without its creator, and a guest has no ID either.
  const mine = Boolean(clip.creator && clip.creator.id === me?.user?.id);
  const subject = { type: common.SubjectType.CLIP, id: clip.id };
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const form = useAppForm({
    defaultValues: { title: clip.title },
    onSubmit: async ({ value, formApi }) => {
      try {
        const response = await clipClient().updateClip({
          clipId: clip.id,
          title: value.title.trim(),
        });
        if (response.clip) storeClip(queryClient, response.clip);
        setRenaming(false);
        say(LIVE_ANSWERS, "clip.renamed");
      } catch (error) {
        showRefusal(formApi, error, CLIP_FIELD_OF_REASON, "live");
      }
    },
  });
  const remove = useMutation({
    mutationFn: () => clipClient().deleteClip({ clipId: clip.id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: liveKeys.clips });
      say(LIVE_ANSWERS, "clip.deleted");
      void navigate({ to: "/live" });
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "live" })),
  });

  const actions = [
    ...(mine
      ? [
          {
            label: t("clip.rename"),
            icon: <Pencil />,
            onSelect: () => setRenaming(true),
          },
        ]
      : []),
    ...(clip.canDelete
      ? [
          {
            label: t("clip.delete"),
            icon: <Trash2 />,
            danger: true,
            onSelect: () => setDeleting(true),
          },
        ]
      : []),
  ];
  const ready = clip.status === ClipStatus.READY;
  // Still being cut there is nothing to answer, and nothing is read for it; the actions have their places.
  const counted = ready ? subject : { ...subject, id: "" };

  return (
    <div data-testid="clip-page" data-status={clip.status}>
      <AdultsRating on={clip.adultsOnly} />
      {clip.status === ClipStatus.READY && clip.playback ? (
        <VideoPlayer
          source={clip.playback}
          readAgain={readAgain}
          title={clip.title}
          autoPlay
          shortcuts
        />
      ) : (
        <div className="grid aspect-video w-full place-items-center rounded-2xl bg-surface-3 p-6 text-center">
          {clip.status === ClipStatus.FAILED ? (
            <div className="flex flex-col items-center gap-2 text-ink-soft">
              <TriangleAlert className="size-8" />
              <p className="font-black">{t("clip.failedTitle")}</p>
              <p className="text-sm">{t("clip.failedBody")}</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-ink-soft" role="status">
              <Loader className="size-8 animate-spin" />
              <p className="font-black">{t("clip.processingTitle")}</p>
              <p className="text-sm">{t("clip.processingBody")}</p>
            </div>
          )}
        </div>
      )}
      <div className="mt-3 flex items-start gap-2">
        <Heading className="flex-1">
          <EmojiText text={clip.title} />
        </Heading>
      </div>
      <p className="mt-1 text-sm font-bold text-ink-soft">
        {clip.createdAt && formatMoment(Number(clip.createdAt.seconds) * 1000, i18n.language)}
        {" · "}
        {t("clip.seconds", { seconds: clip.durationSeconds.toFixed(1) })}
      </p>
      <ContentActions className="mt-2">
        <LikeAction subject={counted} />
        <CommentAction
          subject={counted}
          disabled={!ready}
          onOpen={() =>
            document
              .getElementById("clip-comments")
              ?.scrollIntoView({ behavior: "smooth", block: "start" })
          }
        />
        <ShareAction subject={subject} title={clip.title} disabled={!ready} />
        <SaveAction subject={counted} />
        <MoreAction
          subject={subject}
          actions={actions}
          title={clip.title}
          label={clip.title}
          report={ready && !mine}
        />
      </ContentActions>

      <div className="mt-4 flex flex-col gap-2 rounded-2xl bg-surface-2 p-3">
        {clip.creator && (
          <UserLink user={clip.creator} className="flex items-center gap-2.5">
            <Avatar user={clip.creator} size="sm" />
            <span className="min-w-0 text-sm">
              <span className="block text-xs font-bold text-ink-faint">{t("clip.cutBy")}</span>
              <span className="block truncate font-black">
                <UserName user={clip.creator} link={false} />
              </span>
            </span>
          </UserLink>
        )}
        {clip.channel && (
          <div className="flex items-center gap-2.5">
            {/* Own layout, not UserRow or UserByline: the clip leads with its title; the channel and the clipper are lines under it. */}
            <UserFace channel={clip.channel} besideName size="sm" />
            <span className="min-w-0 text-sm">
              <span className="block text-xs font-bold text-ink-faint">{t("clip.cutFrom")}</span>
              <UserName channel={clip.channel} className="font-black" />
            </span>
          </div>
        )}
        <div className="mt-1 flex flex-wrap gap-2">
          {clip.videoId ? (
            <Link
              to="/watch/$videoId"
              params={{ videoId: clip.videoId }}
              search={{ t: String(Math.floor(clip.startSeconds)) }}
              className="pressable sticker-sm inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-black"
            >
              <Film className="size-4" />
              {t("clip.watchSource", { clock: clock(clip.startSeconds) })}
            </Link>
          ) : (
            clip.streamId && (
              <Link
                to="/live/$streamId"
                params={{ streamId: clip.streamId }}
                className="pressable sticker-sm inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-black"
              >
                <Radio className="size-4" />
                {t("clip.watchStream")}
              </Link>
            )
          )}
        </div>
        {clip.sourceTitle && (
          <p className="truncate text-xs font-bold text-ink-faint">
            <EmojiText text={clip.sourceTitle} />
          </p>
        )}
      </div>
      {ready && (
        <div id="clip-comments" className="mt-6 scroll-mt-4">
          <CommentThread subject={subject} />
        </div>
      )}
      {/* Under the comments, which come once the clip is made: before that they would push it down. */}
      {clip.channel && clip.status !== ClipStatus.PROCESSING && (
        <ClipStrip kind="channel" id={clip.channel.id} className="mt-5" />
      )}

      <form.AppForm>
        <FormDialog
          open={renaming}
          onOpenChange={setRenaming}
          title={t("clip.rename")}
          cancelLabel={false}
          submitLabel={t("common:actions.save")}
        >
          <form.AppField name="title" validators={{ onChange: clipTitleRule }}>
            {(field) => (
              <field.TextField
                namespace="live"
                label={t("clip.titleLabel")}
                maxLength={CLIP_TITLE_LENGTH}
              />
            )}
          </form.AppField>
        </FormDialog>
      </form.AppForm>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t("clip.deleteTitle")}
        description={t("clip.deleteBody")}
        confirmLabel={t("clip.delete")}
        danger
        send={() => remove.mutateAsync()}
      />
    </div>
  );
}
