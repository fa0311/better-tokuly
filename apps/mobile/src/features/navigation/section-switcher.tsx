import {
  currentSubPage,
  parentLabel,
  type SectionParent,
  subPagesOf,
} from "@tokuly/core/navigation";
import { router } from "expo-router";
import { type ReactNode, useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, type ScrollViewInstance, Text, View } from "react-native";
import { ScrollView } from "#/components/scroll-view";
import { useStandsOnTop } from "#/components/stands-on-top";
import { sticker, useTheme } from "#/lib/theme";
import { coversTabBar, SCREENS } from "#/seams/screens";
import { hrefOf, isNative, pageOf, sectionOfPage, tabOf } from "./destinations";
import { openTab } from "./tabs-under";
import { useViewer } from "./viewer";

const coversTabs = (path: string) =>
  SCREENS.some((screen) => coversTabBar(screen) && pageOf(screen.name) === path);

/**
 * The sub-pages of a section (`SUB_PAGES` of `@tokuly/core/navigation`) as one row of names at
 * the top of each, as on the web: マップ's あしあと, りれき and 場所; ノート's lists and drafts.
 * Moving between them replaces the page instead of stacking it, so back leaves the section; a
 * tab is gone back to; a page the app does not have opens on the web.
 */
export function SectionSwitcher({
  parent,
  path,
  onMap,
}: {
  parent: SectionParent;
  /** The web's path of the page on screen. */
  path: string;
  /** Over the map, which it needs a ground on. */
  onMap?: boolean;
}) {
  const { t } = useTranslation();
  const pages = subPagesOf(parent, useViewer());
  const current = currentSubPage(parent, path);
  const open = (to: string) => {
    if (to === current?.path) return;
    const href = hrefOf(to);
    if (tabOf(to)) openTab(href, { afresh: true });
    // From a page to its neighbour, so back leads out of the section; a tab stays under its pages,
    // and all of them under a screen that covers the bar (the camera of a moment).
    else if (isNative(to) && !coversTabs(to) && !tabOf(current?.path ?? ""))
      router.replace(href as never);
    else router.push(href as never);
  };
  // A section of one page has nowhere to go, as on the web.
  if (pages.length < 2) return null;
  return (
    <SectionRail
      label={t("common:nav.sections", { name: t(parentLabel(parent)) })}
      testID={`section-switcher-${parent}`}
      onMap={onMap}
      items={pages.map((page) => ({ id: page.id, label: t(page.label) }))}
      value={current?.id}
      onChange={(id) => {
        const page = pages.find((candidate) => candidate.id === id);
        if (page) open(page.path);
      }}
    />
  );
}

/**
 * The row of names itself, for a tab screen that shows a section's sub-pages in place (みる's
 * tab): the open one inked with a bar under it, on no tray, so it is never taken for the views of
 * one screen (`Tabs`) or for a filter (`ChoiceChips`). What does not fit scrolls sideways, the
 * open name in view. `onMap` gives it a ground over the map.
 */
export function SectionRail({
  label,
  testID,
  onMap = false,
  items,
  value,
  onChange,
}: {
  label: string;
  testID?: string;
  onMap?: boolean;
  items: readonly { id: string; label: string }[];
  value: string | undefined;
  onChange(id: string): void;
}) {
  const { colors } = useTheme();
  const rail = useRef<ScrollViewInstance>(null);
  const stands = useStandsOnTop(rail);
  const width = useRef(0);
  const places = useRef(new Map<string, { x: number; width: number }>());
  // The open name in the middle of the row, once both have been measured and when another opens.
  const centre = () => {
    const place = value === undefined ? undefined : places.current.get(value);
    if (!place || width.current === 0) return;
    const x = place.x - (width.current - place.width) / 2;
    rail.current?.scrollTo({ x: Math.max(0, x), animated: false });
  };
  useEffect(centre, [value]);
  return (
    <ScrollView
      ref={rail}
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      accessibilityLabel={label}
      testID={testID}
      className={onMap ? "ml-4 grow-0 self-start rounded-full bg-surface/85" : "grow-0"}
      style={onMap ? sticker(colors, "sm") : undefined}
      contentContainerClassName={onMap ? "px-2" : "border-b-2 border-line px-1.5"}
      contentContainerStyle={onMap ? undefined : { minWidth: "100%" }}
      onLayout={({ nativeEvent }) => {
        width.current = nativeEvent.layout.width;
        centre();
        stands();
      }}
    >
      {items.map((item) => {
        const active = item.id === value;
        return (
          <Pressable
            key={item.id}
            testID={`section-${item.id}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(item.id)}
            onLayout={({ nativeEvent: { layout } }) => {
              places.current.set(item.id, { x: layout.x, width: layout.width });
              if (active) centre();
            }}
            className="h-11 justify-center px-2.5 active:opacity-60"
          >
            <Text className={`font-bold ${active ? "text-ink" : "text-ink-soft"}`}>
              {item.label}
            </Text>
            {active && (
              <View className="absolute right-2.5 bottom-0 left-2.5 h-1 rounded-full bg-brand" />
            )}
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/**
 * A screen pushed over the tabs (`PageStack`): a sub-page of a section gets the
 * section's switcher above it. `route` is the route's name (`notes/lists/index`).
 */
export function SectionFrame({ route, children }: { route: string; children: ReactNode }) {
  const path = pageOf(route);
  const parent = sectionOfPage(path);
  if (!parent) return children;
  return (
    <View className="flex-1 bg-bg">
      <SectionSwitcher parent={parent} path={path} />
      <View className="flex-1">{children}</View>
    </View>
  );
}
