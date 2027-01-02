import { useQueryClient } from "@tanstack/react-query";
import { common, type video } from "@tokuly/api";
import { PLAYLIST_FOR } from "@tokuly/core/audience";
import { TITLE_MAX } from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import {
  PLAYLIST_DESCRIPTION_MAX,
  playlistDescriptionRule,
  playlistTitleRule,
} from "@tokuly/core/video/rules";
import { AudienceField } from "#/components/audience-field";
import { useHandleOf, useNameOf } from "#/components/identity";
import { savedWhole, showRefusal, useAppForm } from "#/components/ui/form";
import { FormDialog } from "#/components/ui/form-dialog";
import { SelectField } from "#/components/ui/select";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { playlistClient, useMyChannels, videoKeys } from "../api";

const PERSONAL = "personal";

/**
 * Creates a playlist, or — given one — edits its name, description, audience
 * and whether it is published on one of the owner's channels.
 */
export function PlaylistFormDialog({
  open,
  onOpenChange,
  playlist,
  onSaved,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  playlist?: video.Playlist;
  onSaved?(playlist: video.Playlist): void;
}) {
  const nameOf = useNameOf();
  const handleOf = useHandleOf();
  const { t } = useTranslation("video");
  const queryClient = useQueryClient();
  // Unread is quiet: the playlist is then made in the person's own name, as it starts out.
  const channels = useMyChannels();
  const form = useAppForm({
    defaultValues: {
      title: playlist?.title ?? "",
      description: playlist?.description ?? "",
      visibility: (playlist?.visibility || common.Visibility.PRIVATE) as common.Visibility,
      channelId: playlist?.channel?.id ?? PERSONAL,
    },
    onSubmit: async ({ value, formApi }) => {
      const fields = {
        title: value.title.trim(),
        description: value.description.trim(),
        visibility: value.visibility,
        channelId: value.channelId === PERSONAL ? "" : value.channelId,
      };
      try {
        const { playlist: saved } = playlist
          ? await playlistClient().updatePlaylist({ playlistId: playlist.id, ...fields })
          : await playlistClient().createPlaylist(fields);
        void queryClient.invalidateQueries({ queryKey: videoKeys.playlists });
        void queryClient.invalidateQueries({ queryKey: ["video", "channel", "playlists"] });
        say(VIDEO_ANSWERS, playlist ? "playlist.toast.saved" : "playlist.toast.created");
        if (playlist && !savedWhole(formApi, value)) return;
        if (saved && onSaved) onSaved(saved);
        else onOpenChange(false);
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
  const owned =
    channels.data?.channels.flatMap((channel) => (channel.summary ? [channel.summary] : [])) ?? [];

  return (
    <form.AppForm>
      <FormDialog
        open={open}
        onOpenChange={onOpenChange}
        title={playlist ? t("playlist.form.editTitle") : t("playlist.form.newTitle")}
        submitLabel={playlist ? t("actions.save") : t("save.create")}
      >
        <form.UnsentFields />
        <form.AppField name="title" validators={{ onChange: playlistTitleRule }}>
          {(field) => (
            <field.TextField
              namespace="video"
              label={t("playlist.form.title")}
              maxLength={TITLE_MAX}
              autoFocus
              placeholder={t("playlist.form.titlePlaceholder")}
            />
          )}
        </form.AppField>
        <form.AppField name="description" validators={{ onChange: playlistDescriptionRule }}>
          {(field) => (
            <field.TextArea
              namespace="video"
              label={t("playlist.form.description")}
              maxLength={PLAYLIST_DESCRIPTION_MAX}
              placeholder={t("playlist.form.descriptionPlaceholder")}
            />
          )}
        </form.AppField>
        <form.AppField name="visibility">
          {(field) => (
            <AudienceField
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
      </FormDialog>
    </form.AppForm>
  );
}
