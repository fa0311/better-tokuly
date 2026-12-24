import { useMutation, useQuery } from "@tanstack/react-query";
import { common, media, type video } from "@tokuly/api";
import { circleChoice, customCirclesQuery } from "@tokuly/core/friends";
import { STREAM_CATEGORIES, STREAM_VISIBILITIES, type StreamForm } from "@tokuly/core/live";
import { imageUrl } from "@tokuly/core/media";
import { ImagePlus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "#/components/button";
import { CheckRow, Pair, SelectInput, TextInput } from "#/components/fields";
import { LoadFailed } from "#/components/load-failed";
import { circleClient } from "#/lib/api";
import { cn } from "#/lib/cn";
import { errorMessage } from "#/lib/errors";
import { uploadAndProcess } from "#/lib/upload";

/**
 * The parts of a stream's form, as the web's: who may watch, when it starts, what it is about and
 * how it is delivered. What the form holds and what is sent from it is `StreamForm` of
 * `@tokuly/core/live`.
 */
interface FieldsProps {
  form: StreamForm;
  onChange(patch: Partial<StreamForm>): void;
}

/** Who may watch, with what the choice means, and the circle where one is needed. */
export function AudienceFields({ form, onChange }: FieldsProps) {
  const { t } = useTranslation("live");
  const chosen = STREAM_VISIBILITIES.find(({ value }) => value === form.visibility);
  return (
    <>
      <SelectInput
        label={t("form.visibility")}
        hint={chosen && t(`visibility.${chosen.key}Hint`)}
        value={String(form.visibility)}
        onChange={(value) => onChange({ visibility: Number(value) as common.Visibility })}
        options={STREAM_VISIBILITIES.map(({ value, key }) => ({
          value: String(value),
          label: t(`visibility.${key}`),
        }))}
      />
      {form.visibility === common.Visibility.CIRCLE && (
        <CircleField value={form.circleId} onChange={(circleId) => onChange({ circleId })} />
      )}
    </>
  );
}

function CircleField({ value, onChange }: { value: string; onChange(circleId: string): void }) {
  const { t } = useTranslation("live");
  const query = useQuery(customCirclesQuery(circleClient));
  const circles = query.data ?? [];
  const { autoPick, selected, missing } = circleChoice(
    value,
    query.isSuccess ? circles.map((circle) => circle.id) : undefined,
  );
  useEffect(() => {
    if (autoPick) onChange(autoPick);
  }, [autoPick, onChange]);
  if (query.isLoadingError) return <LoadFailed query={query} />;
  if (query.isSuccess && circles.length === 0)
    return (
      <p role="alert" className="text-sm text-danger">
        {t("visibility.circleNone")}
      </p>
    );
  return (
    <SelectInput
      label={t("visibility.circlePick")}
      hint={missing ? t("visibility.circleMissing") : undefined}
      value={selected}
      onChange={onChange}
      options={[
        ...(selected === "" ? [{ value: "", label: "" }] : []),
        ...circles.map((circle) => ({
          value: circle.id,
          label: `${circle.emoji ? `${circle.emoji} ` : ""}${circle.name}`,
        })),
      ]}
    />
  );
}

/** A planned start, on the account's clock. */
export function ScheduleFields({ form, onChange, zone }: FieldsProps & { zone: string }) {
  const { t } = useTranslation("studio");
  return (
    <>
      <CheckRow
        label={t("create.schedule")}
        checked={form.scheduled}
        onChange={(scheduled) => onChange({ scheduled })}
      />
      {form.scheduled && (
        <TextInput
          label={t("create.when")}
          hint={t("live:form.timeZoneHint", { zone })}
          type="datetime-local"
          required
          value={form.date && form.time ? `${form.date}T${form.time}` : ""}
          onChange={(event) => {
            const [date = "", time = ""] = event.target.value.split("T");
            onChange({ date, time: time.slice(0, 5) });
          }}
        />
      )}
    </>
  );
}

/** Whether the form can be sent: it has a title, its start is a moment, and its circle is chosen. */
export function formReady(form: StreamForm): boolean {
  return (
    form.title.trim() !== "" &&
    (!form.scheduled || (form.date !== "" && form.time !== "")) &&
    (form.visibility !== common.Visibility.CIRCLE || form.circleId !== "")
  );
}

/** Genre, game, tags and thumbnail. `onUploading` says while a picture goes up (nothing is saved meanwhile). */
export function AboutFields({
  form,
  onChange,
  thumbnail,
  onUploading,
}: FieldsProps & {
  /** The picture the stream has. */
  thumbnail?: common.Image;
  onUploading(uploading: boolean): void;
}) {
  const { t } = useTranslation("live");
  const file = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<{ assetId: string; url: string }>();
  const upload = useMutation({
    mutationFn: (image: File) => {
      onUploading(true);
      return uploadAndProcess(image, media.AssetPurpose.THUMBNAIL);
    },
    onSuccess: (asset, image) => {
      setPicked({ assetId: asset.id, url: URL.createObjectURL(image) });
      onChange({ thumbnailAssetId: asset.id });
    },
    onError: (error) => toast.error(errorMessage(error)),
    onSettled: () => onUploading(false),
  });
  const preview =
    form.thumbnailAssetId === undefined
      ? imageUrl(thumbnail, 320)
      : form.thumbnailAssetId === picked?.assetId
        ? picked.url
        : undefined;

  return (
    <fieldset className="flex flex-col gap-4">
      <Pair>
        <SelectInput
          label={t("form.category")}
          value={String(form.category)}
          onChange={(value) => onChange({ category: Number(value) as video.VideoCategory })}
          options={[
            { value: "0", label: t("form.noCategory") },
            ...STREAM_CATEGORIES.map((category) => ({
              value: String(category.value),
              label: `${category.emoji} ${t(`category.${category.key}`)}`,
            })),
          ]}
        />
        <TextInput
          label={t("form.game")}
          value={form.game}
          maxLength={100}
          placeholder={t("form.gamePlaceholder")}
          onChange={(event) => onChange({ game: event.target.value })}
        />
      </Pair>
      <TextInput
        label={t("form.tags")}
        hint={t("form.tagsHint")}
        value={form.tags}
        onChange={(event) => onChange({ tags: event.target.value })}
      />
      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-bold">{t("form.thumbnail")}</span>
        <div className="flex items-center gap-3">
          <span className="relative grid aspect-video w-36 shrink-0 place-items-center overflow-hidden rounded-control border-2 border-line bg-surface-2 text-ink-faint">
            {preview ? (
              <img
                src={preview}
                alt={t("form.thumbnail")}
                className="size-full object-cover"
                data-testid="thumbnail-preview"
              />
            ) : (
              <ImagePlus />
            )}
          </span>
          <input
            ref={file}
            type="file"
            accept="image/*"
            className="sr-only"
            aria-label={t("form.thumbnailChoose")}
            onChange={(event) => {
              const image = event.target.files?.[0];
              event.target.value = "";
              if (image) upload.mutate(image);
            }}
          />
          <div className="flex flex-col items-start gap-1">
            <Button
              variant="secondary"
              size="sm"
              loading={upload.isPending}
              onClick={() => file.current?.click()}
            >
              {t("form.thumbnailChoose")}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              icon={<Trash2 />}
              className={cn((!preview || upload.isPending) && "invisible")}
              onClick={() => onChange({ thumbnailAssetId: "" })}
            >
              {t("form.thumbnailRemove")}
            </Button>
          </div>
        </div>
      </div>
    </fieldset>
  );
}

/**
 * Low latency, DVR, archive and gifts, and auto-start while the stream has
 * not started (the server keeps it fixed after). A streamer under 18 is
 * told why viewers cannot send gifts.
 */
export function DeliveryFields({
  form,
  onChange,
  started = false,
  giftsAgeRestricted,
}: FieldsProps & {
  started?: boolean;
  giftsAgeRestricted: boolean;
}) {
  const { t } = useTranslation("live");
  const row = (
    key: "autoStart" | "lowLatency" | "dvrEnabled" | "autoArchive" | "giftsEnabled",
    label: string,
    hint: string,
  ) => (
    <CheckRow
      label={label}
      hint={hint}
      checked={form[key]}
      onChange={(checked) => onChange({ [key]: checked })}
    />
  );
  return (
    <fieldset className="flex flex-col">
      <legend className="mb-1 text-sm font-black">{t("form.delivery")}</legend>
      {!started && row("autoStart", t("form.autoStart"), t("form.autoStartHint"))}
      {row("lowLatency", t("form.lowLatency"), t("form.lowLatencyHint"))}
      {row("dvrEnabled", t("form.dvr"), t("form.dvrHint"))}
      {row("autoArchive", t("form.autoArchive"), t("form.autoArchiveHint"))}
      {row(
        "giftsEnabled",
        t("form.gifts"),
        giftsAgeRestricted ? t("gift.ageRestricted") : t("form.giftsHint"),
      )}
    </fieldset>
  );
}
