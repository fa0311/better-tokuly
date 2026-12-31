import { useQuery } from "@tanstack/react-query";
import { reelQuery } from "@tokuly/core/happenings";
import { type MapPoint, ME_PARTS, type MePart, meCounts } from "@tokuly/core/map";
import { ChevronRight, Ghost, Play } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Button } from "#/components/button";
import { UserFace } from "#/components/identity";
import { NotRead, notRead } from "#/components/page";
import { Row } from "#/components/row";
import { ShortText } from "#/components/short-text";
import { Tabs } from "#/components/tabs";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { SafetyPanel } from "./alerts";
import {
  mapStoryClient,
  useActiveTrips,
  useGhostSettings,
  useLiveShares,
  useMapViews,
  usePlaceAlerts,
} from "./data";
import { GhostPanel, ghostChipText } from "./ghost";
import { PanelLoading, PanelSection } from "./panel-parts";
import { SharesPanel } from "./shares";
import { SharingCard } from "./sharing-card";
import { TripsPanel } from "./trips";

/** The parts of my own sheet, each with what runs or waits in it. */
export function MeTabs({
  now,
  part,
  onPart,
}: {
  now: number;
  part: MePart;
  onPart(part: MePart): void;
}) {
  const { t } = useTranslation("map");
  const { data: trips } = useActiveTrips();
  const { data: shares } = useLiveShares();
  const { data: alerts } = usePlaceAlerts();
  const counts = meCounts(now, { trips, shares, alerts });
  return (
    <Tabs
      testID="me"
      items={ME_PARTS.map((value) => ({
        value,
        label: t(`me.parts.${value}`),
        badge: counts[value],
      }))}
      value={part}
      onChange={onPart}
    />
  );
}

/** My own sheet, the one place for how I am seen, at one of its parts. */
export function MePanel({
  now,
  part,
  onPart,
  onReel,
  onShow,
}: {
  now: number;
  part: MePart;
  onPart(part: MePart): void;
  onReel(userId: string): void;
  /** A trip's way on the map. */
  onShow(points: MapPoint[]): void;
}) {
  switch (part) {
    case "sharing":
      return <SharingPart now={now} onGhost={() => onPart("ghost")} onReel={onReel} />;
    case "ghost":
      return <GhostPanel now={now} />;
    case "trips":
      return <TripsPanel now={now} onShow={onShow} />;
    case "shares":
      return <SharesPanel now={now} />;
    case "safety":
      return <SafetyPanel />;
  }
}

/** Whether my position goes out and how, who looked, and how it looks to them. */
function SharingPart({
  now,
  onGhost,
  onReel,
}: {
  now: number;
  onGhost(): void;
  onReel(userId: string): void;
}) {
  const { t, i18n } = useTranslation("map");
  const { colors } = useTheme();
  const myId = useMe()?.user?.id ?? "";
  const views = useMapViews();
  // Unread is quiet: the map's status line says it, and so does the tab for it.
  const { data: settings } = useGhostSettings();
  const reel = useQuery({
    ...reelQuery(mapStoryClient, myId, myId),
    enabled: Boolean(myId),
  });
  const ghost = ghostChipText(settings, now, t, i18n.language);
  return (
    <View testID="sharing-panel" className="gap-4">
      <SharingCard />
      {/* Shared, and yet not seen as one is: the switch for it is the next tab. */}
      {ghost && (
        <Pressable
          testID="sharing-ghost"
          accessibilityRole="button"
          onPress={onGhost}
          className="min-h-11 flex-row items-center gap-2 rounded-2xl bg-ink px-3 active:opacity-80"
        >
          <Ghost size={16} color={colors.surface} />
          <ShortText className="min-w-0 flex-1 text-sm font-black text-surface">{ghost}</ShortText>
          <ChevronRight size={16} color={colors.surface} />
        </Pressable>
      )}
      <PanelSection title={t("me.views")}>
        {notRead(views) ? (
          <NotRead compact query={views} namespace="map" loading={<PanelLoading />} />
        ) : (
          <Row
            testID="map-views"
            leading={<Text className="text-2xl">👀</Text>}
            title={
              views.data.viewerCount
                ? t("me.viewers", { count: views.data.viewerCount })
                : t("me.noViewers")
            }
            twoLines
            trailing={
              <View className="flex-row gap-1">
                {views.data.viewers.slice(0, 5).map((viewer) => (
                  <UserFace key={viewer.id} user={viewer} size="xs" outlined />
                ))}
              </View>
            }
          />
        )}
      </PanelSection>
      {notRead(reel) ? (
        <NotRead compact query={reel} namespace="map" loading={null} />
      ) : (
        reel.data &&
        reel.data.items.length > 0 && (
          <PanelSection title={t("stories.mine")}>
            <Button
              testID="me-reel"
              block
              variant="secondary"
              icon={<Play size={16} color={colors.ink} />}
              onPress={() => onReel(myId)}
            >
              {t("stories.playMine", { count: reel.data.items.length })}
            </Button>
          </PanelSection>
        )
      )}
    </View>
  );
}
