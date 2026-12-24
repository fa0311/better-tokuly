import { useQuery } from "@tanstack/react-query";
import { reelQuery } from "@tokuly/core/happenings";
import { alertsAskingMe, ghostSummary, runningShares } from "@tokuly/core/map";
import {
  BellRing,
  ChevronRight,
  Ghost,
  Link2,
  type LucideIcon,
  Navigation,
  Play,
} from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserFace } from "#/components/identity";
import { useMe } from "#/features/session/store";
import { type ColorName, useTheme } from "#/lib/theme";
import {
  mapStoryClient,
  useActiveTrips,
  useGhostSettings,
  useLiveShares,
  useMapViews,
  usePlaceAlerts,
} from "./data";
import { PanelSection } from "./panel-parts";
import { SharingCard } from "./sharing-card";

/** What one's own sheet leads to. */
export type MyPanel = "ghost" | "trips" | "safety" | "shares";

/** My own sheet: whether I am sharing, who looked, and the way to everything about my own position. */
export function MePanel({
  now,
  onOpen,
  onReel,
}: {
  now: number;
  onOpen(panel: MyPanel): void;
  onReel(userId: string): void;
}) {
  const { t } = useTranslation("map");
  const { colors } = useTheme();
  const myId = useMe()?.user?.id ?? "";
  const { data: views } = useMapViews();
  const { data: ghost } = useGhostSettings();
  const { data: trips } = useActiveTrips();
  const { data: shares } = useLiveShares();
  const { data: alerts } = usePlaceAlerts();
  const { data: reel } = useQuery({
    ...reelQuery(mapStoryClient, myId, myId),
    enabled: Boolean(myId),
  });
  const asking = alertsAskingMe(alerts);
  const count = (many: number | undefined) => (many ? t("me.count", { count: many }) : undefined);
  const rows: {
    panel: MyPanel;
    label: string;
    icon: LucideIcon;
    tint: ColorName;
    value?: string;
  }[] = [
    {
      panel: "ghost",
      label: t("ghost.title"),
      icon: Ghost,
      tint: "brand",
      value: t(ghostSummary(ghost, now) ? "ghost.onShort" : "ghost.offShort"),
    },
    {
      panel: "trips",
      label: t("trips.title"),
      icon: Navigation,
      tint: "sky",
      value: count(trips?.length),
    },
    {
      panel: "safety",
      label: t("safety.title"),
      icon: BellRing,
      tint: "coral",
      value: asking ? t("me.waiting", { count: asking }) : undefined,
    },
    {
      panel: "shares",
      label: t("shares.title"),
      icon: Link2,
      tint: "success",
      value: count(runningShares(shares, now).length),
    },
  ];
  return (
    <View testID="me-panel" className="gap-4">
      <SharingCard />
      <PanelSection title={t("me.views")}>
        <View
          testID="map-views"
          className="min-h-14 flex-row items-center gap-3 rounded-2xl bg-surface-2 p-3"
        >
          <Text className="text-2xl">👀</Text>
          <Text className="min-w-0 flex-1 text-sm font-bold text-ink">
            {views &&
              (views.viewerCount
                ? t("me.viewers", { count: views.viewerCount })
                : t("me.noViewers"))}
          </Text>
          <View className="flex-row gap-1">
            {views?.viewers.slice(0, 5).map((viewer) => (
              <UserFace key={viewer.id} user={viewer} size="xs" />
            ))}
          </View>
        </View>
      </PanelSection>
      <View>
        {rows.map(({ panel, label, icon: Icon, tint, value }) => (
          <Pressable
            key={panel}
            testID={`me-${panel}`}
            accessibilityRole="button"
            onPress={() => onOpen(panel)}
            className="min-h-14 flex-row items-center gap-3 rounded-2xl px-2 active:bg-surface-2"
          >
            <View className="size-9 items-center justify-center rounded-xl bg-surface-2">
              <Icon size={20} color={colors[tint]} />
            </View>
            <Text numberOfLines={1} className="min-w-0 flex-1 font-bold text-ink">
              {label}
            </Text>
            {value && <Text className="text-xs font-bold text-ink-soft">{value}</Text>}
            <ChevronRight size={16} color={colors["ink-soft"]} />
          </Pressable>
        ))}
      </View>
      {reel && reel.items.length > 0 && (
        <PanelSection title={t("stories.mine")}>
          <Button
            testID="me-reel"
            block
            wrap
            variant="secondary"
            icon={<Play size={16} color={colors.ink} />}
            onPress={() => onReel(myId)}
          >
            {t("stories.playMine", { count: reel.items.length })}
          </Button>
        </PanelSection>
      )}
    </View>
  );
}
