import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { media, stamp, toDate } from "@tokuly/api";
import {
  keptFromStore,
  nameFromFile,
  netEarnings,
  type PackListing,
  packChanged,
  type packChanges,
  packState,
  STAMP_ADD_BATCH,
  STAMP_META_FIELDS,
  stampKeys,
  stampTextChanges,
} from "@tokuly/core/stamps";
import {
  Crown,
  ExternalLink,
  FilePlus2,
  MoreHorizontal,
  Pencil,
  Scissors,
  Send,
  Trash2,
  Undo2,
} from "lucide-react";
import { type ReactNode, useState } from "react";
import { toast } from "sonner";
import { usePictureUpload } from "#/components/picture-upload";
import { Button } from "#/components/ui/button";
import { Chip } from "#/components/ui/card";
import { Coins } from "#/components/ui/coins";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { refuseFields, useAppForm } from "#/components/ui/form";
import { Menu } from "#/components/ui/menu";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { Sortable } from "#/components/ui/sortable";
import { useFilePicker } from "#/features/media";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { useTranslation } from "#/lib/use-translation";
import { useMe } from "#/stores/session";
import { studioClient, usePack } from "./api";
import { StampMaker } from "./editor/stamp-maker";
import { PackFormDialog } from "./pack-form";
import { PackStats } from "./pack-stats";
import { PackCover, SectionHeading, StampTile, StatusChip } from "./parts";
import { StampImage } from "./stamp-image";
import { StampMetaFields } from "./stamp-meta";

/** Files the "add files" button takes: still and animated images, and dotLottie animations. */
const READY_MADE = "image/png,image/webp,image/gif,image/apng,image/jpeg,.lottie";

