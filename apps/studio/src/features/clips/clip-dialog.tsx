import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { live, toMillis } from "@tokuly/api";
import { CLIP_TITLE_LENGTH, liveKeys, liveQueries, storeClip } from "@tokuly/core/live";
import { ExternalLink, Link2, Loader, Pencil, Trash2, TriangleAlert } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "#/components/button";
import { ConfirmDialog, Dialog } from "#/components/dialog";
import { LoadFailed } from "#/components/load-failed";
import { RECORDING_BOX, Recording } from "#/components/recording";
import { useAccountTimeZone, useMe } from "#/lib/account";
import { clipClient } from "#/lib/api";
import { cn } from "#/lib/cn";
import { clipUrl, copyClipLink } from "#/lib/copy-link";
import { openInBrowser } from "#/lib/desktop";
import { errorMessage } from "#/lib/errors";

const { ClipStatus } = live;

/** One clip of the channel: watch it, share it, rename one's own, delete any. */
export function ClipDialog({ clipId, onClose }: { clipId: string; onClose(): void }) {
  const { t } = useTranslation("live");
  return (
    <Dialog open={clipId !== ""} onClose={onClose} title={t("clip.pageTitle")} wide>
      <Loaded clipId={clipId} onClose={onClose} />
    </Dialog>
  );
}

function Loaded({ clipId, onClose }: { clipId: string; onClose(): void }) {
  const { t } = useTranslation("live");
  const query = useQuery(liveQueries.clip(clipClient, clipId));
  if (query.isPending)
    return <div className={cn(RECORDING_BOX, "animate-pulse rounded-control bg-surface-2")} />;
  if (query.isLoadingError) return <LoadFailed query={query} />;
  if (!query.data)
    return (
      <div className="py-6 text-center">
        <p className="font-black">{t("clip.notFoundTitle")}</p>
        <p className="mt-1 text-sm text-ink-soft">{t("clip.notFoundBody")}</p>
      </div>
    );
  return <ClipDetails clip={query.data} onDeleted={onClose} />;
}

function ClipDetails({ clip, onDeleted }: { clip: live.Clip; onDeleted(): void }) {
  const { t, i18n } = useTranslation("live");
  const timeZone = useAccountTimeZone();
  const me = useMe();
  // The server names the creator to themselves also on a clip that speaks as the channel.
  const mine = Boolean(clip.creator && clip.creator.id === me?.user?.id);
  const queryClient = useQueryClient();
  const [renaming, setRenaming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const remove = useMutation({
    mutationFn: () => clipClient().deleteClip({ clipId: clip.id }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: liveKeys.clipLists });
      toast.success(t("clip.deleted"));
      onDeleted();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  const ready = clip.status === ClipStatus.READY;
  return (
    <div className="flex flex-col gap-3" data-testid="clip" data-status={clip.status}>
      {clip.playback ? (
        <Recording source={clip.playback} title={clip.title} />
      ) : (
        <Unplayable failed={clip.status === ClipStatus.FAILED} />
      )}
      {renaming ? (
        <Rename clip={clip} onDone={() => setRenaming(false)} />
      ) : (
        <div className="flex h-12 items-center gap-2">
          <h3 className="line-clamp-2 min-w-0 flex-1 leading-snug font-black">{clip.title}</h3>
          {mine && (
            <Button variant="ghost" size="sm" icon={<Pencil />} onClick={() => setRenaming(true)}>
              {t("clip.rename")}
            </Button>
          )}
        </div>
      )}
      <p className="text-xs font-bold text-ink-soft">
        {[
          clip.creator && t("clip.by", { name: clip.creator.displayName }),
          t("clip.seconds", { seconds: clip.durationSeconds.toFixed(1) }),
          clip.createdAt &&
            new Date(toMillis(clip.createdAt)).toLocaleString(i18n.language, {
              dateStyle: "medium",
              timeStyle: "short",
              timeZone,
            }),
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <footer className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          icon={<Link2 />}
          disabled={!ready}
          onClick={() => void copyClipLink(clip)}
        >
          {t("studio:link.copy")}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          icon={<ExternalLink />}
          onClick={() => void openInBrowser(clipUrl(clip))}
        >
          {t("studio:clips.openPage")}
        </Button>
        <span className="flex-1" />
        {clip.canDelete && (
          <Button variant="ghost" size="sm" icon={<Trash2 />} onClick={() => setDeleting(true)}>
            {t("clip.delete")}
          </Button>
        )}
      </footer>
      <ConfirmDialog
        open={deleting}
        onClose={() => setDeleting(false)}
        title={t("clip.deleteTitle")}
        description={t("clip.deleteBody")}
        confirmLabel={t("clip.delete")}
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </div>
  );
}

function Unplayable({ failed }: { failed: boolean }) {
  const { t } = useTranslation("live");
  return (
    <div
      className={cn(
        RECORDING_BOX,
        "grid place-items-center rounded-control bg-surface-3 p-6 text-center text-ink-soft",
      )}
      role="status"
    >
      <div className="flex flex-col items-center gap-2">
        {failed ? <TriangleAlert className="size-8" /> : <Loader className="size-8 animate-spin" />}
        <p className="font-black">{t(failed ? "clip.failedTitle" : "clip.processingTitle")}</p>
        <p className="text-sm">{t(failed ? "clip.failedBody" : "clip.processingBody")}</p>
      </div>
    </div>
  );
}

/** In the title's place, and as high, so that nothing below it moves. */
function Rename({ clip, onDone }: { clip: live.Clip; onDone(): void }) {
  const { t } = useTranslation("live");
  const queryClient = useQueryClient();
  const [title, setTitle] = useState(clip.title);
  const rename = useMutation({
    mutationFn: () => clipClient().updateClip({ clipId: clip.id, title: title.trim() }),
    onSuccess: (answer) => {
      if (answer.clip) storeClip(queryClient, answer.clip);
      toast.success(t("clip.renamed"));
      onDone();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  return (
    <form
      className="flex h-12 items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (title.trim() && !rename.isPending) rename.mutate();
      }}
    >
      <input
        className="h-11 min-w-0 flex-1 rounded-control border-2 border-line bg-surface px-3 font-bold focus:border-brand"
        aria-label={t("clip.titleLabel")}
        value={title}
        maxLength={CLIP_TITLE_LENGTH}
        onChange={(event) => setTitle(event.target.value)}
      />
      <Button size="sm" variant="ghost" onClick={onDone}>
        {t("common:actions.cancel")}
      </Button>
      <Button size="sm" type="submit" loading={rename.isPending} disabled={!title.trim()}>
        {t("common:actions.save")}
      </Button>
    </form>
  );
}
