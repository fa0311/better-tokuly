import { router } from "expo-router";
import { Clapperboard, History, Tv } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { Held } from "#/components/held";
import { NewButton } from "#/components/new-button";
import { NotRead, notRead, Page, Row, Section, Spinner } from "#/components/page";
import { useTheme } from "#/lib/theme";
import { useMyPlaylists } from "./data";
import { PlaylistForm } from "./playlist-form";
import { PlaylistRow } from "./playlist-row";

/**
 * The viewer's own corner: watch later, liked videos and their playlists,
 * a new playlist, the history, their subscriptions — and the way to the studio.
 */
export function LibraryScreen() {
  const { t } = useTranslation("video");
  const { colors } = useTheme();
  const playlists = useMyPlaylists();
  const [creating, setCreating] = useState(false);
  return (
    <Page testID="video-library-screen">
      <NewButton testID="playlists-new" onPress={() => setCreating(true)}>
        {t("playlist.new")}
      </NewButton>
      <Section>
        <Row
          testID="library-history"
          leading={<History color={colors.ink} size={22} />}
          title={t("history.title")}
          link="/watch/history"
        />
        <Row
          testID="library-subscriptions"
          leading={<Tv color={colors.ink} size={22} />}
          title={t("subscriptions.title")}
          link="/watch/channels"
        />
        <Row
          testID="library-studio"
          leading={<Clapperboard color={colors.ink} size={22} />}
          title={t("app.studio")}
          note={t("app.studioHint")}
          link="/studio"
        />
      </Section>
      <Section title={t("playlist.libraryTitle")}>
        {notRead(playlists) ? (
          <NotRead
            query={playlists}
            compact
            loading={
              <Held>
                <Spinner />
              </Held>
            }
          />
        ) : (
          playlists.data?.map((playlist) => (
            <PlaylistRow key={playlist.id} playlist={playlist} showAudience />
          ))
        )}
      </Section>
      {/* For who has none of their own yet beside the two everybody has. */}
      {playlists.data && playlists.data.length <= 2 && (
        <Text className="px-1 text-center text-sm text-ink-soft">{t("playlist.libraryHint")}</Text>
      )}
      {creating && (
        <PlaylistForm
          onClose={() => setCreating(false)}
          onSaved={(playlist) =>
            router.push({
              pathname: "/playlist/[id]",
              params: { id: playlist.shortId || playlist.id },
            })
          }
        />
      )}
    </Page>
  );
}
