import { router } from "expo-router";
import { Search } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import { Row, Section } from "#/components/page";
import { hrefOf } from "#/features/navigation/destinations";
import { NAV_ICONS, TINT_CLASS } from "#/features/navigation/nav-icon";
import { NotificationsBell } from "#/features/navigation/notifications-bell";
import { ProfileScreen } from "#/features/profile/profile-screen";
import { useMe } from "#/features/session/store";
import { useTheme } from "#/lib/theme";
import { useBadges } from "#/seams/badges";
import { HUB } from "#/seams/hub";

/**
 * じぶん: the own profile in the one profile layout, and under it the hub: search, the bell, and
 * the entries of `@tokuly/core/navigation` in titled sections, as on the web. Signing out is in
 * the settings.
 */
export default function Me() {
  const { t } = useTranslation();
  const { colors } = useTheme();
  const me = useMe();
  const badges = useBadges();
  return (
    <ProfileScreen
      handle={me?.user?.handle ?? ""}
      hub={
        <View className="gap-4">
          <View className="flex-row items-center gap-2">
            <Pressable
              testID="me-search"
              accessibilityRole="search"
              onPress={() => router.push("/search")}
              className="h-12 flex-1 flex-row items-center gap-3 rounded-full bg-surface px-4 active:bg-surface-2"
            >
              <Search size={20} color={colors["ink-soft"]} />
              <Text className="flex-1 font-bold text-ink-soft" numberOfLines={1}>
                {t("common:hub.search")}
              </Text>
            </Pressable>
            <NotificationsBell />
          </View>
          {HUB.map((section) => (
            <Section key={section.id} title={t(`common:hub.sections.${section.id}`)}>
              {section.entries.map((entry) => {
                const Icon = NAV_ICONS[entry.icon];
                return (
                  <Row
                    key={entry.id}
                    testID={`me-${entry.id}`}
                    icon={
                      <View
                        className={`size-9 items-center justify-center rounded-xl ${TINT_CLASS[entry.tint]}`}
                      >
                        <Icon size={18} color="#17122b" />
                      </View>
                    }
                    label={t(entry.label)}
                    badge={entry.badge ? badges[entry.badge] : undefined}
                    onPress={() => router.push(hrefOf(entry.path) as never)}
                  />
                );
              })}
            </Section>
          ))}
        </View>
      }
    />
  );
}
