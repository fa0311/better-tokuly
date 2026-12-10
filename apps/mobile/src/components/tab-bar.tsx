import type { BottomTabBarProps } from "expo-router/build/layouts/Tabs";
import { useEffect, useState } from "react";
import { Keyboard, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { UserFace } from "#/components/identity";
import { useMe } from "#/features/session/store";
import { sticker, useTheme } from "#/lib/theme";

/**
 * The primary items in the web's phone chrome: one icon-only pill, the same on every tab. Over
 * the map it floats (the map shows around it); under every other tab it is docked on the page's
 * colour and takes its own height, so nothing of a list or a composer is ever under it.
 */
export function TabBar({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const me = useMe();
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    const show = Keyboard.addListener("keyboardDidShow", () => setKeyboardVisible(true));
    const hide = Keyboard.addListener("keyboardDidHide", () => setKeyboardVisible(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  if (keyboardVisible) return null;

  const floating = state.routes[state.index]?.name === "map";
  return (
    <View
      pointerEvents="box-none"
      style={[
        floating
          ? [StyleSheet.absoluteFill, { justifyContent: "flex-end" as const, zIndex: 30 }]
          : { paddingTop: 6, backgroundColor: colors.bg },
        { alignItems: "center", paddingHorizontal: 12, paddingBottom: insets.bottom + 8 },
      ]}
    >
      <View
        accessibilityRole="tablist"
        style={[
          sticker(colors, "sm"),
          {
            width: "100%",
            maxWidth: 320,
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
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key]!;
          const focused = state.index === index;
          const color = focused ? colors["on-brand"] : colors["ink-soft"];
          const eventTarget = route.key;
          const badge = options.tabBarBadge;
          const icon =
            route.name === "me" && me?.user ? (
              <UserFace link={false} user={me.user} size="sm" outlined />
            ) : (
              options.tabBarIcon?.({ focused, color, size: 24 })
            );
          const label = options.tabBarAccessibilityLabel ?? options.title ?? route.name;
          const open = () => {
            const event = emitter.emit({
              type: "tabPress",
              target: eventTarget,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) navigateToTab(eventTarget);
          };

          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: focused }}
              testID={options.tabBarButtonTestID}
              onPress={open}
              // A press that lasts (a slow finger, or a stall between finger down and up while
              // the map first draws after sign-in) is still a press: with `onLongPress` the
              // button would fire only that and the tab would not open (#358).
              onLongPress={() => {
                emitter.emit({ type: "tabLongPress", target: eventTarget });
                open();
              }}
              onPressIn={() => setPressedKey(eventTarget)}
              onPressOut={() => setPressedKey(null)}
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
                  opacity: pressedKey === eventTarget ? 0.75 : 1,
                },
                focused && sticker(colors, "sm"),
              ]}
            >
              {icon}
              {badge !== undefined && badge !== null && (
                <View
                  accessible={false}
                  style={[
                    {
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
                    },
                  ]}
                >
                  <Text
                    style={[
                      { color: "#ffffff", fontSize: 10, fontWeight: "900" },
                      options.tabBarBadgeStyle,
                    ]}
                  >
                    {badge}
                  </Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
