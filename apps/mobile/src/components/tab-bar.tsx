import { type ReactNode, useContext, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import {
  SafeAreaProvider,
  useSafeAreaFrame,
  useSafeAreaInsets,
} from "react-native-safe-area-context";
import { ScreenInsets } from "#/components/full-screen-modal";
import { UserFace } from "#/components/identity";
import { UnderHeader } from "#/components/stands-on-top";
import { CreateButton } from "#/features/create/create-button";
import { NAV_ICONS } from "#/features/navigation/nav-icon";
import { openTab, useMarkedTab } from "#/features/navigation/tabs-under";
import { useMe } from "#/features/session/store";
import { sideOf, useLayout } from "#/lib/layout";
import { INK_ON_BRIGHT, sticker, useTheme } from "#/lib/theme";
import { logTab } from "#/lib/touch-log";
import { useBadges } from "#/seams/badges";
import { TABS } from "#/seams/tabs";

/** The pill's height, and the gaps over and under it. */
const PILL = 58;
const ABOVE = 6;
const BELOW = 8;

const badgeText = (count = 0) => (count > 0 ? (count > 99 ? "99+" : String(count)) : undefined);

/**
 * The primary items in the web's phone chrome: one icon-only pill, laid once over the stack of
 * pages (`app/(app)/(pages)/_layout.tsx`), so it stays where it is while pages come and go under
 * it, and the keyboard covers it like the rest of the page's foot. The item the page in front belongs to is
 * marked. The map shows around it; every other page ends above it (`AboveTabBar`). The
 * create button stands beside the pill, in one spot on every page. It is the same bar on a wide
 * window: the navigator's own rail belongs to the tabs alone, and would go with every page opened
 * from them.
 */
export function TabBar() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const me = useMe();
  const badges = useBadges();
  const marked = useMarkedTab();
  const [pressed, setPressed] = useState<string>();
  const { width, fold } = useLayout();
  const side = sideOf(width, fold);
  return (
    <View
      testID="tab-bar"
      pointerEvents="box-none"
      style={{
        position: "absolute",
        // In the middle of the window; of one side of it while a fold would run through the pill.
        left: side.left,
        right: width - side.left - side.width,
        bottom: 0,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        paddingHorizontal: 12,
        paddingBottom: insets.bottom + BELOW,
      }}
    >
      <View
        accessibilityRole="tablist"
        style={[
          sticker(colors, "sm"),
          {
            flexShrink: 1,
            width: "100%",
            maxWidth: 320,
            height: PILL,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            padding: 5,
            borderRadius: 999,
            backgroundColor: `${colors.surface}E8`,
          },
        ]}
      >
        {TABS.map(({ name, item }) => {
          const focused = name === marked;
          const Icon = NAV_ICONS[item.icon];
          const badge = item.badge ? badgeText(badges[item.badge]) : undefined;
          const open = () => {
            logTab("tab", name);
            openTab(name);
          };
          return (
            <Pressable
              key={name}
              accessibilityRole="tab"
              accessibilityLabel={t(item.label)}
              accessibilityState={{ selected: focused }}
              testID={`tab-${name}`}
              onPress={open}
              // A press that lasts (a slow finger, or a stall between finger down and up while
              // the map first draws after sign-in) is still a press: with `onLongPress` the
              // button would fire only that and the tab would not open (#358).
              onLongPress={() => {
                logTab("held", name);
                open();
              }}
              onPressIn={() => setPressed(name)}
              onPressOut={() => setPressed(undefined)}
              style={[
                {
                  flex: 1,
                  maxWidth: 48,
                  minWidth: 38,
                  height: 44,
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 999,
                  backgroundColor: focused ? colors.brand : "transparent",
                  opacity: pressed === name ? 0.75 : 1,
                },
                focused && sticker(colors, "sm"),
              ]}
            >
              {name === "me" && me?.user ? (
                <UserFace link={false} user={me.user} size="sm" outlined />
              ) : (
                <Icon color={focused ? colors["on-brand"] : colors["ink-soft"]} size={24} />
              )}
              {badge !== undefined && (
                <View
                  accessible={false}
                  style={{
                    position: "absolute",
                    top: -2,
                    right: -3,
                    minWidth: 18,
                    height: 18,
                    paddingHorizontal: 4,
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 9,
                    backgroundColor: colors.danger,
                    borderWidth: 1,
                    borderColor: colors.surface,
                  }}
                >
                  <Text style={{ color: INK_ON_BRIGHT, fontSize: 10, fontWeight: "900" }}>
                    {badge}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
      <CreateButton />
    </View>
  );
}

/**
 * A page that ends above the tab bar: the bar's room is the page's own foot, in the page's colour,
 * so it is there from the first frame and slides with the page, never the bar. Inside, the
 * screen's foot is no edge any more: a `SafeAreaView` or an inset adds nothing for it.
 */
export function AboveTabBar({ children }: { children: ReactNode }) {
  // A native header is over the page: the top is no edge either.
  const underHeader = useContext(UnderHeader);
  const insets = useSafeAreaInsets();
  const frame = useSafeAreaFrame();
  const { colors } = useTheme();
  const room = ABOVE + PILL + BELOW + insets.bottom;
  return (
    <View style={{ flex: 1, paddingBottom: room, backgroundColor: colors.bg }}>
      <SafeAreaProvider
        // Known at once: the native measure comes a frame later.
        initialMetrics={{
          frame: { ...frame, height: frame.height - room },
          insets: { ...insets, top: underHeader ? 0 : insets.top, bottom: 0 },
        }}
      >
        <ScreenInsets.Provider value={insets}>{children}</ScreenInsets.Provider>
      </SafeAreaProvider>
    </View>
  );
}
