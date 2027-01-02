import { useStore } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { media, notes } from "@tokuly/api";
import {
  CHANNEL_COLORS,
  CHANNEL_DESCRIPTION_MAX,
  CHANNEL_NAME_MAX,
  storeChannel,
} from "@tokuly/core/notes";
import { NOTES_ANSWERS } from "@tokuly/core/notes/answers";
import {
  channelDescriptionRule,
  channelNameRule,
  NAMED_FIELD_OF_REASON,
} from "@tokuly/core/notes/rules";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { ColorSwatches } from "#/components/color-swatches";
import {
  isUnsaved,
  SentFields,
  savedWhole,
  showRefusal,
  useAppForm,
  useSubmitting,
} from "#/components/form";
import { useUnsavedGuard } from "#/components/leave-guard";
import { type ArtDraft, ArtField } from "#/features/media/art-field";
import { useWrite } from "#/features/session/use-write";
import { BANNER_FRAME } from "#/features/settings/profile-image";
import { pictureUrl } from "#/lib/picture";
import { say } from "#/lib/say";

const NS = "channels";

/**
 * The fields of a channel: its banner, name, description and colour. Makes a channel when `channel`
 * is unset, changes it otherwise; `onSaved` gets the channel as the server has it.
 */
export function ChannelForm({
  channel,
  onSaved,
}: {
  channel?: notes.NoteChannel;
  onSaved(channel: notes.NoteChannel): void;
}) {
  const { t } = useTranslation(NS);
  const queryClient = useQueryClient();
  const [opened] = useState<ArtDraft>(() => ({ uri: pictureUrl(channel?.banner, 640) }));
  const [banner, setBanner] = useState(opened);
  const save = useWrite({
    scope: `channel-${channel?.id ?? "new"}`,
    namespace: NS,
    send: (
      account,
      fields: { name: string; description: string; color: string; bannerAssetId: string },
    ): Promise<{ channel?: notes.NoteChannel }> => {
      const client = account.api.service(notes.NoteChannelService);
      return channel
        ? client.updateChannel({ channelId: channel.id, ...fields })
        : client.createChannel(fields);
    },
    done: ({ channel: saved }) => {
      if (!saved) return;
      storeChannel(queryClient, saved);
      say(NOTES_ANSWERS, channel ? "channels:form.saved" : "channels:form.created");
    },
  });
  const form = useAppForm({
    defaultValues: {
      name: channel?.name ?? "",
      description: channel?.description ?? "",
      color: channel?.color ?? "",
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const answer = await save.send({
          name: value.name.trim(),
          description: value.description.trim(),
          color: value.color,
          // What is sent is the whole channel: a banner left alone is sent as it is.
          bannerAssetId: banner.assetId ?? channel?.banner?.assetId ?? "",
        });
        const saved = answer?.channel;
        if (saved && (!channel || savedWhole(formApi, value))) guard.leave(() => onSaved(saved));
      } catch (error) {
        showRefusal(formApi, error, NAMED_FIELD_OF_REASON, NS);
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const changed = useStore(form.store, () => isUnsaved(form));
  const guard = useUnsavedGuard(changed || banner !== opened);
  return (
    <>
      <SentFields sending={submitting}>
        <ArtField
          slot="banner"
          testID="channel-banner"
          purpose={media.AssetPurpose.NOTE_IMAGE}
          frame={BANNER_FRAME}
          namespace={NS}
          words={{
            label: t("form.banner"),
            choose: t("form.bannerPick"),
            change: t("form.bannerChange"),
            remove: t("form.bannerRemove"),
          }}
          draft={banner}
          onChange={setBanner}
        />
        <form.AppField name="name" validators={{ onChange: channelNameRule }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              testID="channel-name"
              label={t("form.name")}
              placeholder={t("form.namePlaceholder")}
              maxLength={CHANNEL_NAME_MAX}
              autoFocus={!channel}
            />
          )}
        </form.AppField>
        <form.AppField name="description" validators={{ onChange: channelDescriptionRule }}>
          {(field) => (
            <field.TextField
              namespace={NS}
              testID="channel-description"
              label={t("form.description")}
              placeholder={t("form.descriptionPlaceholder")}
              maxLength={CHANNEL_DESCRIPTION_MAX}
              multiline
            />
          )}
        </form.AppField>
        <form.AppField name="color">
          {(field) => (
            <field.Field label={t("form.color")}>
              {(color: string, change) => (
                <ColorSwatches
                  testID="channel-color"
                  colors={CHANNEL_COLORS}
                  value={color}
                  onChange={change}
                  label={(value) => t("form.colorLabel", { color: value })}
                  defaultLabel={t("form.colorDefault")}
                />
              )}
            </field.Field>
          )}
        </form.AppField>
      </SentFields>
      <form.AppForm>
        <form.SubmitButton
          testID={channel ? "channel-save" : "channel-create"}
          block
          size="lg"
          disabled={banner.uploading}
        >
          {t(channel ? "form.save" : "form.create")}
        </form.SubmitButton>
      </form.AppForm>
    </>
  );
}
