import { type notes, toMillis } from "@tokuly/api";
import { ANTENNAS_MAX, antennaSourceKey, antennaWords } from "@tokuly/core/notes";
import { router } from "expo-router";
import { Plus, Radio } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { EmptyState, NotRead } from "#/components/page";
import { webScreenHref } from "#/features/web/handoff";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { sticker, useTheme } from "#/lib/theme";
import { useAntennas } from "./data";
import { noteAge } from "./note-card";

/** Antennas are made and changed on the web's page. */
const openEditor = () => router.push(webScreenHref("/notes/antennas") as never);

/** `/notes/antennas`: the viewer's antennas, each to read. */
export function AntennasScreen() {
  const { t } = useTranslation("notelists");
  const { colors } = useTheme();
  const antennas = useAntennas();
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg">
      <ScrollView
        testID="antennas-screen"
        contentContainerClassName="gap-3 px-4 pt-4 pb-12"
        refreshControl={<PullRefreshControl refresh={() => antennas.refetch()} />}
      >
        <View className="flex-row items-center gap-3">
          <Text className="flex-1 px-1 text-sm font-bold text-ink-soft">
            {t("antennas.lead", { count: ANTENNAS_MAX })}
          </Text>
          <Button
            testID="antennas-new"
            size="sm"
            icon={<Plus size={16} color={colors["on-brand"]} />}
            onPress={openEditor}
          >
            {t("antennas.new")}
          </Button>
        </View>
        {!antennas.data ? (
          <NotRead query={antennas} namespace="notelists" />
        ) : antennas.data.length === 0 ? (
          <EmptyState emoji="📡" title={t("antennas.empty")} body={t("antennas.emptyBody")} />
        ) : (
          antennas.data.map((antenna) => <AntennaCard key={antenna.id} antenna={antenna} />)
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/** One antenna as a row: its name, what it looks for, whose notes it reads and when it last found one. */
function AntennaCard({ antenna }: { antenna: notes.Antenna }) {
  const { t } = useTranslation("notelists");
  const { colors } = useTheme();
  const caught = antenna.lastMatchedAt
    ? t("antennas.lastMatched", { time: noteAge(toMillis(antenna.lastMatchedAt)) })
    : t("antennas.never");
  return (
    <Pressable
      testID={`antenna-${antenna.id}`}
      accessibilityRole="button"
      onPress={() => router.push(`/notes/antenna/${antenna.id}`)}
      className="flex-row items-center gap-3 rounded-card bg-surface p-3"
      style={sticker(colors, "sm")}
    >
      <View className="size-11 items-center justify-center rounded-2xl border-2 border-ink bg-lime">
        <Radio size={20} color="#17122b" />
      </View>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-black text-ink">
          {antenna.name}
        </Text>
        <Text numberOfLines={1} className="text-sm text-ink-soft">
          {antennaWords(antenna) || t("antennas.noKeywords")}
        </Text>
        <Text numberOfLines={1} className="text-xs text-ink-faint">
          {[t(`antennas.source.${antennaSourceKey(antenna.source)}`), caught].join(" · ")}
        </Text>
      </View>
    </Pressable>
  );
}
