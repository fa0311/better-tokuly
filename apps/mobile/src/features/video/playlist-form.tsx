import { useQueryClient } from "@tanstack/react-query";
import { common, type video } from "@tokuly/api";
import { PLAYLIST_FOR } from "@tokuly/core/audience";
import { TITLE_MAX, videoKeys } from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import {
  PLAYLIST_DESCRIPTION_MAX,
  playlistDescriptionRule,
  playlistTitleRule,
} from "@tokuly/core/video/rules";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { AudienceField } from "#/components/audience-field";
import { SentFields, showRefusal, useAppForm, useSubmitting } from "#/components/form";
import { SelectField } from "#/components/form-rows";
import { useHandleOf, useNameOf } from "#/components/identity";
import { Section } from "#/components/page";
import { FormScrollView } from "#/components/reveal";
import { Sheet } from "#/components/sheet";
import { asAccount } from "#/features/session/as-account";
import { say } from "#/lib/say";
import { playlistClient } from "./data";
import { useMyChannels } from "./studio/data";

const PERSONAL = "personal";

/** A new playlist: its name, description, audience and the channel it is on, as the web's form. */
export function PlaylistForm({
  onSaved,
  onClose,
}: {
  onSaved(playlist: video.Playlist): void;
  onClose(): void;
}) {
  const nameOf = useNameOf();
  const handleOf = useHandleOf();
  const { t } = useTranslation("video");
  const queryClient = useQueryClient();
  const channels = useMyChannels();
  const owned =
    channels.data?.channels.flatMap((channel) => (channel.summary ? [channel.summary] : [])) ?? [];
  const form = useAppForm({
    defaultValues: {
      title: "",
      description: "",
      visibility: common.Visibility.PRIVATE as common.Visibility,
      channelId: PERSONAL,
    },
    onSubmit: async ({ value, formApi }) => {
      try {
        const saved = await asAccount(async () => {
          const { playlist } = await playlistClient().createPlaylist({
            title: value.title.trim(),
            description: value.description.trim(),
            visibility: value.visibility,
            channelId: value.channelId === PERSONAL ? "" : value.channelId,
          });
          return playlist;
        });
        if (!saved) return;
        void queryClient.invalidateQueries({ queryKey: videoKeys.playlists });
        void queryClient.invalidateQueries({ queryKey: videoKeys.channels });
        onClose();
        say(VIDEO_ANSWERS, "playlist.toast.created");
        onSaved(saved);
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
  return (
    <Sheet visible onClose={onClose} dismissible={!submitting} testID="playlist-form">
      <FormScrollView contentContainerClassName="gap-4 px-2 pt-1 pb-2">
        <Text className="text-center text-base font-black text-ink">
          {t("playlist.form.newTitle")}
        </Text>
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
          <Section>
            <form.AppField name="visibility">
              {(field) => (
                <AudienceField
                  testID="playlist-form-visibility"
                  offer={PLAYLIST_FOR}
                  value={field.state.value}
                  onChange={field.handleChange}
                  locks
                />
              )}
            </form.AppField>
            {owned.length > 0 && (
              <form.AppField name="channelId">
                {(field) => (
                  <SelectField
                    testID="playlist-form-channel"
                    label={t("playlist.form.channel")}
                    hint={t("playlist.form.channelHint")}
                    value={field.state.value}
                    onChange={field.handleChange}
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
              </form.AppField>
            )}
          </Section>
        </SentFields>
        <form.AppForm>
          <form.SubmitButton testID="playlist-form-save" block>
            {t("save.create")}
          </form.SubmitButton>
        </form.AppForm>
      </FormScrollView>
    </Sheet>
  );
}
