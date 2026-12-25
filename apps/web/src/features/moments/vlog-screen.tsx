import { Link } from "@tanstack/react-router";
import { common, create, isNotFound, media, type moments } from "@tokuly/api";
import { postSubject } from "@tokuly/core/engagement";
import { whereQuery } from "@tokuly/core/map";
import { vlogWhen } from "@tokuly/core/moments";
import { Suspense } from "react";
import { AdultsRating } from "#/components/adults-rating";
import { UserName, useNameOf } from "#/components/identity";
import { onDemand } from "#/components/on-demand";
import { Avatar } from "#/components/ui/avatar";
import { LoadFailed } from "#/components/ui/load-failed";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { CommentThread, commentsPart, showComments } from "#/features/comments";
import { EmojiText } from "#/features/emoji";
import { ActionTiles, ReactionBar } from "#/features/engagement";
import { usePostActions } from "#/features/engagement/post-actions";
import { NoteVideo } from "#/features/notes";
import { useTranslation } from "#/lib/use-translation";
import { useVlog } from "./api";

const StaticMapPreview = onDemand(
  () => import("#/features/map").then((module) => module.StaticMapPreview),
  "notice",
);

/** One 2-second vlog, as the caller may see it: the clip on a loop, its word, its place, its actions and the replies to it. */
export function VlogScreen({ vlogId, commentId }: { vlogId: string; commentId?: string }) {
  const nameOf = useNameOf();
  const { t } = useTranslation("moments");
  const { data: vlog, isPending, error, refetch } = useVlog(vlogId);
  const name = nameOf({ user: vlog?.author });
  const title = vlog?.mine
    ? t("vlog.detail.mineTitle")
    : name
      ? t("vlog.detail.title", { name })
      : t("vlog.title");

  return (
    <Page title={title} back={{ fallback: "/vlog" }}>
      {isPending ? (
        <Skeleton className="aspect-[3/4] w-full" />
      ) : vlog ? (
        <Vlog vlog={vlog} title={title} commentId={commentId} />
      ) : error && !isNotFound(error) ? (
        <LoadFailed error={error} retry={() => void refetch()} namespace="moments" />
      ) : (
        <div data-testid="vlog-gone">
          <EmptyState emoji="🫥" title={t("vlog.detail.gone")} body={t("vlog.detail.goneBody")} />
        </div>
      )}
    </Page>
  );
}

function Vlog({
  vlog,
  title,
  commentId,
}: {
  vlog: moments.Vlog;
  title: string;
  commentId?: string;
}) {
  const { t, i18n } = useTranslation("moments");
  const { id, author, video, where } = vlog;
  const { offers, runs, dialogs } = usePostActions(
    {
      post: { kind: "vlog", id },
      author,
      title: vlog.caption,
      placeId: where?.placeId,
      whereId: where?.id,
    },
    "page",
  );
  return (
    <div className="flex flex-col gap-4" data-testid="vlog-detail">
      <AdultsRating on={vlog.adultsOnly} />
      <div className="flex items-center gap-2.5">
        <Avatar user={author} size="md" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-black">
            <UserName user={author} link={false} />
          </p>
          <p className="text-xs text-ink-soft">{vlogWhen(i18n, vlog)}</p>
        </div>
      </div>
      {video?.hlsUrl || video?.mp4Url ? (
        <NoteVideo
          attachment={create(media.AttachmentSchema, { kind: media.AssetKind.VIDEO, video })}
          mine={vlog.mine}
          className="mx-auto"
        />
      ) : (
        <p className="grid aspect-[3/4] w-full place-items-center rounded-card bg-surface-3 text-sm text-ink-soft">
          {t("vlog.detail.unavailable")}
        </p>
      )}
      {vlog.caption && (
        <p className="text-lg font-bold">
          <EmojiText text={vlog.caption} />
        </p>
      )}
      {where?.point && (
        <Suspense fallback={<Skeleton className="aspect-video" />}>
          <Link
            to="/map"
            search={whereQuery({ placeId: where.placeId, location: where.point }) ?? {}}
            className="block rounded-2xl"
            data-testid="vlog-place"
          >
            <StaticMapPreview
              lat={where.point.lat}
              lng={where.point.lng}
              label={t("vlog.detail.place")}
              className="aspect-video w-full rounded-2xl"
            />
          </Link>
        </Suspense>
      )}
      <div className="min-h-11">
        <ReactionBar subject={postSubject("vlog", id)} like={false} />
      </div>
      <ActionTiles offers={offers} about={title} runs={{ ...runs, comments: showComments }} />
      <div {...commentsPart}>
        <CommentThread
          subject={postSubject("vlog", id)}
          subjectAuthor={author && create(common.AuthorSchema, { user: author })}
          focusCommentId={commentId}
        />
      </div>
      {dialogs}
    </div>
  );
}
