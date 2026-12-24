import { router } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { Button } from "#/components/button";
import { EmptyState, LoadFailed } from "#/components/page";
import { webScreenHref } from "#/features/web/handoff";
import { notThere } from "#/lib/errors";
import { useAntenna } from "./data";
import { Timeline } from "./timeline";

/** What one of the viewer's antennas collected. It is changed on the web. */
export function AntennaScreen({ antennaId }: { antennaId: string }) {
  const { t } = useTranslation("notelists");
  const antenna = useAntenna(antennaId);
  // A read that failed is not "not found": it says so and can be tried again.
  if (antenna.isLoadingError && !notThere(antenna.error))
    return <LoadFailed error={antenna.error} retry={() => void antenna.refetch()} />;
  if (notThere(antenna.error) || antenna.data === null)
    return <EmptyState emoji="📡" title={t("antennas.notFound")} />;
  return (
    <View className="flex-1 bg-bg" testID="antenna-screen">
      <Timeline
        source={{ kind: "antenna", antennaId }}
        empty={{
          emoji: "📡",
          title: t("antennas.emptyTimeline"),
          body: t("antennas.emptyTimelineBody"),
        }}
        header={
          antenna.data ? (
            <Header title={antenna.data.name} webPath={`/notes/antennas/${antennaId}`} />
          ) : undefined
        }
      />
    </View>
  );
}

function Header({ title, line, webPath }: { title: string; line?: string; webPath: string }) {
  const { t } = useTranslation("notelists");
  return (
    <View className="flex-row items-center gap-3 px-4 py-3">
      <View className="flex-1">
        <Text className="text-lg font-black text-ink" numberOfLines={1}>
          {title}
        </Text>
        {line && <Text className="text-xs text-ink-soft">{line}</Text>}
      </View>
      <Button
        variant="secondary"
        size="sm"
        onPress={() => router.push(webScreenHref(webPath) as never)}
      >
        {t("list.edit")}
      </Button>
    </View>
  );
}
