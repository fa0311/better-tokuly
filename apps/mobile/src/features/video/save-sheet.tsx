import { useQueryClient } from "@tanstack/react-query";
import { video } from "@tokuly/api";
import { playlistTitle, videoKeys } from "@tokuly/core/video";
import { VIDEO_ANSWERS } from "@tokuly/core/video/answers";
import { Check, Clock3, ListVideo, Plus } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { create } from "zustand";
import { Heading } from "#/components/block";
import { Button } from "#/components/button";
import { NotRead, notRead } from "#/components/page";
import { ScrollView } from "#/components/scroll-view";
import { Sheet } from "#/components/sheet";
import { TextInput } from "#/components/sheet-text";
import { say } from "#/lib/say";
import { INK_ON_BRIGHT, useTheme } from "#/lib/theme";
import { useCreatePlaylist, useMyPlaylists, useSaveTo } from "./data";

/** The video being saved; the sheet is open while one is set. */
const useSaveTarget = create<{ video: video.VideoSummary | null }>(() => ({ video: null }));

/** Closes "save to…": the account that opened it left. */
export function closeSaveSheet(): void {
  useSaveTarget.setState({ video: null });
}

/** Opens "save to…" for a video, from any screen. */
export function openSaveSheet(summary: video.VideoSummary): void {
  useSaveTarget.setState({ video: summary });
}

/**
 * The app's one "save to…" sheet: the viewer's playlists with a tick on
 * those that hold the video, and a new private one. Mounted once, by the
 * feature's background component.
 */
export function SaveSheetHost() {
  const target = useSaveTarget((state) => state.video);
  const close = () => useSaveTarget.setState({ video: null });
  return (
    <Sheet visible={target !== null} onClose={close} testID="video-save-sheet">
      {target ? <SaveSheet summary={target} onDone={close} /> : null}
    </Sheet>
  );
}

function SaveSheet({ summary, onDone }: { summary: video.VideoSummary; onDone(): void }) {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const playlists = useMyPlaylists(summary.id);
  const saveTo = useSaveTo();
  const createPlaylist = useCreatePlaylist();
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);

  const toggle = async (playlist: video.Playlist) => {
    const add = !playlist.containsVideo;
    const key = videoKeys.myPlaylists(summary.id);
    // The tick moves at once; a refusal reads the lists again.
    queryClient.setQueryData<video.Playlist[]>(key, (current) =>
      current?.map((entry) =>
        entry.id === playlist.id ? { ...entry, containsVideo: add } : entry,
      ),
    );
    const said = () =>
      say(VIDEO_ANSWERS, add ? "save.added" : "save.removed", { name: playlistTitle(playlist, t) });
    if (!(await saveTo(playlist.id, summary, add, said)))
      void queryClient.invalidateQueries({ queryKey: key });
  };
  const start = async () => {
    if (!title.trim()) return;
    setBusy(true);
    if (await createPlaylist(title.trim(), summary.id)) onDone();
    setBusy(false);
  };

  return (
    <View className="flex-shrink gap-1">
      <View className="px-4 pb-2">
        <Heading>{t("save.title")}</Heading>
      </View>
      {/* The rows scroll, so the new playlist's field stays in view when the keyboard leaves less room. */}
      <ScrollView contentContainerClassName="gap-1">
        {notRead(playlists) ? (
          <NotRead query={playlists} compact />
        ) : (
          playlists.data
            ?.filter((playlist) => playlist.kind !== video.PlaylistKind.LIKED)
            .map((playlist) => (
              <Pressable
                key={playlist.id}
                testID={`save-to-${playlist.shortId || playlist.id}`}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: playlist.containsVideo }}
                onPress={() => void toggle(playlist)}
                className="flex-row items-center gap-3 rounded-2xl px-4 py-3 active:bg-surface-2"
              >
                <View
                  className={`size-6 items-center justify-center rounded-lg border-2 border-ink ${playlist.containsVideo ? "bg-lime" : "bg-surface"}`}
                >
                  {playlist.containsVideo ? (
                    <Check color={INK_ON_BRIGHT} size={16} strokeWidth={3} />
                  ) : null}
                </View>
                <Text numberOfLines={1} className="flex-1 text-base font-bold text-ink">
                  {playlistTitle(playlist, t)}
                </Text>
                {playlist.kind === video.PlaylistKind.WATCH_LATER ? (
                  <Clock3 size={16} color={colors["ink-faint"]} />
                ) : (
                  <ListVideo size={16} color={colors["ink-faint"]} />
                )}
                <Text className="text-xs font-bold text-ink-faint">{playlist.itemCount}</Text>
              </Pressable>
            ))
        )}
      </ScrollView>
      <View className="flex-row items-center gap-2 border-line border-t px-3 pt-3">
        <TextInput
          testID="save-new-title"
          value={title}
          maxLength={100}
          onChangeText={setTitle}
          placeholder={t("app.newPlaylistPlaceholder")}
          placeholderTextColor={colors["ink-faint"]}
          className="flex-1 rounded-full bg-surface-2 px-4 py-2.5 text-base text-ink"
        />
        <Button
          testID="save-new-create"
          icon={<Plus color={colors["on-brand"]} size={16} />}
          disabled={!title.trim()}
          loading={busy}
          onPress={() => void start()}
        >
          {t("save.create")}
        </Button>
      </View>
    </View>
  );
}
