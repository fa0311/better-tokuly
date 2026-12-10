import {
  currentSubPage,
  parentLabel,
  type SectionParent,
  SUB_PAGES,
  subPagesOf,
} from "@tokuly/core/navigation";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useMe } from "#/features/session/store";
import { hrefOf, isNative, tabOf } from "./destinations";

/**
 * The sub-pages of a section (`SUB_PAGES` of `@tokuly/core/navigation`) as one row of pills at
 * the top of each, as on the web: マップ's あしあと, りれき and 場所; ノート's lists and drafts.
 * Moving between them replaces the page instead of stacking it, so back leaves the section; a
 * tab is gone back to; a page the app does not have opens on the web.
 */
export function SectionSwitcher({
  parent,
  path,
  className,
}: {
  parent: SectionParent;
  /** The web's path of the page on screen. */
  path: string;
  className?: string;
}) {
  const { t } = useTranslation();
  const me = useMe();
  const pages = subPagesOf(parent, { staff: (me?.roles?.length ?? 0) > 0 });
  const current = currentSubPage(parent, path);
  const open = (to: string) => {
    if (to === current?.path) return;
    const href = hrefOf(to);
    // A tab is under every pushed screen: navigating there goes back to it.
    if (tabOf(to) || tabOf(current?.path ?? "")) router.navigate(href as never);
    else if (isNative(to)) router.replace(href as never);
    else router.push(href as never);
  };
  return (
    <SectionPills
      label={t("common:nav.sections", { name: t(parentLabel(parent)) })}
      testID={`section-switcher-${parent}`}
      className={className}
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
 * The row of pills itself, for a tab screen that shows a section's sub-pages in place (みる's
 * tab). Not for the views of one screen: those are `Tabs` (`components/tabs.tsx`).
 */
export function SectionPills({
  label,
  testID,
  className,
  items,
  value,
  onChange,
}: {
  label: string;
  testID?: string;
  className?: string;
  items: readonly { id: string; label: string }[];
  value: string | undefined;
  onChange(id: string): void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      accessibilityLabel={label}
      testID={testID}
      className={`grow-0 ${className ?? ""}`}
      contentContainerClassName="gap-2 px-4 py-2"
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
            className={`min-h-10 justify-center rounded-full border-2 px-4 ${
              active ? "border-ink bg-ink" : "border-line bg-surface active:bg-surface-2"
            }`}
          >
            <Text className={`font-bold ${active ? "text-bg" : "text-ink"}`}>{item.label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/**
 * A screen pushed over the tabs (`app/(app)/_layout.tsx`): a sub-page of a section gets the
 * section's switcher above it. `route` is the route's name (`notes/lists/index`).
 */
export function SectionFrame({ route, children }: { route: string; children: ReactNode }) {
  const path = `/${route.replace(/(^|\/)index$/, "")}`.replace(/\/$/, "") || "/";
  const parent = sectionOfPage(path);
  if (!parent) return children;
  return (
    <View className="flex-1 bg-bg">
      <SectionSwitcher parent={parent} path={path} />
      <View className="flex-1">{children}</View>
    </View>
  );
}

/** The section whose sub-page is exactly `path`. */
export function sectionOfPage(path: string): SectionParent | undefined {
  return (Object.keys(SUB_PAGES) as SectionParent[]).find((parent) =>
    (SUB_PAGES[parent] ?? []).some((page) => page.path === path),
  );
}
