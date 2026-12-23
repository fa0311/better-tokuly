import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { video } from "@tokuly/api";
import {
  SUBTITLE_FILE_MAX_BYTES,
  SUBTITLE_LANGUAGES,
  SUBTITLE_SAMPLE,
  subtitleLanguageName,
  videoKeys,
} from "@tokuly/core/video";
import { FileUp, Pencil, Plus, Star, Trash2, X } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { SelectField, SwitchRow } from "#/components/form-rows";
import { FullScreenModal } from "#/components/full-screen-modal";
import { KeyboardAvoidingView } from "#/components/keyboard";
import { EmptyState, LoadFailed, Section, Spinner } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { pickFile } from "#/features/media/files";
import { asAccount } from "#/features/session/as-account";
import { mediaUrl } from "#/lib/config";
import { errorMessage } from "#/lib/errors";
import { useTheme } from "#/lib/theme";
import { videoClient } from "../data";

const say = (error: unknown) => toast.error(errorMessage(error, { namespace: "video" }));

/** The subtitles tab of the editor: the video's tracks, and adding, editing, defaulting and deleting them. */
export function SubtitlesTab({ videoId }: { videoId: string }) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const key = videoKeys.subtitles(videoId);
  const tracks = useQuery({
    queryKey: key,
    queryFn: async () => (await videoClient().listSubtitles({ videoId })).subtitles,
  });
  const [editing, setEditing] = useState<{ track?: video.SubtitleTrack } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: key });
    // The watch page and the editor's preview carry the tracks too.
    void queryClient.invalidateQueries({ queryKey: videoKeys.videos });
  };

  const setDefault = async (track: video.SubtitleTrack) => {
    const isDefault = !track.isDefault;
    setBusy(track.id);
    try {
      const done = await asAccount(() =>
        videoClient().updateSubtitle({ subtitleId: track.id, isDefault }),
      );
      if (!done) return;
      refresh();
      toast.success(
        isDefault ? t("studio.subtitles.defaultSet") : t("studio.subtitles.defaultCleared"),
      );
    } catch (error) {
      say(error);
    } finally {
      setBusy(null);
    }
  };

  const remove = (track: video.SubtitleTrack) =>
    void confirm({
      title: t("studio.subtitles.confirmDelete", { label: track.label || track.language }),
      description: t("studio.subtitles.confirmDeleteBody"),
      confirmLabel: t("actions.delete"),
      danger: true,
      onConfirm: async () => {
        try {
          const done = await asAccount(() =>
            videoClient().deleteSubtitle({ subtitleId: track.id }),
          );
          if (!done) return;
          refresh();
          toast.success(t("studio.subtitles.deleted"));
        } catch (error) {
          say(error);
        }
      },
    });

  const used = new Set(tracks.data?.map((track) => track.language));
  return (
    <View className="gap-4" testID="subtitles-tab">
      <Text className="px-1 text-sm leading-5 text-ink-soft">{t("studio.subtitles.lead")}</Text>
      <View className="items-start">
        <Button
          testID="subtitle-add"
          icon={<Plus size={16} color={colors["on-brand"]} />}
          onPress={() => setEditing({})}
        >
          {t("studio.subtitles.add")}
        </Button>
      </View>
      {tracks.isPending ? (
        <Spinner />
      ) : tracks.isLoadingError ? (
        <LoadFailed
          testID="subtitles-failed"
          error={tracks.error}
          retry={() => void tracks.refetch()}
          namespace="video"
        />
      ) : tracks.data.length === 0 ? (
        <EmptyState
          emoji="💬"
          title={t("studio.subtitles.empty")}
          body={t("studio.subtitles.emptyBody")}
        />
      ) : (
        tracks.data.map((track) => (
          <View
            key={track.id}
            testID="subtitle-track"
            className="gap-3 rounded-card bg-surface p-4"
          >
            <View className="gap-0.5">
              <View className="flex-row flex-wrap items-center gap-2">
                <Text className="font-black text-ink">{track.label || track.language}</Text>
                {track.isDefault && (
                  <View className="h-6 flex-row items-center gap-1 rounded-full bg-sun px-2.5">
                    <Star size={12} color="#17122b" fill="#17122b" />
                    <Text className="text-xs font-black text-[#17122b]">
                      {t("studio.subtitles.default")}
                    </Text>
                  </View>
                )}
              </View>
              <Text className="text-sm text-ink-soft">
                {track.language}・{t("studio.subtitles.cues", { count: track.cueCount })}
              </Text>
            </View>
            <View className="flex-row flex-wrap items-center gap-2">
              <Button
                testID={`subtitle-default-${track.language}`}
                size="sm"
                variant="secondary"
                icon={<Star size={16} color={colors.ink} />}
                loading={busy === track.id}
                onPress={() => void setDefault(track)}
                labels={[t("studio.subtitles.clearDefault"), t("studio.subtitles.makeDefault")]}
              >
                {track.isDefault
                  ? t("studio.subtitles.clearDefault")
                  : t("studio.subtitles.makeDefault")}
              </Button>
              <Button
                testID={`subtitle-edit-${track.language}`}
                size="sm"
                variant="secondary"
                icon={<Pencil size={16} color={colors.ink} />}
                onPress={() => setEditing({ track })}
              >
                {t("actions.edit")}
              </Button>
              <Pressable
                testID={`subtitle-delete-${track.language}`}
                accessibilityRole="button"
                accessibilityLabel={t("studio.subtitles.delete", {
                  label: track.label || track.language,
                })}
                hitSlop={6}
                onPress={() => remove(track)}
                className="size-9 items-center justify-center rounded-full active:bg-surface-2"
              >
                <Trash2 size={18} color={colors.danger} />
              </Pressable>
            </View>
          </View>
        ))
      )}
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
    </View>
  );
}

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
  usedLanguages: Set<string>;
  onDone(): void;
  onCancel(): void;
}) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const firstFree =
    SUBTITLE_LANGUAGES.find((language) => !usedLanguages.has(language.tag))?.tag ?? "ja";
  const [language, setLanguage] = useState(track?.language ?? firstFree);
  const [label, setLabel] = useState(track?.label ?? "");
  const [isDefault, setIsDefault] = useState(track?.isDefault ?? usedLanguages.size === 0);
  const [content, setContent] = useState<string | null>(track ? null : "");
  const [saving, setSaving] = useState(false);
  // An existing track's text is fetched once, to be edited in place.
  const stored = useQuery({
    queryKey: ["video", "captions", "source", track?.url ?? ""],
    queryFn: async () => {
      const response = await fetch(mediaUrl(track?.url) ?? "");
      if (!response.ok) throw new Error(`subtitles failed (${response.status})`);
      return response.text();
    },
    enabled: Boolean(track),
    staleTime: Number.POSITIVE_INFINITY,
  });
  const text = content ?? stored.data ?? "";
  const textChanged = content !== null && content !== (stored.data ?? "");

  const choose = async () => {
    try {
      const file = await pickFile({
        types: ["text/vtt", "application/x-subrip", "text/plain", "application/octet-stream"],
      });
      if (!file) return;
      if ((file.size ?? 0) > SUBTITLE_FILE_MAX_BYTES) {
        toast.error(t("errors:SUBTITLE_TOO_LARGE"));
        return;
      }
      setContent(await (await fetch(file.uri)).text());
    } catch (error) {
      say(error);
    }
  };

  const save = async () => {
    if (!text.trim() || saving) return;
    const name = label.trim() || subtitleLanguageName(language);
    setSaving(true);
    try {
      const done = await asAccount<unknown>(() =>
        track
          ? videoClient().updateSubtitle({
              subtitleId: track.id,
              language,
              label: name,
              isDefault,
              source: textChanged ? { case: "content", value: text } : { case: undefined },
            })
          : videoClient().addSubtitle({
              videoId,
              language,
              label: name,
              isDefault,
              source: { case: "content", value: text },
            }),
      );
      if (!done) return;
      toast.success(track ? t("studio.subtitles.saved") : t("studio.subtitles.added"));
      onDone();
    } catch (error) {
      say(error);
    } finally {
      setSaving(false);
    }
  };

  const options = SUBTITLE_LANGUAGES.filter(
    (entry) => entry.tag === language || !usedLanguages.has(entry.tag),
  ).map((entry) => ({ value: entry.tag, label: entry.name, hint: entry.tag }));
  // A language set through the API that this list does not know stays selectable.
  if (!options.some((option) => option.value === language))
    options.unshift({ value: language, label: language, hint: language });

  return (
    <FullScreenModal visible onClose={onCancel}>
      <KeyboardAvoidingView className="flex-1 bg-bg" style={{ paddingTop: insets.top }}>
        <View className="flex-row items-center gap-2 px-4 py-2">
          <Text accessibilityRole="header" className="flex-1 text-xl font-black text-ink">
            {track ? t("studio.subtitles.editTitle") : t("studio.subtitles.addTitle")}
          </Text>
          <Pressable
            testID="subtitle-form-close"
            accessibilityRole="button"
            accessibilityLabel={t("actions.cancel")}
            hitSlop={8}
            onPress={onCancel}
            className="size-10 items-center justify-center rounded-full active:bg-surface-2"
          >
            <X size={22} color={colors.ink} />
          </Pressable>
        </View>
        <ScrollView
          testID="subtitle-form"
          keyboardShouldPersistTaps="handled"
          contentContainerClassName="gap-4 px-4 pt-2 pb-6"
        >
          <Section>
            <SelectField
              testID="subtitle-language"
              label={t("studio.subtitles.language")}
              value={language}
              onChange={setLanguage}
              options={options}
            />
          </Section>
          <TextField
            testID="subtitle-label"
            label={t("studio.subtitles.label")}
            value={label}
            maxLength={40}
            placeholder={subtitleLanguageName(language)}
            hint={t("studio.subtitles.labelHint")}
            onChangeText={setLabel}
          />
          <View className="flex-row flex-wrap items-center gap-2">
            <Button
              testID="subtitle-file"
              variant="secondary"
              size="sm"
              icon={<FileUp size={16} color={colors.ink} />}
              onPress={() => void choose()}
            >
              {t("studio.subtitles.chooseFile")}
            </Button>
            <Text className="flex-1 text-xs text-ink-faint">{t("studio.subtitles.fileHint")}</Text>
          </View>
          {track && stored.isPending ? (
            <Spinner />
          ) : (
            <TextField
              testID="subtitle-content"
              label={t("studio.subtitles.content")}
              value={text}
              multiline
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              placeholder={SUBTITLE_SAMPLE + t("studio.subtitles.sampleLine")}
              hint={t("studio.subtitles.contentHint")}
              onChangeText={setContent}
            />
          )}
          <Section>
            <SwitchRow
              testID="subtitle-default"
              label={t("studio.subtitles.defaultSwitch")}
              hint={t("studio.subtitles.defaultHint")}
              value={isDefault}
              onChange={setIsDefault}
            />
          </Section>
        </ScrollView>
        <View
          className="flex-row justify-end gap-2 border-t border-line px-4 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        >
          <Button variant="ghost" onPress={onCancel}>
            {t("actions.cancel")}
          </Button>
          <Button
            testID="subtitle-save"
            disabled={!text.trim()}
            loading={saving}
            onPress={() => void save()}
            labels={[t("actions.save"), t("studio.subtitles.add")]}
          >
            {track ? t("actions.save") : t("studio.subtitles.add")}
          </Button>
        </View>
      </KeyboardAvoidingView>
    </FullScreenModal>
  );
}
