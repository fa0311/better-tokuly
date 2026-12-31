import type { video } from "@tokuly/api";
import { Stack } from "expo-router";
import { type ReactNode, useRef } from "react";
import { useTranslation } from "react-i18next";
import { type HostInstance, Text, View } from "react-native";
import { SafeAreaView } from "#/components/safe-area";
import { ScrollView } from "#/components/scroll-view";
import { StandsOnTop, useKeepsFoot } from "#/components/stands-on-top";
import { Tabs } from "#/components/tabs";
import { useRoomUnderHead } from "#/components/urgent";
import { VideoStage } from "#/components/video-stage";
import { useLayout } from "#/lib/layout";
import { Thumbnail } from "../video-card";

/** A line of text that has nothing to say yet is as high as one that has. */
const LINE = " ";

/**
 * How the page of a watch party is laid out from its first frame to its last, as on the web: while it is read, before
 * somebody joins, in the room and after it. The small player of a call has its place under `head`, wherever they
 * are in it.
 */
export function PartyFrame({
  testID,
  item,
  title = item?.title,
  count,
  actions,
  stage,
  head = <InTabsPlace />,
  children,
}: {
  testID: string;
  /** What is playing. */
  item?: video.VideoSummary;
  /** What it is called, where that is not the video's to say. */
  title?: string;
  /** How many are in it. */
  count?: string;
  /** At the end of the header. */
  actions?: ReactNode;
  /** The picture; the video's own without one. */
  stage?: ReactNode;
  /** The room's tabs; before and after it `InTabsPlace`. */
  head?: ReactNode;
  /** What fills the rest: the chat and its field, the way in. */
  children: ReactNode;
}) {
  const { t } = useTranslation("video");
  const { width } = useLayout();
  const page = useRef<HostInstance>(null);
  const keepsFoot = useKeepsFoot(page);
  return (
    <SafeAreaView edges={["bottom"]} className="flex-1 bg-bg" testID={testID}>
      <Stack.Screen
        options={{ title: t("party.title"), headerRight: actions ? () => actions : undefined }}
      />
      <View ref={page} collapsable={false} onLayout={keepsFoot} className="flex-1">
        <StandsOnTop>
          <VideoStage className="justify-center overflow-hidden bg-black">
            {stage ?? (item && <Thumbnail summary={item} width={width} />)}
          </VideoStage>
          <View className="gap-0.5 px-4 py-2">
            <Text numberOfLines={1} className="text-sm font-black text-ink">
              {title || LINE}
            </Text>
            <Text testID="party-count" className="text-xs font-bold text-ink-soft">
              {count ?? LINE}
            </Text>
          </View>
          <View className="px-3 pb-2">{head}</View>
        </StandsOnTop>
        {children}
      </View>
    </SafeAreaView>
  );
}

/** A line where the room has its tabs, in as much room as they take. */
export function InTabsPlace({ children }: { children?: ReactNode }) {
  return (
    <View>
      <View
        style={{ opacity: 0 }}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Tabs
          testID="party-panel-to-come"
          value=""
          onChange={() => {}}
          items={[{ value: "", label: LINE }]}
        />
      </View>
      <View className="absolute inset-0 justify-center">{children}</View>
    </View>
  );
}

/** What is said or asked under the head of a party one is not in. */
export function PartyWords({ children }: { children: ReactNode }) {
  const under = useRoomUnderHead();
  return (
    <ScrollView
      className="flex-1"
      contentContainerClassName="px-4 pb-4"
      contentContainerStyle={{ paddingTop: 8 + under }}
    >
      {children}
    </ScrollView>
  );
}
