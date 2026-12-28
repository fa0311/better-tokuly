import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "@tanstack/react-router";
import { isNotFound, media, shorts } from "@tokuly/api";
import {
  carryShortEdits,
  imageUrl,
  type ShortForm,
  shortForm,
  shortFormChanges,
  soundTitle,
} from "@tokuly/core/shorts";
import { SHORTS_ANSWERS } from "@tokuly/core/shorts/answers";
import { BarChart3, Music2, Play, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BeingChecked } from "#/components/being-checked";
import { useNameOf } from "#/components/identity";
import { useLeaveGuard } from "#/components/leave-guard";
import { SoundLink } from "#/components/named-links";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { LoadFailed } from "#/components/ui/load-failed";
import { EmptyState, Page, Skeleton } from "#/components/ui/page";
import { SteadyText } from "#/components/ui/steady-text";
import { EmojiText } from "#/features/emoji";
import { errorMessage, reasonText } from "#/lib/errors";
import { say } from "#/lib/say";
import { uploadAndProcess } from "#/lib/upload";
import { useTranslation } from "#/lib/use-translation";
import { useOwnPicture, useTakesLong } from "#/lib/withheld";
import {
  patchShortEverywhere,
  removeShortEverywhere,
  shortClient,
  shortKeys,
  useShort,
} from "../api";
import { CaptionField } from "./caption-field";
import { type CoverChoice, CoverPicker, type SavedImage } from "./cover-picker";
import { FormSection } from "./form-section";
import { useProcessingWatch } from "./my-shorts-screen";
import { SettingsFields } from "./settings-fields";

const { ShortStatus, CoverKind } = shorts;

/** `/shorts/studio/<id>`: change a short's caption, cover and audience, or delete it. */
export function EditScreen({ shortId }: { shortId: string }) {
  const { t } = useTranslation("shorts");
  const query = useShort(shortId);
  const short = query.data;
  const checking = useProcessingWatch(short);
  return (
    <Page title={t("edit.title")} back="/shorts/studio">
      {query.isPending ? (
        <Skeleton className="h-72 rounded-card" />
      ) : !short?.studio ? (
        // Someone else's short, or one that is gone: there is nothing to edit.
        query.error && !isNotFound(query.error) ? (
          <LoadFailed error={query.error} retry={() => void query.refetch()} namespace="shorts" />
        ) : (
          <EmptyState emoji="🫥" title={t("edit.missing")} />
        )
      ) : (
        <EditForm key={short.id} short={short} checking={checking} />
      )}
    </Page>
  );
}

