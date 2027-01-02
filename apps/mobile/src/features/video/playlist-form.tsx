import { useQueryClient } from "@tanstack/react-query";
import { common, video } from "@tokuly/api";
import { PLAYLIST_FOR } from "@tokuly/core/audience";
import { TITLE_MAX, videoKeys } from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import {
  PLAYLIST_DESCRIPTION_MAX,
  playlistDescriptionRule,
  playlistTitleRule,
} from "@tokuly/core/video/rules";
import { useTranslation } from "react-i18next";
import { AudienceField } from "#/components/audience-field";
import { Heading } from "#/components/block";
import { SentFields, savedWhole, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { SelectField } from "#/components/form-rows";
import { useHandleOf, useNameOf } from "#/components/identity";
import { Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { useWrite } from "#/features/session/use-write";
import { say } from "#/lib/say";
import { useMyChannels } from "./studio/data";

const PERSONAL = "personal";

/**
 * Starts a playlist, or, given one, changes its name, description, audience and whether one of the
 * owner's channels shows it, as the web's `PlaylistFormDialog`. Started to save a video into (`saving`),
 * it asks only its name and who sees it. Mounted while it is open.
 */
export function PlaylistForm({
  playlist,
  saving,
  onSaved,
  onClose,
}: {
  playlist?: video.Playlist;
  /** The video the new one starts with. */
  saving?: video.VideoSummary;
  onSaved?(playlist: video.Playlist): void;
  onClose(): void;
}) {
  const { t } = useTranslation("video");
  const nameOf = useNameOf();
  const handleOf = useHandleOf();
  const queryClient = useQueryClient();
  // Unread is quiet: the playlist is then made in the person's own name, as it starts out.
  const channels = useMyChannels();
  const save = useWrite({
    scope: `playlist-${playlist?.id ?? "new"}`,
    namespace: "video",
    send: (
      account,
      fields: {
        title: string;
        description: string;
        visibility: common.Visibility;
        channelId: string;
      },
    ): Promise<{ playlist?: video.Playlist }> => {
      const client = account.api.service(video.PlaylistService);
      return playlist
        ? client.updatePlaylist({ playlistId: playlist.id, ...fields })
        : client.createPlaylist({ ...fields, videoId: saving?.id });
    },
    done: ({ playlist: saved }) => {
      void queryClient.invalidateQueries({ queryKey: videoKeys.playlists });
      void queryClient.invalidateQueries({ queryKey: videoKeys.channels });
      if (saving) say(VIDEO_ANSWERS, "save.added", { name: saved?.title ?? "" });
      else say(VIDEO_ANSWERS, playlist ? "playlist.toast.saved" : "playlist.toast.created");
      if (saved) onSaved?.(saved);
    },
  });
  const form = useAppForm({
    defaultValues: {
      title: playlist?.title ?? "",
      description: playlist?.description ?? "",
      visibility: playlist?.visibility || common.Visibility.PRIVATE,
      channelId: playlist?.channel?.id ?? PERSONAL,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const sent = await save.send({
          title: value.title.trim(),
          description: value.description.trim(),
          visibility: value.visibility,
          channelId: value.channelId === PERSONAL ? "" : value.channelId,
        });
        if (sent && (!playlist || savedWhole(formApi, value))) onClose();
      } catch (error) {
        showRefusal(
          formApi,
          error,
          { PLAYLIST_TITLE_INVALID: "title", PLAYLIST_DESCRIPTION_TOO_LONG: "description" },
          "video",
        );
      }
    },
  });
  const { submitting } = useSubmitting(form);
  const owned =
    channels.data?.channels.flatMap((channel) => (channel.summary ? [channel.summary] : [])) ?? [];
  return (
    <Sheet visible onClose={onClose} dismissible={!submitting} testID="playlist-form">
      <FormScrollView
        contentContainerClassName="gap-4 px-2 pt-1 pb-2"
        footer={
          <form.AppForm>
            <form.UnsentFields />
            <form.SubmitButton testID="playlist-form-save" block>
              {playlist ? t("actions.save") : t("save.create")}
            </form.SubmitButton>
          </form.AppForm>
        }
      >
        <Heading level={3} centered>
          {playlist ? t("playlist.form.editTitle") : t("playlist.form.newTitle")}
        </Heading>
        <SentFields sending={submitting}>
          <form.AppField name="title" validators={{ onChange: playlistTitleRule }}>
            {(field) => (
              <field.TextField
                namespace="video"
                testID="playlist-form-title"
                label={t("playlist.form.title")}
                placeholder={t("playlist.form.titlePlaceholder")}
                maxLength={TITLE_MAX}
              />
            )}
          </form.AppField>
          {!saving && (
            <form.AppField name="description" validators={{ onChange: playlistDescriptionRule }}>
              {(field) => (
                <field.TextField
                  namespace="video"
                  testID="playlist-form-description"
                  label={t("playlist.form.description")}
                  placeholder={t("playlist.form.descriptionPlaceholder")}
                  maxLength={PLAYLIST_DESCRIPTION_MAX}
                  multiline
                />
              )}
            </form.AppField>
          )}
          <Section onSheet>
            <form.AppField name="visibility">
              {(field) => (
                <field.Control>
                  {(value: common.Visibility, change) => (
                    <AudienceField
                      testID="playlist-form-audience"
                      offer={PLAYLIST_FOR}
                      value={value}
                      onChange={change}
                      locks
                    />
                  )}
                </field.Control>
              )}
            </form.AppField>
            {!saving && owned.length > 0 && (
              <form.AppField name="channelId">
                {(field) => (
                  <field.Control>
                    {(value: string, change) => (
                      <SelectField
                        testID="playlist-form-channel"
                        label={t("playlist.form.channel")}
                        hint={t("playlist.form.channelHint")}
                        value={value}
                        onChange={change}
                        options={[
                          { value: PERSONAL, label: t("playlist.form.personal") },
                          ...owned.map((channel) => ({
                            value: channel.id,
                            label: nameOf({ channel }),
                            hint: handleOf({ channel }),
                          })),
                        ]}
                      />
                    )}
                  </field.Control>
                )}
              </form.AppField>
            )}
          </Section>
        </SentFields>
      </FormScrollView>
    </Sheet>
  );
}
