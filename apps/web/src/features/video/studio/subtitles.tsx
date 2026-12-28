import { useStore } from "@tanstack/react-form";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { video } from "@tokuly/api";
import {
  SUBTITLE_LANGUAGES as LANGUAGES,
  SUBTITLE_SAMPLE as SAMPLE,
  SUBTITLE_FILE_MAX_BYTES,
} from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import {
  SUBTITLE_FIELD_OF_REASON,
  SUBTITLE_LABEL_MAX,
  subtitleFileRule,
  subtitleLabelRule,
} from "@tokuly/core/video/rules";
import { FileUp, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "#/components/ui/button";
import { ConfirmDialog } from "#/components/ui/confirm";
import { Dialog } from "#/components/ui/dialog";
import { FieldRow } from "#/components/ui/field";
import { showRefusal, useAppForm } from "#/components/ui/form";
import { LoadFailed } from "#/components/ui/load-failed";
import { EmptyState, Skeleton } from "#/components/ui/page";
import { SelectField } from "#/components/ui/select";
import { SwitchRow } from "#/components/ui/switch";
import { useFilePicker } from "#/features/media";
import { errorMessage } from "#/lib/errors";
import { readFailed } from "#/lib/read-failed";
import { say } from "#/lib/say";
import { useTranslation } from "#/lib/use-translation";
import { videoClient, videoKeys } from "../api";
import { scriptUrl } from "../player/media-url";

/** The subtitles tab of the editor: the video's tracks, and adding, editing, defaulting and deleting them. */
export function SubtitlesTab({ videoId }: { videoId: string }) {
  const { t } = useTranslation("video");
  const queryClient = useQueryClient();
  const key = videoKeys.subtitles(videoId);
  const tracks = useQuery({
    queryKey: key,
    queryFn: async () => (await videoClient().listSubtitles({ videoId })).subtitles,
  });
  const [editing, setEditing] = useState<{ track?: video.SubtitleTrack } | null>(null);
  const [deleting, setDeleting] = useState<video.SubtitleTrack | null>(null);
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: key });
    // The watch page and the editor's preview carry the tracks too.
    void queryClient.invalidateQueries({ queryKey: videoKeys.videos });
  };
  const onError = (error: unknown) => toast.error(errorMessage(error, { namespace: "video" }));

  const setDefault = useMutation({
    mutationFn: ({ track, isDefault }: { track: video.SubtitleTrack; isDefault: boolean }) =>
      videoClient().updateSubtitle({ subtitleId: track.id, isDefault }),
    onSuccess: (_response, { isDefault }) => {
      refresh();
      say(
        VIDEO_ANSWERS,
        isDefault ? "studio.subtitles.defaultSet" : "studio.subtitles.defaultCleared",
      );
    },
    onError,
  });
  const remove = useMutation({
    mutationFn: (track: video.SubtitleTrack) =>
      videoClient().deleteSubtitle({ subtitleId: track.id }),
    onSuccess: () => {
      setDeleting(null);
      refresh();
      say(VIDEO_ANSWERS, "studio.subtitles.deleted");
    },
    onError: (error) => {
      setDeleting(null);
      onError(error);
    },
  });
  const used = new Set(tracks.data?.map((track) => track.language));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <p className="min-w-0 flex-1 text-sm leading-relaxed text-ink-soft">
          {t("studio.subtitles.lead")}
        </p>
        <Button icon={<Plus className="size-4" />} onClick={() => setEditing({})}>
          {t("studio.subtitles.add")}
        </Button>
      </div>

      {tracks.isPending ? (
        <Skeleton className="h-20 rounded-card" />
      ) : readFailed(tracks) ? (
        <LoadFailed error={tracks.error} retry={() => void tracks.refetch()} namespace="video" />
      ) : tracks.data.length === 0 ? (
        <EmptyState
          emoji="💬"
          title={t("studio.subtitles.empty")}
          body={t("studio.subtitles.emptyBody")}
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {tracks.data.map((track) => (
            <li
              key={track.id}
              data-testid="subtitle-track"
              className="sticker flex flex-wrap items-center gap-3 rounded-card bg-surface p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="flex flex-wrap items-center gap-2 font-black">
                  <span lang={track.language}>{track.label || track.language}</span>
                  {track.isDefault && (
                    <span className="inline-flex h-6 items-center gap-1 rounded-full bg-sun px-2.5 text-xs font-black text-[#17122b]">
                      <Star className="size-3.5 fill-current" />
                      {t("studio.subtitles.default")}
                    </span>
                  )}
                </p>
                <p className="text-sm text-ink-soft">
                  {track.language}・{t("studio.subtitles.cues", { count: track.cueCount })}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<Star className="size-4" />}
                  loading={setDefault.isPending && setDefault.variables?.track.id === track.id}
                  onClick={() => setDefault.mutate({ track, isDefault: !track.isDefault })}
                  labels={[t("studio.subtitles.clearDefault"), t("studio.subtitles.makeDefault")]}
                >
                  {track.isDefault
                    ? t("studio.subtitles.clearDefault")
                    : t("studio.subtitles.makeDefault")}
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  icon={<Pencil className="size-4" />}
                  onClick={() => setEditing({ track })}
                >
                  {t("actions.edit")}
                </Button>
                <Button
                  size="icon-sm"
                  variant="ghost"
                  className="text-danger"
                  aria-label={t("studio.subtitles.delete", {
                    label: track.label || track.language,
                  })}
                  onClick={() => setDeleting(track)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        title={editing?.track ? t("studio.subtitles.editTitle") : t("studio.subtitles.addTitle")}
        className="sm:w-[min(40rem,calc(100vw-2rem))]"
      >
        {editing && (
          <SubtitleForm
            key={editing.track?.id ?? "new"}
            videoId={videoId}
            track={editing.track}
            usedLanguages={used}
            onDone={() => {
              setEditing(null);
              refresh();
            }}
            onCancel={() => setEditing(null)}
          />
        )}
      </Dialog>
      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title={t("studio.subtitles.confirmDelete", {
          label: deleting?.label || deleting?.language || "",
        })}
        description={t("studio.subtitles.confirmDeleteBody")}
        confirmLabel={t("actions.delete")}
        danger
        loading={remove.isPending}
        onConfirm={() => deleting && remove.mutate(deleting)}
      />
    </div>
  );
}

/** Which field a refusal of the server belongs under. */
const nameOfLanguage = (tag: string) =>
  LANGUAGES.find((language) => language.tag === tag)?.name ?? tag;

/** Adds a track from a file or typed text, or changes an existing one's language, label, default flag and text. */
function SubtitleForm({
  videoId,
  track,
  usedLanguages,
  onDone,
  onCancel,
}: {
  videoId: string;
  track?: video.SubtitleTrack;
  usedLanguages: Set<string | undefined>;
  onDone(): void;
  onCancel(): void;
}) {
  const { t } = useTranslation("video");
  const fileInput = useFilePicker({
    accept: ".vtt,.srt,text/vtt,application/x-subrip",
    onPick: async ([file]) => {
      if (!file) return;
      if (file.size > SUBTITLE_FILE_MAX_BYTES) {
        say(VIDEO_ANSWERS, "errors:SUBTITLE_TOO_LARGE");
        return;
      }
      form.setFieldValue("content", await file.text());
    },
    testId: "subtitle-file",
    label: t("studio.subtitles.chooseFile"),
  });
  const firstFree = LANGUAGES.find((language) => !usedLanguages.has(language.tag))?.tag ?? "ja";
  // An existing track's text is fetched once, to be edited in place.
  const stored = useQuery({
    queryKey: ["video", "captions", "source", track?.url ?? ""],
    queryFn: async () => {
      const response = await fetch(scriptUrl(track?.url ?? ""));
      if (!response.ok) throw new Error(`subtitles failed (${response.status})`);
      return response.text();
    },
    enabled: Boolean(track),
    staleTime: Number.POSITIVE_INFINITY,
  });
  const saved = stored.data ?? "";
  const form = useAppForm({
    defaultValues: {
      language: track?.language ?? firstFree,
      label: track?.label ?? "",
      isDefault: track?.isDefault ?? usedLanguages.size === 0,
      content: saved,
    },
    onSubmit: async ({ value, formApi }) => {
      const { language, isDefault, content } = value;
      const fields = {
        language,
        label: value.label.trim() || nameOfLanguage(language),
        isDefault,
      };
      const source = { case: "content", value: content } as const;
      try {
        if (track)
          await videoClient().updateSubtitle({
            subtitleId: track.id,
            ...fields,
            source: content === saved ? { case: undefined } : source,
          });
        else await videoClient().addSubtitle({ videoId, ...fields, source });
        say(VIDEO_ANSWERS, track ? "studio.subtitles.saved" : "studio.subtitles.added");
        onDone();
      } catch (error) {
        showRefusal(formApi, error, SUBTITLE_FIELD_OF_REASON, "video");
      }
    },
  });
  const { language, content } = useStore(form.store, (state) => state.values);
  const options = LANGUAGES.filter(
    (entry) => entry.tag === language || !usedLanguages.has(entry.tag),
  ).map((entry) => ({ value: entry.tag, label: entry.name, hint: entry.tag }));
  // A language set through the API that this list does not know stays selectable.
  if (!options.some((option) => option.value === language))
    options.unshift({ value: language, label: language, hint: language });

  return (
    <form.AppForm>
      <form.Form className="flex flex-col gap-4">
        <FieldRow className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label={t("studio.subtitles.language")}
            value={language}
            onChange={(tag) => form.setFieldValue("language", tag)}
            options={options}
          />
          <form.AppField name="label" validators={{ onChange: subtitleLabelRule }}>
            {(field) => (
              <field.TextField
                namespace="video"
                label={t("studio.subtitles.label")}
                maxLength={SUBTITLE_LABEL_MAX}
                placeholder={nameOfLanguage(language)}
                hint={t("studio.subtitles.labelHint")}
              />
            )}
          </form.AppField>
        </FieldRow>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              icon={<FileUp className="size-4" />}
              onClick={fileInput.open}
            >
              {t("studio.subtitles.chooseFile")}
            </Button>
            <span className="text-xs text-ink-faint">{t("studio.subtitles.fileHint")}</span>
          </div>
          {fileInput.node}
          {track && stored.isPending ? (
            <Skeleton className="h-48" />
          ) : (
            <form.AppField name="content" validators={{ onChange: subtitleFileRule }}>
              {(field) => (
                <field.TextArea
                  namespace="video"
                  label={t("studio.subtitles.content")}
                  rows={10}
                  spellCheck={false}
                  placeholder={SAMPLE + t("studio.subtitles.sampleLine")}
                  hint={t("studio.subtitles.contentHint")}
                />
              )}
            </form.AppField>
          )}
        </div>
        <form.AppField name="isDefault">
          {(field) => (
            <field.Control>
              {(value: boolean, change) => (
                <SwitchRow
                  label={t("studio.subtitles.defaultSwitch")}
                  hint={t("studio.subtitles.defaultHint")}
                  checked={value}
                  onChange={change}
                />
              )}
            </field.Control>
          )}
        </form.AppField>
        <div className="flex justify-end gap-2 pb-safe">
          <Button variant="ghost" onClick={onCancel}>
            {t("actions.cancel")}
          </Button>
          <form.SubmitButton disabled={!content.trim()}>
            {track ? t("actions.save") : t("studio.subtitles.add")}
          </form.SubmitButton>
        </div>
      </form.Form>
    </form.AppForm>
  );
}