function EditForm({
  short,
  checking,
}: {
  short: shorts.Short;
  /** Its upload is made and only being checked. */
  checking: boolean;
}) {
  const nameOf = useNameOf();
  const { t } = useTranslation(["shorts", "media"]);
  const long = useTakesLong(checking);
  const picture = useOwnPicture(short.cover, true);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(() => shortForm(short));
  // What the server last said: a save sends only what differs from it. The short read again while
  // the form is open moves it, and with it what was not touched here.
  const [saved, setSaved] = useState(form);
  const [seen, setSeen] = useState(short);
  if (seen !== short) {
    setSeen(short);
    setSaved(shortForm(short));
    setForm(carryShortEdits(saved, form, shortForm(short)));
  }
  const changes = shortFormChanges(saved, form);
  // `undefined` = keep the cover as it is.
  const [cover, setCover] = useState<CoverChoice | undefined>(undefined);
  const [deleting, setDeleting] = useState(false);
  const published = short.status === ShortStatus.PUBLISHED;
  const videoUrl = short.playback?.mp4Url ?? "";
  const coverUrl = imageUrl(short.cover, 120);
  const current: CoverChoice | SavedImage =
    short.coverKind === CoverKind.FRAME
      ? { kind: "frame", seconds: (short.studio?.coverOffsetMs ?? 0) / 1000 }
      : short.coverKind === CoverKind.IMAGE
        ? { kind: "saved", previewUrl: coverUrl ?? "" }
        : { kind: "poster" };

  const dirty = cover !== undefined || Object.keys(changes).length > 0;
  const guard = useLeaveGuard(dirty);

  const save = useMutation({
    mutationFn: async (_sent: { form: ShortForm; cover: CoverChoice | undefined }) => {
      const coverInput =
        cover?.kind === "frame"
          ? { cover: { case: "offsetMs" as const, value: Math.round(cover.seconds * 1000) } }
          : cover?.kind === "poster"
            ? { cover: { case: "poster" as const, value: true } }
            : cover?.kind === "image"
              ? {
                  cover: {
                    case: "assetId" as const,
                    value: (
                      await uploadAndProcess(cover.file, { purpose: media.AssetPurpose.THUMBNAIL })
                    ).id,
                  },
                }
              : undefined;
      return shortClient().updateShort({ shortId: short.id, ...changes, cover: coverInput });
    },
    onSuccess: ({ short: updated }, sent) => {
      if (updated) {
        patchShortEverywhere(queryClient, short.id, () => updated);
        setSaved(shortForm(updated));
        setForm((now) => carryShortEdits(sent.form, now, shortForm(updated)));
      }
      // Chosen since, it is not the one that was sent.
      setCover((now) => (now === sent.cover ? undefined : now));
      void queryClient.invalidateQueries({ queryKey: shortKeys.lists });
      say(SHORTS_ANSWERS, "edit.saved");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "shorts" })),
  });
  const remove = useMutation({
    mutationFn: () => shortClient().deleteShort({ shortId: short.id }),
    onSuccess: () => {
      removeShortEverywhere(queryClient, short.id);
      say(SHORTS_ANSWERS, "studio.deleted");
      void guard.leave(() => navigate({ to: "/shorts/studio" }));
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: "shorts" })),
  });

  return (
    <div className="flex flex-col gap-4">
      {guard.question}
      <section className="sticker flex items-center gap-4 rounded-card bg-surface p-4">
        <span
          className="relative block aspect-[9/16] w-20 shrink-0 overflow-hidden rounded-2xl border-2 border-ink bg-surface-3"
          style={short.cover?.dominantColor ? { background: short.cover.dominantColor } : undefined}
        >
          {picture.withheld ? (
            <BeingChecked />
          ) : (
            coverUrl && (
              <img
                src={coverUrl}
                alt=""
                onError={picture.onError}
                className="size-full object-cover"
              />
            )
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-black" data-testid="edit-status">
            {published ? (
              t("edit.live")
            ) : short.status === ShortStatus.FAILED ? (
              t("edit.failed")
            ) : (
              <SteadyText others={[t("edit.processing"), t("media:check.title")]}>
                {checking ? t("media:check.title") : t("edit.processing")}
              </SteadyText>
            )}
          </p>
          <p className="mt-0.5 text-sm text-ink-soft">
            {short.status === ShortStatus.FAILED ? (
              (reasonText(short.studio?.processingError ?? "", { namespace: "shorts" }) ??
              t("errors:PROCESSING_FAILED"))
            ) : published ? (
              short.studio?.coverPending ? (
                t("edit.coverPending")
              ) : (
                t("edit.liveBody")
              )
            ) : (
              <SteadyText
                others={[t("edit.processingBody"), t("media:check.hidden"), t("media:check.leave")]}
              >
                {long
                  ? t("media:check.leave")
                  : checking
                    ? t("media:check.hidden")
                    : t("edit.processingBody")}
              </SteadyText>
            )}
          </p>
          {published && (
            <div className="mt-2 flex flex-wrap gap-2">
              <Link
                to="/shorts/$shortId"
                params={{ shortId: short.shortId }}
                className="pressable sticker-sm inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-bold"
              >
                <Play className="size-4" />
                {t("studio.watch")}
              </Link>
              <Link
                to="/shorts/studio/analytics"
                search={{ short: short.shortId }}
                className="pressable sticker-sm inline-flex h-9 items-center gap-1.5 rounded-full bg-surface px-4 text-sm font-bold"
              >
                <BarChart3 className="size-4" />
                {t("studio.numbers")}
              </Link>
            </div>
          )}
        </div>
      </section>

      <FormSection title={t("create.details")}>
        <CaptionField
          value={form.caption}
          onChange={(caption) => setForm((current) => ({ ...current, caption }))}
        />
        {short.sound && (
          <SoundLink
            soundId={short.sound.id}
            className="flex items-center gap-2 text-sm font-bold text-ink-soft hover:text-ink"
            icon={<Music2 className="size-4 shrink-0" aria-hidden />}
          >
            <span className="truncate">
              <EmojiText
                text={soundTitle(short.sound, (name) => t("sound.original", { name }), nameOf)}
              />
            </span>
          </SoundLink>
        )}
      </FormSection>

      {published && (
        <FormSection title={t("form.cover.title")}>
          <CoverPicker
            src={videoUrl}
            from={0}
            to={short.durationSeconds}
            crossOrigin
            value={cover ?? current}
            onChange={setCover}
          />
        </FormSection>
      )}

      <FormSection title={t("form.audience")}>
        <SettingsFields
          value={form}
          onChange={(settings) => setForm((current) => ({ ...current, ...settings }))}
        />
      </FormSection>

      <div className="flex flex-wrap justify-between gap-2">
        <Button
          variant="ghost"
          className="text-danger"
          icon={<Trash2 className="size-5" />}
          onClick={() => setDeleting(true)}
        >
          {t("studio.delete")}
        </Button>
        <Button
          size="lg"
          disabled={!dirty}
          loading={save.isPending}
          onClick={() => save.mutate({ form, cover })}
        >
          {t("edit.save")}
        </Button>
      </div>
      <ConfirmDialog
        open={deleting}
        onOpenChange={setDeleting}
        title={t("studio.deleteTitle")}
        description={t("studio.deleteBody")}
        confirmLabel={t("studio.delete")}
        danger
        loading={remove.isPending}
        onConfirm={() => remove.mutate()}
      />
    </div>
  );
}
