import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { media, type notes } from "@tokuly/api";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import {
  channelDescriptionRule,
  channelNameRule,
  NAMED_FIELD_OF_REASON,
} from "@tokuly/core/notes/rules";
import { Check, ImagePlus, X } from "lucide-react";
import { OwnPicture } from "#/components/being-checked";
import { usePictureUpload } from "#/components/picture-upload";
import { Button } from "#/components/ui/button";
import { savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { type MediaRules, useAddMedia } from "#/features/media";
import { cn } from "#/lib/cn";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import {
  CHANNEL_COLORS,
  CHANNEL_DESCRIPTION_MAX,
  CHANNEL_NAME_MAX,
  channelClient,
  storeChannel,
} from "./channels-api";

const BANNER: MediaRules = { kinds: ["image"], max: 1 };

/**
 * The fields of a channel: name, description, colour and banner. Creates a
 * channel when `channel` is unset, edits it otherwise; `onSaved` gets the
 * channel as the server returned it.
 */
export function ChannelForm({
  channel,
  onSaved,
  onCancel,
}: {
  channel?: notes.NoteChannel;
  onSaved(channel: notes.NoteChannel): void;
  onCancel?(): void;
}) {
  const { t } = useTranslation("channels");
  const queryClient = useQueryClient();
  const form = useAppForm({
    defaultValues: {
      name: channel?.name ?? "",
      description: channel?.description ?? "",
      color: channel?.color ?? "",
      banner: channel?.banner && {
        url: pictureUrl(channel.banner, 640),
        assetId: channel.banner.assetId,
      },
    },
    onSubmit: async ({ value, formApi }) => {
      const fields = {
        name: value.name.trim(),
        description: value.description.trim(),
        color: value.color,
        bannerAssetId: value.banner?.assetId ?? "",
      };
      try {
        const response = channel
          ? await channelClient().updateChannel({ channelId: channel.id, ...fields })
          : await channelClient().createChannel(fields);
        const saved = response.channel!;
        storeChannel(queryClient, saved);
        say(NOTES_ANSWERS, channel ? "channels:form.saved" : "channels:form.created");
        if (!channel || savedWhole(formApi, value)) onSaved(saved);
      } catch (error) {
        showRefusal(formApi, error, NAMED_FIELD_OF_REASON, "channels");
      }
    },
  });
  const color = useStore(form.store, (state) => state.values.color);
  const banner = useStore(form.store, (state) => state.values.banner);
  const sending = useStore(form.store, (state) => state.isSubmitting);

  const picture = usePictureUpload({
    purpose: media.AssetPurpose.NOTE_IMAGE,
    namespace: "channels",
  });
  const picker = useAddMedia({
    rules: BANNER,
    onAdd: ([file]) => void pick(file),
    testId: "channel-banner-input",
  });

  const pick = async (file: File | undefined) => {
    if (!file) return;
    const sent = await picture.send(file);
    if (sent) form.setFieldValue("banner", { url: sent.url, assetId: sent.asset.id });
  };

  const shown = picture.sending ?? banner?.url;
  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-4">
        <div>
          <p className="px-1 pb-1.5 text-sm font-bold text-ink-soft">{t("form.banner")}</p>
          <div
            className="relative grid h-28 place-items-center overflow-hidden rounded-card border-2 border-line bg-surface-2"
            style={shown ? undefined : { backgroundColor: color || undefined }}
          >
            {shown && (
              <OwnPicture
                image={banner?.assetId === channel?.banner?.assetId ? channel?.banner : undefined}
                mine
                src={shown}
                alt=""
                className="absolute inset-0 size-full object-cover"
              />
            )}
            {picture.veil}
            <div className={cn("relative flex gap-2", picture.busy && "invisible")}>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                icon={<ImagePlus className="size-4" />}
                onClick={picker.open}
              >
                {t(banner ? "form.bannerChange" : "form.bannerPick")}
              </Button>
              {banner && (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  icon={<X className="size-4" />}
                  onClick={() => form.setFieldValue("banner", undefined)}
                >
                  {t("form.bannerRemove")}
                </Button>
              )}
            </div>
            {picker.node}
          </div>
        </div>
        <form.AppField name="name" validators={{ onChange: channelNameRule }}>
          {(field) => (
            <field.TextField
              namespace="channels"
              label={t("form.name")}
              placeholder={t("form.namePlaceholder")}
              maxLength={CHANNEL_NAME_MAX}
            />
          )}
        </form.AppField>
        <form.AppField name="description" validators={{ onChange: channelDescriptionRule }}>
          {(field) => (
            <field.TextArea
              namespace="channels"
              label={t("form.description")}
              placeholder={t("form.descriptionPlaceholder")}
              maxLength={CHANNEL_DESCRIPTION_MAX}
            />
          )}
        </form.AppField>
        <fieldset>
          <legend className="px-1 pb-1.5 text-sm font-bold text-ink-soft">{t("form.color")}</legend>
          <div className="flex flex-wrap gap-2">
            <Swatch
              selected={color === ""}
              label={t("form.colorDefault")}
              onSelect={() => form.setFieldValue("color", "")}
            />
            {CHANNEL_COLORS.map((value) => (
              <Swatch
                key={value}
                color={value}
                selected={color === value}
                label={t("form.colorLabel", { color: value })}
                onSelect={() => form.setFieldValue("color", value)}
              />
            ))}
          </div>
        </fieldset>
        <div className="flex justify-end gap-2">
          {onCancel && (
            <Button type="button" variant="ghost" onClick={onCancel} disabled={sending}>
              {t("form.cancel")}
            </Button>
          )}
          <form.SubmitButton disabled={picture.busy}>
            {t(channel ? "form.save" : "form.create")}
          </form.SubmitButton>
        </div>
      </form.Form>
    </form.AppForm>
  );
}

function Swatch({
  color,
  selected,
  label,
  onSelect,
}: {
  color?: string;
  selected: boolean;
  label: string;
  onSelect(): void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected}
      onClick={onSelect}
      className={cn(
        "pressable grid size-9 place-items-center rounded-full border-2",
        selected ? "border-ink" : "border-line",
        !color && "bg-brand",
      )}
      style={color ? { backgroundColor: color } : undefined}
    >
      {selected && <Check className="size-4 text-white drop-shadow" strokeWidth={3} />}
    </button>
  );
}
