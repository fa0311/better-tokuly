import type { TimelineSource } from "@tokuly/core/notes";
import { router, useNavigation } from "expo-router";
import { ListFilter, PenLine } from "lucide-react-native";
import { useLayoutEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import { ActionSheet, type SheetAction } from "#/components/action-sheet";
import { IconButton } from "#/components/icon-button";
import { TabPages, Tabs } from "#/components/tabs";
import { webScreenHref } from "#/features/web/handoff";
import { useTheme } from "#/lib/theme";
import { composeHref } from "./compose-href";
import { useAntennas, useReadableLists } from "./data";
import { Timeline } from "./timeline";

const TABS = ["home", "following", "global", "mentions"] as const;
type Tab = (typeof TABS)[number];

/** What the tab shows: one of the fixed timelines, or a list or an antenna picked from the sheet. */
type Shown =
  | { kind: Tab }
  | { kind: "list"; listId: string; name: string }
  | { kind: "antenna"; antennaId: string; name: string };

const sourceOf = (shown: Shown): TimelineSource =>
  shown.kind === "list"
    ? { kind: "list", listId: shown.listId }
    : shown.kind === "antenna"
      ? { kind: "antenna", antennaId: shown.antennaId }
      : { kind: shown.kind };

const sourceId = (shown: Shown) =>
  shown.kind === "list"
    ? `list:${shown.listId}`
    : shown.kind === "antenna"
      ? `antenna:${shown.antennaId}`
      : shown.kind;

/**
 * The notes tab: friends' notes (home), the people followed, everyone, and
 * mentions, plus the viewer's lists and antennas to read. Writing is the
 * pen; drafts, clips, channels and what stays on the web (mutes, editing
 * lists and antennas) are in the sheet.
 */
export function NotesScreen() {
  const { t } = useTranslation("notes");
  const { t: tm } = useTranslation("mobile");
  const { colors } = useTheme();
  const navigation = useNavigation();
  const [shown, setShown] = useState<Shown>({ kind: "home" });
  // A list or an antenna picked keeps its tab while the others are swiped through.
  const [picked, setPicked] = useState<Extract<Shown, { kind: "list" | "antenna" }> | null>(null);
  const show = (next: Shown) => {
    if (next.kind === "list" || next.kind === "antenna") setPicked(next);
    setShown(next);
  };
  const [picking, setPicking] = useState(false);
  const lists = useReadableLists();
  const antennas = useAntennas();

  const readable: SheetAction[] = [
    ...[
      ...(lists.mine.data ?? []),
      ...(lists.followed.data?.pages.flatMap((page) => page.lists) ?? []),
    ].map(
      (list): SheetAction => ({
        key: `list-${list.id}`,
        label: `📋 ${list.name}`,
        onPress: () => show({ kind: "list", listId: list.id, name: list.name }),
      }),
    ),
    ...(antennas.data ?? []).map(
      (antenna): SheetAction => ({
        key: `antenna-${antenna.id}`,
        label: `📡 ${antenna.name}`,
        onPress: () => show({ kind: "antenna", antennaId: antenna.id, name: antenna.name }),
      }),
    ),
  ];
  const more: SheetAction[] = [
    { key: "drafts", label: t("drafts.title"), onPress: () => router.push("/notes/drafts") },
    { key: "clips", label: tm("notes.clips"), onPress: () => router.push("/notes/clips") },
    { key: "activity", label: t("shortcuts.activity"), onPress: () => router.push("/activity") },
    {
      key: "bookmarks",
      label: t("shortcuts.bookmarks"),
      onPress: () => router.push("/bookmarks"),
    },
    {
      key: "channels",
      label: t("channels:title"),
      onPress: () => router.push("/notes/channels"),
    },
    {
      key: "lists",
      label: t("notelists:tile"),
      onPress: () => router.push("/notes/lists"),
    },
    {
      key: "mutes",
      label: t("mutes.title"),
      onPress: () => router.push(webScreenHref("/settings/notes") as never),
    },
  ];

  // The lists and antennas sit in the header, so the timelines have the row to themselves.
  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View className="mr-2">
          <IconButton
            testID="notes-sources"
            label={tm("notes.sources")}
            icon={<ListFilter color={colors.ink} size={20} />}
            onPress={() => setPicking(true)}
          />
        </View>
      ),
    });
  }, [navigation, tm, colors.ink]);

  const views: Shown[] = [...TABS.map((kind) => ({ kind })), ...(picked ? [picked] : [])];
  const emptyOf = (shown: Shown) =>
    shown.kind === "list"
      ? {
          emoji: "📋",
          title: t("notelists:list.emptyTimeline"),
          body: t("notelists:list.emptyTimelineBody"),
        }
      : shown.kind === "antenna"
        ? {
            emoji: "📡",
            title: t("notelists:antennas.emptyTimeline"),
            body: t("notelists:antennas.emptyTimelineBody"),
          }
        : {
            emoji: shown.kind === "mentions" ? "📮" : "📝",
            title: t(`empty.${shown.kind}`),
            body: t(`empty.${shown.kind}Body`),
          };
  return (
    <View className="flex-1 bg-bg" testID="notes-screen">
      <View className="px-4 pt-3 pb-2">
        <Tabs
          testID="notes-tab"
          items={[
            ...TABS.map((tab) => ({ value: tab as string, label: t(`tabs.${tab}`) })),
            ...(picked
              ? [
                  {
                    value: sourceId(picked),
                    label: `${picked.kind === "list" ? "📋" : "📡"} ${picked.name}`,
                  },
                ]
              : []),
          ]}
          value={sourceId(shown)}
          onChange={(value) => {
            const next = views.find((view) => sourceId(view) === value);
            if (next) setShown(next);
          }}
        />
      </View>
      <TabPages
        testID="notes-pages"
        values={views.map(sourceId)}
        value={sourceId(shown)}
        onChange={(value) => {
          const next = views.find((view) => sourceId(view) === value);
          if (next) setShown(next);
        }}
      >
        {(value) => {
          const view = views.find((each) => sourceId(each) === value) ?? shown;
          return <Timeline source={sourceOf(view)} empty={emptyOf(view)} testID="notes-timeline" />;
        }}
      </TabPages>
      <View className="absolute right-5 bottom-5">
        <IconButton
          testID="notes-compose"
          look="primary"
          label={t("compose.open")}
          icon={<PenLine color={colors["on-brand"]} size={24} />}
          onPress={() => router.push(composeHref())}
        />
      </View>
      <ActionSheet
        visible={picking}
        title={readable.length > 0 ? tm("notes.sources") : tm("notes.noSources")}
        actions={[...readable, ...more]}
        onClose={() => setPicking(false)}
      />
    </View>
  );
}
