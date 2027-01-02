import { useMutation, useQueryClient } from "@tanstack/react-query";
import { identity } from "@tokuly/api";
import { profileKeys } from "@tokuly/core/profile";
import { SETTINGS_ANSWERS } from "@tokuly/core/settings/answers";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { useUnsavedForm } from "#/components/leave-guard";
import { Section } from "#/components/page";
import { TextField } from "#/components/text-field";
import { toast } from "#/components/toast";
import { SongLine } from "#/features/profile/profile-book";
import { asAccount } from "#/features/session/as-account";
import { errorMessage } from "#/lib/errors";
import { say } from "#/lib/say";
import { refreshMe } from "../data";
import { NS, type PartProps } from "./shared";

/**
 * ピン留めの曲: a Spotify link pins that track, an empty field pins what is playing now (the
 * server reads either).
 */
export function SongPart({ extras }: PartProps) {
  const { t } = useTranslation(NS);
  const query = useQueryClient();
  const [track, setTrack] = useState("");
  useUnsavedForm(track.trim() !== "");
  const pin = useMutation({
    mutationFn: (request: { track?: string; clear?: boolean }) =>
      asAccount(async (account) => {
        await account.api.service(identity.AccountService).pinSong(request);
        return refreshMe(account);
      }),
    onSuccess: (done, sent) => {
      if (!done) return;
      // A link typed since is for the next press.
      setTrack((now) => (now.trim() === sent.track ? "" : now));
      void query.invalidateQueries({ queryKey: profileKeys.profiles });
      say(SETTINGS_ANSWERS, "profileBook:saved");
    },
    onError: (error) => toast.error(errorMessage(error, { namespace: NS })),
  });
  const song = extras.pinnedSong;
  return (
    <Section title={t("song.title")} lead={t("song.lead")}>
      <View className="gap-4 p-4">
        {song?.title ? (
          <View className="gap-2">
            <SongLine song={song} />
            <Button
              testID="book-song-clear"
              variant="ghost"
              disabled={pin.isPending}
              onPress={() => pin.mutate({ clear: true })}
            >
              {t("song.clear")}
            </Button>
          </View>
        ) : (
          <Text className="text-sm text-ink-soft">{t("song.none")}</Text>
        )}
        <TextField
          kind="url"
          testID="book-song-track"
          label={t("song.track")}
          value={track}
          onChangeText={setTrack}
          placeholder="https://open.spotify.com/track/…"
        />
        <Button
          testID="book-song-pin"
          loading={pin.isPending}
          onPress={() => pin.mutate({ track: track.trim() })}
        >
          {track.trim() ? t("song.pin") : t("song.pinNow")}
        </Button>
      </View>
    </Section>
  );
}
