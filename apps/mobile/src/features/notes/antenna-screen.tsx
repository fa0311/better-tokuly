import type { notes } from "@tokuly/api";
import { router } from "expo-router";
import { MoreHorizontal, Pencil, Radio, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { EmptyState, LoadFailed, Spinner } from "#/components/page";
import { notThere } from "#/lib/errors";
import { sticker, useTheme } from "#/lib/theme";
import { useDeleteAntenna } from "./antenna-actions";
import { AntennaEditor } from "./antenna-editor";
import { useAntennaSummary } from "./antenna-summary";
import { useAntenna } from "./data";
import { Timeline } from "./timeline";

/** `/notes/antennas/<id>`: what one of the viewer's antennas collected, newest first. */
export function AntennaScreen({ antennaId }: { antennaId: string }) {
  const { t } = useTranslation("notelists");
  const antenna = useAntenna(antennaId);
  // A read that failed is not "not found": it says so and can be tried again.
  if (antenna.isLoadingError && !notThere(antenna.error))
    return (
      <LoadFailed
        error={antenna.error}
        namespace="notelists"
        retry={() => void antenna.refetch()}
      />
    );
  if (notThere(antenna.error) || antenna.data === null)
    return <EmptyState emoji="📡" title={t("antennas.notFound")} />;
  if (!antenna.data) return <Spinner />;
  return (
    <View className="flex-1 bg-bg" testID="antenna-screen">
      <Timeline
        source={{ kind: "antenna", antennaId }}
        empty={{
          emoji: "📡",
          title: t("antennas.emptyTimeline"),
          body: t("antennas.emptyTimelineBody"),
        }}
        header={<AntennaHeader antenna={antenna.data} />}
      />
    </View>
  );
}

/** The antenna's card: its name, what it listens for, and its menu. */
function AntennaHeader({ antenna }: { antenna: notes.Antenna }) {
  const { colors } = useTheme();
  const line = useAntennaSummary()(antenna);
  return (
    <View className="px-4 pt-3 pb-2">
      <View
        className="flex-row items-center gap-3 rounded-card bg-surface p-4"
        style={sticker(colors, "md")}
      >
        <View className="size-12 items-center justify-center rounded-2xl border-2 border-ink bg-sun">
          <Radio size={22} color="#17122b" />
        </View>
        <View className="min-w-0 flex-1">
          <Text numberOfLines={1} className="text-lg font-black text-ink">
            {antenna.name}
          </Text>
          <Text testID="antenna-words" numberOfLines={1} className="text-sm font-bold text-ink">
            {line.words}
          </Text>
          <Text numberOfLines={1} className="text-xs text-ink-soft">
            {line.details}
          </Text>
        </View>
        <AntennaMenu antenna={antenna} />
      </View>
    </View>
  );
}

function AntennaMenu({ antenna }: { antenna: notes.Antenna }) {
  const { t } = useTranslation("notelists");
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const remove = useDeleteAntenna(antenna.id, () => {
    if (router.canGoBack()) router.back();
    else router.replace("/notes/antennas");
  });
  const askFirst = () =>
    void confirm({
      title: t("antennas.deleteConfirm.title", { name: antenna.name }),
      description: t("antennas.deleteConfirm.body"),
      confirmLabel: t("antennas.deleteConfirm.confirm"),
      danger: true,
      onConfirm: () => remove.mutate(),
    });
  return (
    <>
      <IconButton
        testID="antenna-menu"
        label={t("common:actions.more")}
        icon={<MoreHorizontal size={20} color={colors.ink} />}
        onPress={() => setOpen(true)}
      />
      <ActionSheet
        visible={open}
        title={antenna.name}
        onClose={() => setOpen(false)}
        actions={[
          {
            key: "edit",
            label: t("antennas.edit"),
            icon: <Pencil size={18} color={colors.ink} />,
            onPress: () => setEditing(true),
          },
          {
            key: "delete",
            label: t("antennas.delete"),
            icon: <Trash2 size={18} color={colors.danger} />,
            destructive: true,
            onPress: askFirst,
          },
        ]}
      />
      {editing && <AntennaEditor antenna={antenna} onClose={() => setEditing(false)} />}
    </>
  );
}