/** One pack in the creator studio: its listing, its stamps, its way through review, and its numbers. */
export function StudioPackScreen({ packId }: { packId: string }) {
  const { t } = useTranslation("stamps");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: pack, isPending, isError } = usePack(packId);
  const profile = useQuery({
    queryKey: stampKeys.creatorProfile,
    queryFn: async () => (await studioClient().getCreatorProfile({})).profile,
  });

  const [editingListing, setEditingListing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmUnpublish, setConfirmUnpublish] = useState(false);
  const [making, setMaking] = useState(false);
  const [editingStamp, setEditingStamp] = useState<string>();
  const [upload, setUpload] = useState<{ done: number; total: number } | null>(null);
  const picture = usePictureUpload({
    purpose: media.AssetPurpose.STAMP,
    namespace: "stamps",
    // Said once for all of them, at the end.
    onRefused: () => {},
  });
  const fileInput = useFilePicker({
    accept: READY_MADE,
    multiple: true,
    onPick: (files) => void addFiles(files),
    label: t("studio.pack.addFiles"),
  });

  const summary = pack?.summary;
  const kept = keptFromStore(useMe(), summary?.official);
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: "stamps" }));

  /** Shows the pack as the server now has it, and lets every list that includes it catch up. */
  const apply = (next: stamp.Pack | undefined) => void packChanged(queryClient, next, packId);

  const submit = useMutation({
    mutationFn: () => studioClient().submitPack({ packId: summary!.id }),
    onSuccess: (response) => {
      apply(response.pack);
      toast.success(
        response.pack?.summary?.status === stamp.PackStatus.PUBLISHED
          ? t("toast.published")
          : t("toast.submitted"),
      );
    },
    onError,
  });
  const unpublish = useMutation({
    mutationFn: () => studioClient().unpublishPack({ packId: summary!.id }),
    onSuccess: (response) => {
      apply(response.pack);
      setConfirmUnpublish(false);
      toast.success(t("toast.unpublished"));
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: () => studioClient().deletePack({ packId: summary!.id }),
    onSuccess: async () => {
      setConfirmDelete(false);
      toast.success(t("toast.packDeleted"));
      await navigate({ to: "/stamps/studio" });
      await queryClient.invalidateQueries({ queryKey: stampKeys.all });
    },
    onError,
  });
  const reorder = useMutation({
    mutationFn: (ordered: stamp.Stamp[]) =>
      studioClient().reorderStamps({
        packId: summary!.id,
        stampIds: ordered.map((item) => item.stampRef!.id),
      }),
    // The grid keeps the dropped order while the server confirms it.
    onMutate: (ordered) =>
      queryClient.setQueryData<stamp.Pack>(
        stampKeys.pack(packId),
        (current) => current && { ...current, stamps: ordered },
      ),
    onSuccess: (response) => apply(response.pack),
    onError: (error) => {
      onError(error);
      return queryClient.invalidateQueries({ queryKey: stampKeys.pack(packId) });
    },
  });

  const saveListing = async (_: PackListing, changes: ReturnType<typeof packChanges>) => {
    const response = await studioClient().updatePack({ packId: summary!.id, ...changes });
    apply(response.pack);
    toast.success(t("toast.packSaved"));
  };

  /** Uploads ready-made files one after another and adds what made it to the pack. */
  const addFiles = async (files: File[]) => {
    if (!summary || files.length === 0) return;
    const { room } = packState(pack!, profile.data, kept);
    const accepted = files.slice(0, room);
    if (accepted.length < files.length) toast(t("studio.pack.tooMany", { count: room }));
    if (accepted.length === 0) return;

    setUpload({ done: 0, total: accepted.length });
    const ready: { assetId: string; name: string }[] = [];
    let failed = 0;
    for (const [index, file] of accepted.entries()) {
      const sent = await picture.send(file);
      if (sent) ready.push({ assetId: sent.asset.id, name: nameFromFile(file.name) });
      else failed++;
      setUpload({ done: index + 1, total: accepted.length });
    }
    try {
      for (let start = 0; start < ready.length; start += STAMP_ADD_BATCH) {
        apply(
          (
            await studioClient().addStamps({
              packId: summary.id,
              stamps: ready.slice(start, start + STAMP_ADD_BATCH),
            })
          ).pack,
        );
      }
      if (ready.length > 0) toast.success(t("toast.stampsAdded", { count: ready.length }));
    } catch (error) {
      onError(error);
    }
    if (failed > 0) toast.error(t("studio.pack.uploadFailed", { count: failed }));
    setUpload(null);
  };

  if (isPending) {
    return (
      <Page title=" " back="/stamps/studio" wide>
        <div className="grid gap-5 md:grid-cols-[22rem_1fr]">
          <Skeleton className="h-80" />
          <Skeleton className="h-96" />
        </div>
      </Page>
    );
  }
  if (isError || !pack || !summary || !summary.viewer?.canManage) {
    return (
      <Page title={t("studio.title")} back="/stamps/studio" wide>
        <EmptyState
          emoji="🗝️"
          title={t("studio.pack.notYours")}
          body={t("studio.pack.notYoursBody")}
        />
      </Page>
    );
  }

  const { inReview, live, fixed, editable, canAdd, max, room, coverId, allPending } = packState(
    pack,
    profile.data,
    kept,
  );
  const full = room === 0;
  const editing = pack.stamps.find((item) => item.stampRef?.id === editingStamp);

  return (
    <Page
      title={summary.name}
      back="/stamps/studio"
      wide
      actions={
        <Menu
          title={pack.summary?.name ?? t("studio.pack.menu")}
          trigger={
            <Button size="icon-sm" variant="ghost" aria-label={t("studio.pack.menu")}>
              <MoreHorizontal className="size-5" />
            </Button>
          }
          actions={[
            {
              label: t("studio.pack.viewInStore"),
              icon: <ExternalLink />,
              onSelect: () =>
                void navigate({
                  to: "/stamps/$packId",
                  params: { packId: summary.shortId || summary.id },
                }),
            },
            {
              label: t("studio.pack.delete"),
              icon: <Trash2 />,
              danger: true,
              onSelect: () => setConfirmDelete(true),
            },
          ]}
        />
      }
    >
      <div className="grid items-start gap-5 md:grid-cols-[22rem_1fr]">
        <div className="flex flex-col gap-4">
          <StatusPanel
            pack={pack}
            kept={kept}
            submitting={submit.isPending}
            withdrawing={unpublish.isPending}
            onSubmit={() => submit.mutate()}
            onWithdraw={() => (live ? setConfirmUnpublish(true) : unpublish.mutate())}
          />

          <section
            className="sticker flex flex-col gap-3 rounded-card bg-surface p-4"
            aria-label={t("studio.pack.listing")}
          >
            <div className="flex items-center gap-3">
              <PackCover pack={summary} className="size-20 shrink-0" />
              <div className="min-w-0 flex-1">
                <h2 className="text-lg leading-tight font-black break-words">{summary.name}</h2>
                <p className="mt-1 text-sm font-bold text-ink-soft">
                  {summary.price > 0 ? <Coins amount={summary.price} size="sm" /> : t("free")}
                  {summary.official && <span className="ml-2 text-brand">{t("official")}</span>}
                </p>
              </div>
            </div>
            {pack.description ? (
              <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
                {pack.description}
              </p>
            ) : (
              <p className="text-sm text-ink-faint">{t("studio.pack.noDescription")}</p>
            )}
            {summary.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {summary.tags.map((tag) => (
                  <Chip key={tag}>#{tag}</Chip>
                ))}
              </div>
            )}
            {summary.price > 0 && !summary.official && profile.data && (
              <p className="flex flex-wrap items-center gap-1.5 text-xs font-bold text-ink-soft">
                {t("form.earnings", { fee: profile.data.feePercent })}
                <Coins
                  amount={netEarnings(summary.price, profile.data.feePercent)}
                  size="sm"
                  className="text-ink"
                />
              </p>
            )}
            <Button
              variant="secondary"
              size="sm"
              className="self-start"
              icon={<Pencil className="size-4" />}
              disabled={!editable}
              onClick={() => setEditingListing(true)}
            >
              {t("studio.pack.editListing")}
            </Button>
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          <section aria-label={t("pack.stamps")}>
            <SectionHeading
              title={
                <>
                  {t("pack.stamps")}
                  <span className="ml-2 text-sm font-bold text-ink-faint tabular-nums">
                    {summary.stampCount} / {max}
                  </span>
                </>
              }
            />
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <Button
                size="sm"
                variant="lime"
                icon={<Scissors className="size-4" />}
                disabled={!canAdd || full || upload !== null}
                onClick={() => setMaking(true)}
              >
                {t("studio.pack.makeStamp")}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                icon={<FilePlus2 className="size-4" />}
                disabled={!canAdd || full}
                loading={upload !== null}
                onClick={fileInput.open}
                labels={[
                  t("studio.pack.uploading", { done: 88, total: 88 }),
                  t("studio.pack.addFiles"),
                ]}
              >
                {upload ? t("studio.pack.uploading", upload) : t("studio.pack.addFiles")}
              </Button>
              {fileInput.node}
              {/* The one on its way, in a place it always has. */}
              <span className="relative size-20 overflow-hidden rounded-2xl">
                {picture.sending && (
                  <img src={picture.sending} alt="" className="size-full object-contain" />
                )}
                {picture.veil}
              </span>
            </div>
            <p className="mb-2 px-1 text-xs leading-relaxed text-ink-faint">
              {inReview
                ? t("studio.pack.lockedInReview")
                : fixed
                  ? t("studio.pack.lockedKept")
                  : live && !canAdd
                    ? t("studio.pack.lockedLive")
                    : pack.stamps.length > 1
                      ? t("studio.pack.stampsHint")
                      : t("studio.pack.filesHint")}
            </p>

            {pack.stamps.length === 0 ? (
              <EmptyState
                emoji="🖼️"
                title={t("studio.pack.noStamps")}
                body={t("studio.pack.noStampsBody")}
              />
            ) : (
              <Sortable
                items={pack.stamps}
                getKey={(item) => item.stampRef?.id ?? ""}
                onReorder={(ordered) => reorder.mutate(ordered)}
                grab="press"
                disabled={!editable}
                className="sticker grid grid-cols-4 gap-1 rounded-card bg-surface p-2 sm:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8"
              >
                {(item, { grip, dragging }) => (
                  <div {...grip} className={cn("rounded-2xl", dragging && "bg-brand-soft")}>
                    <StampTile
                      item={item}
                      hidePending={allPending}
                      onPress={(pressed) => setEditingStamp(pressed.stampRef?.id)}
                    >
                      {item.stampRef?.id === coverId && (
                        <span className="pointer-events-none absolute top-0.5 left-0.5 grid size-5 place-items-center rounded-full border-2 border-ink bg-sun text-[#17122b]">
                          <Crown className="size-2.5" aria-label={t("studio.pack.cover")} />
                        </span>
                      )}
                    </StampTile>
                  </div>
                )}
              </Sortable>
            )}
          </section>

          <section aria-label={t("stats.title")}>
            <SectionHeading title={t("stats.title")} />
            {summary.publishedAt || summary.installCount > 0n ? (
              <PackStats packId={summary.id} paid={summary.price > 0} />
            ) : (
              <p className="rounded-2xl border-2 border-dashed border-line px-4 py-8 text-center text-sm font-bold text-ink-faint">
                {t("stats.notYet")}
              </p>
            )}
          </section>
        </div>
      </div>

      <PackFormDialog
        open={editingListing}
        onOpenChange={setEditingListing}
        title={t("studio.pack.editListing")}
        submitLabel={t("common:actions.save")}
        initial={{
          name: summary.name,
          description: pack.description,
          tags: summary.tags,
          price: summary.price,
        }}
        limits={profile.data}
        official={summary.official}
        onSubmit={saveListing}
      />
      <StampMaker
        open={making}
        onOpenChange={setMaking}
        title={t("studio.pack.makeTitle")}
        submitLabel={t("studio.pack.makeSubmit")}
        onSubmit={async (made) => {
          apply((await studioClient().addStamps({ packId: summary.id, stamps: [made] })).pack);
          toast.success(t("toast.stampsAdded", { count: 1 }));
        }}
      />
      {editing && (
        <StampEditor
          key={editingStamp}
          item={editing}
          locked={inReview}
          fixed={fixed}
          isCover={editing.stampRef?.id === coverId}
          allPending={allPending}
          packId={summary.id}
          onClose={() => setEditingStamp(undefined)}
          onChanged={apply}
        />
      )}
      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        title={t("studio.pack.deleteTitle")}
        description={t("studio.pack.deleteBody", { name: summary.name })}
        confirmLabel={t("studio.pack.delete")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
      <ConfirmDialog
        open={confirmUnpublish}
        onOpenChange={setConfirmUnpublish}
        title={t("studio.pack.unpublishTitle")}
        description={
          kept
            ? `${t("studio.pack.unpublishBody")} ${t("studio.keptFromStore")}`
            : t("studio.pack.unpublishBody")
        }
        confirmLabel={t("studio.pack.unpublish")}
        loading={unpublish.isPending}
        onConfirm={() => unpublish.mutate()}
      />
    </Page>
  );
}

