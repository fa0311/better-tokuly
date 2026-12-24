import type { notes } from "@tokuly/api";
import { ANTENNAS_MAX } from "@tokuly/core/notes";
import { router } from "expo-router";
import { Plus, Radio } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "#/components/button";
import { EmptyState, NotRead } from "#/components/page";
import { PullRefreshControl } from "#/lib/pull-refresh";
import { sticker, useTheme } from "#/lib/theme";
import { AntennaEditor } from "./antenna-editor";
import { useAntennaSummary } from "./antenna-summary";
import { useAntennas } from "./data";

/** `/notes/antennas`: the viewer's antennas, each to read; a new one is made here and opens. */
export function AntennasScreen() {
  const { t } = useTranslation("notelists");
  const { colors } = useTheme();
  const antennas = useAntennas();
  const [creating, setCreating] = useState(false);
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
            disabled={(antennas.data?.length ?? 0) >= ANTENNAS_MAX}
            onPress={() => setCreating(true)}
          >
            {t("antennas.new")}
          </Button>
        </View>
        {!antennas.data ? (
          <NotRead query={antennas} namespace="notelists" />
        ) : antennas.data.length === 0 ? (
          <EmptyState
            emoji="📡"
            title={t("antennas.empty")}
            body={t("antennas.emptyBody")}
            action={
              <Button testID="antennas-create" onPress={() => setCreating(true)}>
                {t("antennas.create")}
              </Button>
            }
          />
        ) : (
          antennas.data.map((antenna) => <AntennaCard key={antenna.id} antenna={antenna} />)
        )}
      </ScrollView>
      {creating && (
        <AntennaEditor
          onSaved={(antenna) => router.push(`/notes/antenna/${antenna.id}`)}
          onClose={() => setCreating(false)}
        />
      )}
    </SafeAreaView>
  );
}

/** One antenna as a row: its name, what it looks for, whose notes it reads and when it last found one. */
function AntennaCard({ antenna }: { antenna: notes.Antenna }) {
  const { colors } = useTheme();
  const line = useAntennaSummary()(antenna);
  return (
    <Pressable
      testID={`antenna-${antenna.id}`}
      accessibilityRole="button"
      onPress={() => router.push(`/notes/antenna/${antenna.id}`)}
      className="flex-row items-center gap-3 rounded-card bg-surface p-3"
      style={sticker(colors, "sm")}
    >
      <View className="size-11 items-center justify-center rounded-2xl border-2 border-ink bg-sun">
        <Radio size={20} color="#17122b" />
      </View>
      <View className="min-w-0 flex-1">
        <Text numberOfLines={1} className="font-black text-ink">
          {antenna.name}
        </Text>
        <Text numberOfLines={1} className="text-sm text-ink-soft">
          {line.words}
        </Text>
        <Text numberOfLines={1} className="text-xs text-ink-faint">
          {line.details}
        </Text>
      </View>
    </Pressable>
  );
}
