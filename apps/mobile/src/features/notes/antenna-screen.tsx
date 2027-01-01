import type { notes } from "@tokuly/api";
import { router } from "expo-router";
import { MoreHorizontal, Pencil, Radio, Trash2 } from "lucide-react-native";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ActionSheet } from "#/components/action-sheet";
import { Button } from "#/components/button";
import { confirm } from "#/components/confirm";
import { IconButton } from "#/components/icon-button";
import { Gone, NotRead, notRead, Row } from "#/components/page";
import { Nothing } from "#/features/create/nothing";
import { useTheme } from "#/lib/theme";
import { useDeleteAntenna } from "./antenna-actions";
import { AntennaEditor } from "./antenna-editor";
import { useAntennaSummary } from "./antenna-summary";
import { useAntenna } from "./data";
import { RefreshInHeader } from "./refresh-button";
import { Timeline, type TimelineHandle } from "./timeline";

/** `/notes/antennas/<id>`: what one of the viewer's antennas collected, newest first. */
export function AntennaScreen({ antennaId }: { antennaId: string }) {
  const { t } = useTranslation("notelists");
  const { colors } = useTheme();
  const [menu, setMenu] = useState(false);
  const timeline = useRef<TimelineHandle>(null);
  const antenna = useAntenna(antennaId);
  const onward = (
    <Button onPress={() => router.replace("/notes/antennas")}>{t("antennas.toList")}</Button>
  );
  const bar = (
    <RefreshInHeader
      title={antenna.data?.name}
      refresh={() => (antenna.data ? timeline.current?.refresh() : antenna.refetch())}
      // Its room is there before the antenna is.
      actions={
        (antenna.isPending || antenna.data) && (
          <IconButton
            testID="antenna-menu"
            look="bar"
            label={t("common:actions.more")}
            icon={<MoreHorizontal size={22} color={colors.ink} />}
            hidden={antenna.isPending}
            onPress={() => setMenu(true)}
          />
        )
      }
    />
  );
  if (notRead(antenna) || !antenna.data)
    return (
      <>
        {bar}
        {notRead(antenna) ? (
          <NotRead query={antenna} namespace="notelists" gone={onward} />
        ) : (
          <Gone action={onward} />
        )}
      </>
    );
  return (
    <View className="flex-1 bg-bg" testID="antenna-screen">
      {bar}
      <AntennaMenu antenna={antenna.data} open={menu} onClose={() => setMenu(false)} />
      <Timeline
        ref={timeline}
        source={{ kind: "antenna", antennaId }}
        empty={<Nothing of="antennaNotes" />}
        header={<AntennaHeader antenna={antenna.data} />}
      />
    </View>
  );
}

/** The antenna's card: what it listens for, and whose notes it reads. Its name is the page's title. */
function AntennaHeader({ antenna }: { antenna: notes.Antenna }) {
  const line = useAntennaSummary()(antenna);
  return (
    <View className="px-4 pt-3 pb-2">
      <Row
        card
        leading={
          <View className="size-12 items-center justify-center rounded-2xl border-2 border-ink bg-sun">
            <Radio size={22} color="#17122b" />
          </View>
        }
        title={line.words}
        note={line.details}
      />
    </View>
  );
}

/** What the header's "…" opens. */
function AntennaMenu({
  antenna,
  open,
  onClose,
}: {
  antenna: notes.Antenna;
  open: boolean;
  onClose(): void;
}) {
  const { t } = useTranslation("notelists");
  const { colors } = useTheme();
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
      send: () => remove.mutateAsync(),
    });
  return (
    <>
      <ActionSheet
        visible={open}
        title={antenna.name}
        onClose={onClose}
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
            icon: <Trash2 size={18} color={colors["word-danger"]} />,
            destructive: true,
            onPress: askFirst,
          },
        ]}
      />
      {editing && <AntennaEditor antenna={antenna} onClose={() => setEditing(false)} />}
    </>
  );
}