const PANEL_TINT: Record<number, string> = {
  [stamp.PackStatus.DRAFT]: "bg-surface",
  [stamp.PackStatus.IN_REVIEW]: "bg-sun text-[#17122b]",
  [stamp.PackStatus.PUBLISHED]: "bg-lime text-[#17122b]",
  [stamp.PackStatus.REJECTED]: "bg-surface",
  [stamp.PackStatus.REMOVED]: "bg-surface",
};

/** Where the pack is on its way to the store, and the one step that moves it on. */
function StatusPanel({
  pack,
  kept,
  submitting,
  withdrawing,
  onSubmit,
  onWithdraw,
}: {
  pack: stamp.Pack;
  /** The store takes none of the creator's packs (under 16). */
  kept: boolean;
  submitting: boolean;
  withdrawing: boolean;
  onSubmit(): void;
  onWithdraw(): void;
}) {
  const { t, i18n } = useTranslation("stamps");
  const summary = pack.summary!;
  const review = pack.review;
  const { status, declined, submittable, pendingStamps } = packState(pack, undefined, kept);
  const submitted = toDate(review?.submittedAt);
  // On coloured panels the secondary text takes the panel's ink instead of the theme's soft ink.
  const coloured = status === stamp.PackStatus.IN_REVIEW || status === stamp.PackStatus.PUBLISHED;
  const soft = coloured ? "text-[#17122b]/75" : "text-ink-soft";

  const lead: Record<number, string> = {
    [stamp.PackStatus.DRAFT]: review?.needsReview
      ? t("studio.pack.draftLead")
      : t("studio.pack.draftLeadTrusted"),
    [stamp.PackStatus.IN_REVIEW]: t("studio.pack.inReviewLead"),
    [stamp.PackStatus.PUBLISHED]: t("studio.pack.publishedLead"),
    [stamp.PackStatus.REJECTED]: t("studio.pack.rejectedLead"),
    [stamp.PackStatus.REMOVED]: t("studio.pack.removedLead"),
  };

  let action: ReactNode = null;
  if (submittable) {
    action = !kept && (
      <Button
        icon={<Send className="size-4" />}
        loading={submitting}
        disabled={summary.stampCount === 0}
        onClick={onSubmit}
      >
        {declined
          ? t("studio.pack.resubmit")
          : review?.needsReview
            ? t("studio.pack.submit")
            : t("studio.pack.publish")}
      </Button>
    );
  } else {
    action = (
      <Button
        variant="secondary"
        icon={<Undo2 className="size-4" />}
        loading={withdrawing}
        onClick={onWithdraw}
      >
        {status === stamp.PackStatus.IN_REVIEW
          ? t("studio.pack.withdraw")
          : t("studio.pack.unpublish")}
      </Button>
    );
  }

  return (
    <section
      className={cn(
        "sticker flex flex-col gap-3 rounded-card p-4",
        PANEL_TINT[status] ?? "bg-surface",
      )}
      aria-label={t("studio.pack.status")}
      data-testid="pack-status"
    >
      <div className="flex items-center gap-2">
        <StatusChip
          status={status}
          className={coloured ? "border-2 border-ink bg-surface text-ink" : undefined}
        />
        {status === stamp.PackStatus.IN_REVIEW && submitted && (
          <span className={cn("text-xs font-bold", soft)}>
            {t("studio.pack.submittedOn", { date: submitted.toLocaleDateString(i18n.language) })}
          </span>
        )}
      </div>
      <p className={cn("text-sm leading-relaxed font-bold", soft)}>
        {kept && status !== stamp.PackStatus.PUBLISHED
          ? t("studio.keptFromStore")
          : (lead[status] ?? lead[stamp.PackStatus.DRAFT])}
      </p>
      {declined && review?.note && (
        <blockquote
          className="rounded-2xl border-2 border-danger bg-surface px-3 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap"
          data-testid="review-note"
        >
          <span className="block text-xs font-black text-danger">{t("studio.pack.reason")}</span>
          {review.note}
        </blockquote>
      )}
      {pendingStamps > 0 && (
        <p className={cn("text-xs font-bold", soft)}>
          {t("studio.pack.pendingStamps", { count: pendingStamps })}
        </p>
      )}
      {submittable && !kept && summary.stampCount === 0 && (
        <p className="text-xs font-bold text-ink-faint">{t("studio.pack.needStamps")}</p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        {action}
        {status === stamp.PackStatus.PUBLISHED && (
          <Link
            to="/stamps/$packId"
            params={{ packId: summary.shortId || summary.id }}
            className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-bold underline-offset-4 hover:underline"
          >
            <ExternalLink className="size-4" />
            {t("studio.pack.viewInStore")}
          </Link>
        )}
      </div>
    </section>
  );
}

/** Edits one stamp of a pack: its name and search words, whether it is the cover, or removes it. */
function StampEditor({
  item,
  locked,
  fixed,
  isCover,
  allPending,
  packId,
  onClose,
  onChanged,
}: {
  item: stamp.Stamp;
  /** Every stamp of the pack awaits review, so saying it of this one tells nothing. */
  allPending: boolean;
  /** The pack is in review: nothing can be changed. */
  locked: boolean;
  /** Published by someone the store takes nothing from: the stamp can only be taken out. */
  fixed: boolean;
  isCover: boolean;
  packId: string;
  onClose(): void;
  onChanged(pack: stamp.Pack | undefined): void;
}) {
  const { t } = useTranslation("stamps");
  const queryClient = useQueryClient();
  const ref = item.stampRef!;
  const [confirmRemove, setConfirmRemove] = useState(false);
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: "stamps" }));

  // The stamp as it was when the editor opened: a save sends only what differs from it.
  const [opened] = useState({
    name: ref.name,
    emoji: item.emoji,
    keywords: item.keywords.join(" "),
  });
  const form = useAppForm({
    defaultValues: opened,
    onSubmit: async ({ value }) => {
      try {
        await studioClient().updateStamp({
          stampId: ref.id,
          ...stampTextChanges(opened, value),
        });
        // The answer carries only the stamp; the pack is read again so every copy of it agrees.
        await packChanged(queryClient, undefined);
        toast.success(t("toast.renamed"));
        onClose();
      } catch (error) {
        const message = refuseFields(form, error, STAMP_META_FIELDS, "stamps");
        if (message) toast.error(message);
      }
    },
  });
  const cover = useMutation({
    mutationFn: () => studioClient().updatePack({ packId, coverStampId: ref.id }),
    onSuccess: (response) => {
      onChanged(response.pack);
      toast.success(t("toast.coverSet"));
      // What was typed is still to be saved.
      if (Object.keys(stampTextChanges(opened, form.state.values)).length === 0) onClose();
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: () => studioClient().removeStamp({ stampId: ref.id }),
    onSuccess: (response) => {
      onChanged(response.pack);
      toast.success(t("toast.stampRemoved"));
      onClose();
    },
    onError,
  });

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && onClose()} title={t("studio.pack.editStamp")}>
        <form.AppForm>
          <form.Form className="flex flex-col gap-4">
            <div className="grid place-items-center rounded-[1.75rem] bg-surface-2 py-4">
              <StampImage stamp={ref} size={144} play="always" />
            </div>
            {item.pendingReview && !allPending && (
              <p className="rounded-2xl bg-sun px-3 py-2 text-center text-sm font-bold text-[#17122b]">
                {t("studio.pack.stampPending")}
              </p>
            )}
            {locked || fixed ? (
              <p className="text-center text-sm font-bold text-ink-soft">
                {t(locked ? "studio.pack.lockedInReview" : "studio.pack.lockedKept")}
              </p>
            ) : (
              <StampMetaFields form={form} />
            )}
            {!locked && (
              <div className="flex flex-wrap justify-between gap-2">
                <div className="flex gap-1">
                  {!fixed && (
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<Crown className="size-4" />}
                      disabled={isCover}
                      loading={cover.isPending}
                      onClick={() => cover.mutate()}
                      labels={[t("studio.pack.isCover"), t("studio.pack.setCover")]}
                    >
                      {isCover ? t("studio.pack.isCover") : t("studio.pack.setCover")}
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-danger"
                    icon={<Trash2 className="size-4" />}
                    onClick={() => setConfirmRemove(true)}
                  >
                    {t("studio.pack.removeStamp")}
                  </Button>
                </div>
                {!fixed && <form.SubmitButton>{t("common:actions.save")}</form.SubmitButton>}
              </div>
            )}
          </form.Form>
        </form.AppForm>
      </Dialog>
      <ConfirmDialog
        open={confirmRemove}
        onOpenChange={setConfirmRemove}
        title={t("studio.pack.removeStampTitle")}
        description={t("studio.pack.removeStampBody")}
        confirmLabel={t("studio.pack.removeStamp")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate(undefined, { onSettled: () => setConfirmRemove(false) })}
      />
    </>
  );
}
